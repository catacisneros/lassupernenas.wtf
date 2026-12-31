import { miPerfil } from "@/lib/servidor";

// Autocompletado de países y ciudades con Google Places. Sin API key devuelve una lista vacía.
export async function GET(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  const input = new URL(req.url).searchParams.get("q")?.trim().slice(0, 100);
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || !input) return Response.json([]);

  const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
    body: JSON.stringify({ input, languageCode: "es", includedPrimaryTypes: ["locality", "country"] }),
  });
  if (!res.ok) {
    console.error("Google Places falló:", res.status, await res.text());
    return Response.json([]);
  }
  const { suggestions = [] } = await res.json();
  return Response.json(
    suggestions.map((s: { placePrediction: { text: { text: string } } }) => s.placePrediction.text.text),
  );
}
