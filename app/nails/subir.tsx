"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { achicar } from "@/lib/achicar";
import { hoy } from "@/lib/fechas";
import { supabaseNavegador } from "@/lib/navegador";

// Un solo paso: se elige la foto y se sube con la fecha de hoy.
export default function Subir({ yo }: { yo: string }) {
  const router = useRouter();
  const [aviso, setAviso] = useState("");
  const [subiendo, setSubiendo] = useState(false);

  async function subir(archivo?: File) {
    if (!archivo) return;
    setSubiendo(true);
    setAviso("");
    try {
      const foto = await achicar(archivo, 1600);
      const supabase = supabaseNavegador();
      const ruta = `${yo}/${crypto.randomUUID()}`;
      const subida = await supabase.storage.from("fotos").upload(ruta, foto, { contentType: "image/jpeg" });
      if (subida.error) throw subida.error;
      const { error } = await supabase.from("unas").insert({ foto: ruta, fecha: hoy() });
      if (error) throw error;
      router.refresh();
    } catch (error) {
      console.error(error);
      setAviso("No se pudo subir la foto. Prueba otra vez.");
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <div className="pila">
      <label className="boton lleno" aria-busy={subiendo}>
        {subiendo ? "Subiendo..." : "Subir uñas"}
        <input className="oculto" type="file" accept="image/jpeg,image/png,image/webp" disabled={subiendo}
          onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <p role="status" className="aviso">{aviso}</p>
    </div>
  );
}
