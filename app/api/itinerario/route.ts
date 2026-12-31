import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { Pedido, Respuesta } from "@/lib/plan";
import { miPerfil } from "@/lib/servidor";

export const maxDuration = 300;

const INSTRUCCIONES = `Armas itinerarios básicos de viaje para un grupo de amigas, mujeres jóvenes. Escribe en español, directo y simple, como un mensaje entre amigas: frases cortas, sin chistes ni adornos.

- "viajes": son opciones, en orden de recomendación. La primera es la mejor para lo que pidieron: la ruta, el presupuesto y los días. Si ahí caben bien todos los lugares, pon solo esa. Si algo quedó fuera, agrega otras opciones (4 en total como máximo) que aprovechen los lugares que faltaron. Pueden repetir lugares de otra opción si la combinación conviene, por ejemplo porque los vuelos son baratos o quedan cerca. Ejemplo: si piden CDMX, Oaxaca, Tequila, Cancún, Miami y Nueva York, la opción 1 podría ser Miami y Nueva York, y las otras CDMX y Tequila, o Miami y Cancún. No metas opciones forzadas ni casi iguales.
- Cada opción es un viaje completo por su cuenta: el presupuesto, los días y las fechas se aplican a cada una por separado. Desde la opción 2, "resumen" empieza diciendo por qué vale la pena esa combinación.
- Escribe poco: esto tiene que leerse en el celular sin cansar. "resumen" es una frase, cada "motivo" es una frase corta y el "plan" de cada día son una o dos frases cortas con lo principal.
- "nombre": un nombre corto para el viaje, de 2 a 5 palabras, que diga a dónde van o a qué. Por ejemplo "Playa en Cancún" o "Comer por CDMX". Sin juegos de palabras, sin emojis y distinto en cada opción.
- "tldr": lo primero que van a leer. De 1 a 3 frases con lo más importante: cuál es la opción que más recomiendas, por qué, cuándo ir y si alcanza el presupuesto. Si hay más opciones, menciónalas en una frase. No pongas el costo: la página lo muestra al lado.
- "precauciones": un párrafo corto (2 a 4 frases) si en esos lugares hay algo que mujeres jóvenes viajando juntas deban saber: zonas que evitar, moverse de noche, taxis, acoso, estafas comunes, bebidas, normas de ropa o leyes locales, salud. Que sea concreto de esos lugares y diga qué hacer, sin alarmar ni dar consejos que sirven para cualquier viaje. Si hay un riesgo serio, dilo claro y pide revisar los avisos oficiales de viaje antes de reservar. Si no hay nada especial, déjalo vacío.
- El presupuesto es en USD, es el total para todo el grupo y cubre todo: vuelos ida y vuelta desde el origen, hospedaje, transporte, comida y actividades. Todos los costos que des son totales del grupo en USD, estimados de forma realista.
- Los destinos pueden ser ciudades o países; si es un país, elige las ciudades.
- "imperdibles" son sitios puntuales que el grupo eligió en el mapa: mételos en el itinerario por su nombre, agrupando los que quedan cerca. Sus ciudades cuentan como destinos pedidos aunque no estén en "destinos". Si alguno no cabe, dilo en el motivo de su ciudad.
- En "lugares" de cada opción pon los destinos pedidos que van en ella, y por qué. En la primera pon además los que quedaron fuera, como no incluidos, con el motivo y en qué otra opción van, si van en alguna. Que no falte ninguno de los pedidos. Deja fuera los que no quepan en el presupuesto, los días o la ruta.
- Si vienen "desde" y "hasta", son las fechas exactas: el itinerario tiene justo esos "dias", contando el de ida y el de vuelta, y "mes_recomendado" es el mes de esas fechas.
- Si no dan fechas, días o meses, elige lo que mejor convenga.
- "aeropuertos": el código IATA de tres letras del aeropuerto de salida y del de la primera ciudad del itinerario (o del primer destino pedido, si ninguno cabe).
- Si ningún destino cabe, devuelve una sola opción: deja "itinerario" vacío, los costos en 0 y recomienda en "alternativas" 2 o 3 lugares con una vibra parecida que sí quepan. Si alguno cabe, deja "alternativas" vacío.`;

export async function POST(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "Falta poner la ANTHROPIC_API_KEY" }, { status: 503 });
  }
  const pedido = Pedido.safeParse(await req.json().catch(() => null));
  if (!pedido.success) return Response.json({ error: "Revisa los datos, y prueba otra vez" }, { status: 400 });

  try {
    // En streaming porque con varios viajes la respuesta es larga y se podría cortar la conexión.
    const respuesta = await new Anthropic().beta.messages.stream({
      model: "claude-opus-5-6",
      max_tokens: 32000,
      // Si el modelo rechaza el pedido por error, otro modelo lo intenta.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(Respuesta) },
      system: INSTRUCCIONES,
      messages: [{ role: "user", content: JSON.stringify(pedido.data) }],
    }).finalMessage();
    if (respuesta.stop_reason !== "end_turn" || !respuesta.parsed_output) {
      throw new Error(`Respuesta incompleta: ${respuesta.stop_reason}`);
    }
    return Response.json(respuesta.parsed_output);
  } catch (error) {
    console.error("No se pudo armar el itinerario:", error);
    const saturado = error instanceof Anthropic.RateLimitError;
    return Response.json(
      { error: saturado ? "La IA está saturada. Prueba en unos minutos." : "La IA falló. Prueba otra vez." },
      { status: saturado ? 429 : 502 },
    );
  }
}
