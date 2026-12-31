"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabaseNavegador } from "@/lib/navegador";
import Icono from "../iconos";

export default function Publicar({ yo }: { yo: string }) {
  const router = useRouter();
  const [aviso, setAviso] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [vista, setVista] = useState("");
  const inputFoto = useRef<HTMLInputElement>(null);

  // Suelta la vista previa anterior cuando cambia o al salir.
  useEffect(() => () => { if (vista) URL.revokeObjectURL(vista); }, [vista]);

  function quitarFoto() {
    if (inputFoto.current) inputFoto.current.value = "";
    setVista("");
  }

  async function publicar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const datos = new FormData(form);
    const texto = String(datos.get("texto")).trim() || null;
    const enlace = String(datos.get("enlace")).trim() || null;
    const archivo = datos.get("foto") as File;
    if (!texto && !enlace && !archivo.size) return setAviso("Escribe algo o agrega una foto.");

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
      setVista("");
      router.refresh();
    } catch (error) {
      console.error(error);
      setAviso("No se pudo publicar. Si es una foto, que sea JPG, PNG, WebP o GIF de menos de 10 MB.");
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <form onSubmit={publicar} className="tarjeta pila">
      <label className="campo">Texto <textarea name="texto" /></label>
      {vista && <img className="vista" src={vista} alt="La foto que vas a publicar" />}
      <div className="fichas">
        <label className="boton">
          <Icono nombre="foto" /> {vista ? "Cambiar foto" : "Agregar foto"}
          <input ref={inputFoto} className="oculto" name="foto" type="file" accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => { const archivo = e.target.files?.[0]; setVista(archivo ? URL.createObjectURL(archivo) : ""); }} />
        </label>
        {vista && <button type="button" className="secundario" onClick={quitarFoto}>Quitar foto</button>}
      </div>
      <label className="campo"><span>Link <small>(opcional)</small></span> <input name="enlace" type="url" pattern="https?://.*" placeholder="https://..." /></label>
      <p role="status" className="aviso">{aviso}</p>
      <button className="ancho" disabled={subiendo}>{subiendo ? "Subiendo..." : "Publicar"}</button>
    </form>
  );
}
