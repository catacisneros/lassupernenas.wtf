"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { supabaseNavegador } from "@/lib/navegador";

export default function Publicar({ yo }: { yo: string }) {
  const router = useRouter();
  const [aviso, setAviso] = useState("");
  const [subiendo, setSubiendo] = useState(false);

  async function publicar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const datos = new FormData(form);
    const texto = String(datos.get("texto")).trim() || null;
    const enlace = String(datos.get("enlace")).trim() || null;
    const archivo = datos.get("foto") as File;
    if (!texto && !enlace && !archivo.size) return setAviso("Pon algo, no seas así");

    setSubiendo(true);
    setAviso("");
    try {
      const supabase = supabaseNavegador();
      let foto: string | null = null;
      if (archivo.size) {
        foto = `${yo}/${crypto.randomUUID()}`;
        const { error } = await supabase.storage.from("fotos").upload(foto, archivo, { contentType: archivo.type });
        if (error) throw error;
      }
      const { error } = await supabase.from("posts").insert({ texto, enlace, foto });
      if (error) throw error;
      form.reset();
      router.refresh();
    } catch (error) {
      console.error(error);
      setAviso("No se pudo publicar. Si es una foto, que sea JPG, PNG, WebP o GIF de menos de 10 MB.");
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <form onSubmit={publicar}>
      <p><label>¿Qué cuentas?<br /><textarea name="texto" /></label></p>
      <p><label>Foto <input name="foto" type="file" accept="image/jpeg,image/png,image/webp,image/gif" /></label></p>
      <p><label>Link de internet <input name="enlace" type="url" pattern="https?://.*" placeholder="https://..." /></label></p>
      <button disabled={subiendo}>{subiendo ? "Subiendo..." : "Publicar"}</button>
      <p role="status">{aviso}</p>
    </form>
  );
}
