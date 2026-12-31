import type { Viaje } from "@/lib/viajes";
import { guardarViaje } from "./acciones";

export default function Formulario({ viaje }: { viaje?: Viaje }) {
  return (
    <form action={guardarViaje.bind(null, viaje?.id ?? null)} key={JSON.stringify(viaje)} className="pila">
      <label className="campo">Nombre del viaje <input name="lugar" defaultValue={viaje?.lugar ?? ""} required /></label>
      <div className="dos">
        <label className="campo">Desde <input name="desde" type="date" defaultValue={viaje?.desde ?? ""} /></label>
        <label className="campo">Hasta <input name="hasta" type="date" defaultValue={viaje?.hasta ?? ""} /></label>
      </div>
      <label className="campo"><span>Fecha aproximada <small>(si no hay fechas exactas)</small></span> <input name="fechas" defaultValue={viaje?.fechas ?? ""} placeholder="Mayo" /></label>
      <label className="campo">Presupuesto <input name="presupuesto" defaultValue={viaje?.presupuesto ?? ""} placeholder="$800 por persona" /></label>
      <label className="campo">Notas <textarea name="notas" defaultValue={viaje?.notas ?? ""} /></label>
      <button>Guardar</button>
    </form>
  );
}
