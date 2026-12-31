import { places } from "@/lib/google";
import { miPerfil } from "@/lib/servidor";

export async function GET(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  const nombre = new URL(req.url).searchParams.get("nombre") ?? "";
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(nombre)) return new Response(null, { status: 400 });
  const datos = await places(`${nombre}/media?maxHeightPx=500&skipHttpRedirect=true`);
  return datos?.photoUri
    ? new Response(null, { status: 302, headers: { Location: datos.photoUri, "Cache-Control": "private, max-age=1800" } })
    : new Response(null, { status: 404 });
}
