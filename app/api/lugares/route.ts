import { places } from "@/lib/google";
import type { Sugerencia } from "@/lib/lugares";
import { miPerfil } from "@/lib/servidor";

// Autocompletado de países y ciudades. Sin API key devuelve una lista vacía.
export async function GET(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  const input = new URL(req.url).searchParams.get("q")?.trim().slice(0, 100);
  if (!input) return Response.json([]);
  const datos = await places("places:autocomplete", {
    cuerpo: { input, languageCode: "es", includedPrimaryTypes: ["locality", "country"] },
  });
  const sugerencias: Sugerencia[] = (datos?.suggestions ?? []).map(
    (s: { placePrediction: { placeId: string; text: { text: string } } }) => ({ id: s.placePrediction.placeId, texto: s.placePrediction.text.text }),
  );
  return Response.json(sugerencias);
}
