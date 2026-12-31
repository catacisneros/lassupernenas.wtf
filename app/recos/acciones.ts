"use server";

import { revalidatePath } from "next/cache";
import { CATEGORIAS } from "@/lib/recos";
import { miPerfil, supabaseServidor } from "@/lib/servidor";
import { vistaPrevia } from "@/lib/vista";

export async function recomendar(_: unknown, datos: FormData): Promise<{ aviso: string; bien: boolean }> {
  if (!(await miPerfil())) return { aviso: "Primero tienes que entrar", bien: false };
  const campo = (nombre: string) => String(datos.get(nombre) ?? "").trim();
  const categoria = campo("categoria");
  const enlace = campo("enlace") || null;
  if (!(categoria in CATEGORIAS)) return { aviso: "Escoge una categoría", bien: false };
  if (enlace && !/^https?:\/\//i.test(enlace)) return { aviso: "El link tiene que empezar con https://", bien: false };

  const vista = enlace ? await vistaPrevia(enlace) : { titulo: null, imagen: null };
  const titulo = (campo("titulo") || vista.titulo || "").slice(0, 200);
  if (!titulo) return { aviso: enlace ? "Ese link no trae nombre. Escríbelo tú." : "Pon un nombre o un link.", bien: false };

  const { error } = await (await supabaseServidor()).from("recos")
    .insert({ categoria, titulo, enlace, imagen: vista.imagen, nota: campo("nota").slice(0, 500) || null });
  if (error) {
    console.error("No se guardó la reco:", error.message);
    return { aviso: "No se pudo guardar. Prueba otra vez.", bien: false };
  }
  revalidatePath("/recos");
  return { aviso: "Listo.", bien: true };
}

export async function borrarReco(id: number) {
  const { error } = await (await supabaseServidor()).from("recos").delete().eq("id", id);
  if (error) console.error("No se borró la reco:", error.message);
  revalidatePath("/recos");
}
