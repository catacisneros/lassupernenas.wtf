import { z } from "zod";
import { aLugar, camposDe, places, suCiudad } from "@/lib/google";
import { CATEGORIAS, type Categoria } from "@/lib/lugares";
import { miPerfil } from "@/lib/servidor";

const Consulta = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radio: z.coerce.number().min(1).max(50000),
  // "ciudad" busca en qué ciudad cayó el toque; las demás buscan sitios.
  tipo: z.enum(["ciudad", ...(Object.keys(CATEGORIAS) as Categoria[])]),
});

export async function GET(req: Request) {
  if (!(await miPerfil())) return Response.json({ error: "Esto es solo para el grupo" }, { status: 403 });
  const consulta = Consulta.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!consulta.success) return Response.json({ error: "Revisa los datos, algo no cuadra" }, { status: 400 });
  const { lat, lng, radio, tipo } = consulta.data;

  const datos = await places("places:searchNearby", {
    campos: camposDe("places."),
    cuerpo: {
      languageCode: "es",
      maxResultCount: tipo === "ciudad" ? 1 : 15,
      ...(tipo !== "ciudad" && { includedTypes: CATEGORIAS[tipo].tipos }),
      locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: radio } },
    },
  });
  if (!datos) return Response.json({ error: "Google no respondió" }, { status: 502 });
  const lugares = (datos.places ?? []).map(tipo === "ciudad" ? suCiudad : aLugar).filter(Boolean);
  return Response.json(lugares);
}
