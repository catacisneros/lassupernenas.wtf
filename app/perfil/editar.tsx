"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { achicar } from "@/lib/achicar";
import type { Persona } from "@/lib/grupo";
import { supabaseNavegador } from "@/lib/navegador";
import Avatar from "../avatar";
import Icono from "../iconos";

export default function Editar({ yo }: { yo: Persona }) {
  const router = useRouter();
  const [nombre, setNombre] = useState(yo.nombre);
  const [estado, setEstado] = useState(yo.estado ?? "");
  // undefined: no la cambió. null: la quitó.
  const [nueva, setNueva] = useState<{ blob: Blob; url: string } | null>();
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState({ texto: "", bien: false });
  const foto = nueva === undefined ? yo.foto : nueva?.url ?? null;

  // Suelta la vista previa anterior cuando cambia o al salir.
  useEffect(() => () => { if (nueva) URL.revokeObjectURL(nueva.url); }, [nueva]);

  async function escoger(archivo?: File) {
    if (!archivo) return;
    setAviso({ texto: "", bien: false });
    try {
      const blob = await achicar(archivo, 512, true);
      setNueva({ blob, url: URL.createObjectURL(blob) });
    } catch (error) {
      console.error(error);
      setAviso({ texto: "No se pudo abrir esa foto. Prueba con otra.", bien: false });
    }
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) return setAviso({ texto: "Falta el nombre.", bien: false });
    setGuardando(true);
    setAviso({ texto: "", bien: false });
    try {
      const supabase = supabaseNavegador();
      const cambios: { nombre: string; estado: string | null; foto?: string | null } = {
        nombre: nombre.trim(),
        estado: estado.trim() || null,
      };
      if (nueva) {
        cambios.foto = `${yo.id}/${crypto.randomUUID()}`;
        const { error } = await supabase.storage.from("fotos").upload(cambios.foto, nueva.blob, { contentType: "image/jpeg" });
        if (error) throw error;
      } else if (nueva === null) {
        cambios.foto = null;
      }
      const { error } = await supabase.from("perfiles").update(cambios).eq("id", yo.id).select("id").single();
      if (error) throw error;
      setAviso({ texto: "Guardado.", bien: true });
      router.refresh();
    } catch (error) {
      console.error(error);
      setAviso({ texto: "No se pudo guardar. Prueba otra vez.", bien: false });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="tarjeta pila">
      <div className="mi-foto">
        <Avatar nombre={nombre.trim() || "?"} foto={foto} color={yo.color} grande />
        <div className="fichas">
          <label className="boton">
            <Icono nombre="foto" /> {foto ? "Cambiar foto" : "Agregar foto"}
            <input className="oculto" type="file" accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => { escoger(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {foto && <button type="button" className="secundario" onClick={() => setNueva(null)}>Quitar foto</button>}
        </div>
      </div>
      <label className="campo">Nombre
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} required maxLength={30} autoComplete="off" />
        <small>El usuario para entrar no cambia.</small>
      </label>
      <label className="campo"><span>Estado <small>(opcional)</small></span>
        <input value={estado} onChange={(e) => setEstado(e.target.value)} maxLength={80} placeholder="Necesito vacaciones" autoComplete="off" />
      </label>
      <p role="status" className={aviso.bien ? "aviso bien" : "aviso"}>{aviso.texto}</p>
      <button className="ancho" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button>
    </form>
  );
}
