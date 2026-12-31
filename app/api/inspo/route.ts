import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { estaSemana, hoy } from "@/lib/fechas";
import { Busqueda, type Idea } from "@/lib/inspo";
import { miPerfil, supabaseServidor } from "@/lib/servidor";
import { vistaPrevia } from "@/lib/vista";

export const maxDuration = 300;

const INSTRUCCIONES = `Buscas ideas de uñas para tres amigas de 24 años con estilo preppy, femenino y arreglado.

- Busca en la web qué diseños de uñas están de moda en este momento: revistas como Vogue, Allure, Elle o Who What Wear, y qué uñas han llevado las famosas últimamente.
- Elige exactamente 4 ideas distintas entre sí, que se puedan pedir en un salón normal. Que sean recientes, de las últimas semanas.
- "titulo": corto. "descripcion": una o dos frases en español, directas y simples, con el color, la forma y el acabado, para mostrársela a la manicurista. Sin copiar frases de los artículos.
- "famosa": quién las llevó, solo si el artículo lo dice; si no, null.
- "colores": de 1 a 3 colores del diseño en formato #rrggbb.
- "busqueda": de 3 a 5 palabras en inglés para buscar fotos de ese diseño en Pinterest.
- "enlace": la dirección exacta del artículo de donde salió, tal como apareció en la búsqueda. Un artículo distinto para cada idea si se puede. "fuente": el nombre de la revista.`;

async function buscarIdeas(): Promise<Idea[]> {
  const cliente = new Anthropic();
  const mensajes: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: `Hoy es ${hoy()}. Dame las ideas de esta semana.` }];
  const visto: string[] = []; // todo lo que devolvió la búsqueda, para revisar los links
  let contenedor: string | undefined;

  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const respuesta = await cliente.beta.messages.parse({
      model: "claude-opus-5-6",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      ...(contenedor && { container: contenedor }),
      output_config: { effort: "low", format: betaZodOutputFormat(Busqueda) },
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 5 }],
      system: INSTRUCCIONES,
      messages: mensajes,
    });
    contenedor = respuesta.container?.id ?? contenedor;
    visto.push(JSON.stringify(respuesta.content.filter((b) => b.type !== "text")));
    if (respuesta.stop_reason === "pause_turn") {
      mensajes.push({ role: "assistant", content: respuesta.content });
      continue;
    }
    if (respuesta.stop_reason !== "end_turn" || !respuesta.parsed_output?.ideas.length) {
      throw new Error(`Respuesta incompleta: ${respuesta.stop_reason}`);
    }
    const resultados = visto.join("");
    return Promise.all(respuesta.parsed_output.ideas.slice(0, 4).map(async (idea) => {
      // Solo links que de verdad salieron en la búsqueda.
      const enlace = /^https:\/\//.test(idea.enlace) && resultados.includes(idea.enlace) ? idea.enlace : null;
      return { ...idea, enlace, imagen: enlace ? (await vistaPrevia(enlace)).imagen : null };
    }));
  }
  throw new Error("La búsqueda no terminó");
}

// Aparta la semana, para que dos personas a la vez no paguen dos búsquedas.
// Si una búsqueda se cayó, se puede volver a intentar a los 10 minutos.
async function apartar(semana: string): Promise<"mia" | "lista" | "ocupada" | "error"> {
  const supabase = await supabaseServidor();
  const { error } = await supabase.from("inspo").insert({ semana });
  if (!error) return "mia";
  if (error.code !== "23505") {
    console.error("No se pudo apartar la semana:", error.message);
    return "error";
  }
  const { data: fila } = await supabase.from("inspo").select("ideas").eq("semana", semana).maybeSingle();
  if (fila?.ideas) return "lista";
  const { data } = await supabase.from("inspo").update({ creado: new Date().toISOString() })
    .eq("semana", semana).is("ideas", null).lt("creado", new Date(Date.now() - 10 * 60_000).toISOString()).select("semana");
  return data?.length ? "mia" : "ocupada";
}

export async function POST() {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "Falta poner la ANTHROPIC_API_KEY" }, { status: 503 });

  const semana = estaSemana();
  const turno = await apartar(semana);
  if (turno === "lista") return Response.json({ ok: true });
  if (turno === "ocupada") return Response.json({ error: "Ya se están buscando ideas nuevas. Salen en unos minutos." }, { status: 202 });
  if (turno === "error") return Response.json({ error: "No se pudieron buscar ideas nuevas. Prueba más tarde." }, { status: 500 });

  try {
    const ideas = await buscarIdeas();
    const { error } = await (await supabaseServidor()).from("inspo").update({ ideas }).eq("semana", semana);
    if (error) throw new Error(error.message);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("No se pudieron buscar ideas:", error);
    return Response.json({ error: "No se pudieron buscar ideas nuevas. Prueba más tarde." }, { status: 502 });
  }
}
