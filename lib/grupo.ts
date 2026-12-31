import "server-only";
import { cache } from "react";
import { firmarFotos } from "./fotos";
import { supabaseServidor } from "./servidor";

// Un color por persona, en orden de id para que no cambie.
const COLORES = ["var(--azul)", "var(--piedra)", "var(--rubor)"];

export type Persona = { id: string; nombre: string; estado: string | null; foto: string | null; color: string };

// Todos los perfiles, con la foto lista para mostrar. A quien no es del grupo, la base le devuelve una lista vacía.
export const elGrupo = cache(async (): Promise<Persona[]> => {
  const supabase = await supabaseServidor();
  // "*" para que siga funcionando aunque todavía no se haya corrido supabase/actualizar.sql.
  const { data, error } = await supabase.from("perfiles").select("*").order("id");
  if (error) console.error("No se cargaron los perfiles:", error.message);
  const urls = await firmarFotos((data ?? []).map((p) => p.foto));
  return (data ?? []).map((p, i) => ({
    id: p.id,
    nombre: p.nombre,
    estado: p.estado ?? null,
    foto: urls.get(p.foto) ?? null,
    color: COLORES[i % COLORES.length],
  }));
});

// Busca a alguien por id, aunque ya no esté.
export const buscarEn = (grupo: Persona[]) => (id: string) =>
  grupo.find((p) => p.id === id) ?? { id, nombre: "¿?", estado: null, foto: null, color: COLORES[0] };
