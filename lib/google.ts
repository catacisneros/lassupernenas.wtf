import "server-only";
import type { Lugar } from "./lugares";

const CAMPOS = ["id", "displayName", "primaryTypeDisplayName", "types", "addressComponents", "location", "photos"];
export const camposDe = (prefijo = "") => CAMPOS.map((c) => prefijo + c).join(",");

type Crudo = {
  id: string;
  displayName?: { text: string };
  primaryTypeDisplayName?: { text: string };
  types?: string[];
  addressComponents?: { longText: string; types?: string[] }[];
  location: { latitude: number; longitude: number };
  photos?: { name: string; authorAttributions?: { displayName: string }[] }[];
};

// Llama a Google Places. Devuelve null si falta la clave o si algo falla.
export async function places(ruta: string, { campos, cuerpo }: { campos?: string; cuerpo?: unknown } = {}) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/${ruta}`, {
      method: cuerpo ? "POST" : "GET",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, ...(campos && { "X-Goog-FieldMask": campos }) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    if (res.ok) return await res.json();
    console.error("Google Places falló:", res.status, await res.text());
  } catch (error) {
    console.error("Google Places falló:", error);
  }
  return null;
}

const parte = (p: Crudo, ...tipos: string[]) => {
  for (const tipo of tipos) {
    const hallada = p.addressComponents?.find((c) => c.types?.includes(tipo));
    if (hallada) return hallada.longText;
  }
};

export function aLugar(p: Crudo): Lugar {
  const ciudad = parte(p, "locality", "postal_town", "administrative_area_level_2", "administrative_area_level_1");
  const zona = [ciudad, parte(p, "country")].filter(Boolean).join(", ");
  const esCiudad = !!p.types?.some((t) => t === "locality" || t === "country");
  return {
    id: p.id,
    nombre: esCiudad && zona ? zona : p.displayName?.text ?? zona,
    esCiudad,
    tipo: p.primaryTypeDisplayName?.text ?? null,
    zona,
    lat: p.location.latitude,
    lng: p.location.longitude,
    foto: p.photos?.[0]?.name ?? null,
    credito: p.photos?.[0]?.authorAttributions?.[0]?.displayName ?? null,
  };
}

// La ciudad donde queda un sitio, para cuando tocan el mapa en cualquier parte.
export function suCiudad(p: Crudo): Lugar | null {
  const { zona, ...resto } = aLugar(p);
  if (!zona.includes(", ")) return null;
  return { ...resto, id: `ciudad:${zona}`, nombre: zona, zona, esCiudad: true, tipo: null };
}
