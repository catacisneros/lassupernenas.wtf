"use client";

import { useActionState, useState } from "react";
import { CATEGORIAS } from "@/lib/recos";
import { recomendar } from "./acciones";

export default function Recomendar({ categoria }: { categoria?: string }) {
  const vacio = { categoria: categoria ?? "", enlace: "", titulo: "", nota: "" };
  const [campos, setCampos] = useState(vacio);
  const [estado, enviar, enviando] = useActionState(async (antes: unknown, datos: FormData) => {
    const respuesta = await recomendar(antes, datos).catch(() => ({ aviso: "Algo falló. Prueba otra vez.", bien: false }));
    if (respuesta.bien) setCampos(vacio); // si falla, lo escrito se queda
    return respuesta;
  }, { aviso: "", bien: false });
  const campo = (nombre: keyof typeof vacio) => ({
    name: nombre,
    value: campos[nombre],
    onChange: (e: { target: { value: string } }) => setCampos({ ...campos, [nombre]: e.target.value }),
  });

  return (
    <details className="tarjeta a-mano">
      <summary>Agregar una reco</summary>
      <form action={enviar} className="pila">
        <label className="campo">Categoría
          <select {...campo("categoria")} required>
            <option value="" disabled>Escoge una categoría</option>
            {Object.entries(CATEGORIAS).map(([clave, nombre]) => <option key={clave} value={clave}>{nombre}</option>)}
          </select>
        </label>
        <label className="campo"><span>Link <small>(la imagen sale sola)</small></span>
          <input {...campo("enlace")} type="url" inputMode="url" placeholder="https://..." />
        </label>
        <label className="campo"><span>Nombre <small>(opcional si pones link)</small></span> <input {...campo("titulo")} maxLength={200} /></label>
        <label className="campo"><span>¿Por qué? <small>(opcional)</small></span> <textarea {...campo("nota")} maxLength={500} /></label>
        <p role="status" className={estado.bien ? "aviso bien" : "aviso"}>{estado.aviso}</p>
        <button disabled={enviando}>{enviando ? "Guardando..." : "Agregar"}</button>
      </form>
    </details>
  );
}
