import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { Pedido, Plan } from "@/lib/plan";
import { miPerfil } from "@/lib/servidor";

export const maxDuration = 300;

const INSTRUCCIONES = `Armas itinerarios básicos de viaje para un grupo de amistades. Escribe en español coloquial, con humor pero claro, y sin asumir el género de nadie.

- El presupuesto es en USD, es el total para todo el grupo y cubre todo: vuelos ida y vuelta desde el origen, hospedaje, transporte, comida y actividades. Todos los costos que des son totales del grupo en USD, estimados de forma realista.
- Los destinos pueden ser ciudades o países; si es un país, elige las ciudades.
- En "lugares" pon cada destino pedido, si lo incluyes o no, y por qué. Deja fuera los que no quepan en el presupuesto, los días o la ruta.
- Si no dan días o meses, elige lo que mejor convenga.
- Si ningún destino cabe, deja "itinerario" vacío, los costos en 0 y recomienda en "alternativas" 2 o 3 lugares con una vibra parecida que sí quepan. Si alguno cabe, "alternativas" puede ir vacío.`;

export async function POST(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Falta poner la ANTHROPIC_API_KEY" }, { status: 503 });
  }
  const pedido = Pedido.safeParse(await req.json().catch(() => null));
  if (!pedido.success) return Response.json({ error: "Revisa los datos, algo no cuadra" }, { status: 400 });

  try {
    const respuesta = await new Anthropic().beta.messages.parse({
      model: "claude-opus-5-6",
      max_tokens: 16000,
      // Si el modelo rechaza el pedido por error, otro modelo lo intenta.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(Plan) },
      system: INSTRUCCIONES,
      messages: [{ role: "user", content: JSON.stringify(pedido.data) }],
    });
    if (respuesta.stop_reason !== "end_turn" || !respuesta.parsed_output) {
      throw new Error(`Respuesta incompleta: ${respuesta.stop_reason}`);
    }
    return Response.json(respuesta.parsed_output);
  } catch (error) {
    console.error("No se pudo armar el itinerario:", error);
    const saturado = error instanceof Anthropic.RateLimitError;
    return Response.json(
      { error: saturado ? "La IA está a full, prueba en un ratito" : "Se cayó la IA, prueba otra vez" },
      { status: saturado ? 429 : 502 },
    );
  }
}
