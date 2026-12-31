import { aLugar, camposDe, places } from "@/lib/google";
import { miPerfil } from "@/lib/servidor";

export async function GET(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[\w-]{1,300}$/.test(id)) return Response.json({ error: "Ese lugar no existe" }, { status: 400 });
  const lugar = await places(`places/${id}?languageCode=es`, { campos: camposDe() });
  return lugar ? Response.json(aLugar(lugar)) : Response.json({ error: "Google no respondió" }, { status: 502 });
}
