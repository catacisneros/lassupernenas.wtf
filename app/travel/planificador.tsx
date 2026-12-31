"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Lugar } from "@/lib/lugares";
import { costoTotal, lugaresDe, nombreDe, type Pedido, type Plan, type Respuesta } from "@/lib/plan";
import { guardarPlan } from "./acciones";
import Calendario from "./calendario";
import Explorador from "./explorador";
import VerPlan, { dolares } from "./plan";
import Vuelos from "./vuelos";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const abrir = (n: number) => document.getElementById(`opcion-${n}`)?.setAttribute("open", "");
const diasDe = (plan: Plan) => Math.max(...plan.itinerario.map((d) => d.dia));

export default function Planificador({ clave }: { clave: string }) {
  const router = useRouter();
  const [elegidos, setElegidos] = useState<Lugar[]>([]);
  const [resultado, setResultado] = useState<{ respuesta: Respuesta; porPersona: number; personas: number; desde: string | null; hasta: string | null }>();
  const [exactos, setExactos] = useState(false);
  const [fechas, setFechas] = useState({ desde: "", hasta: "" });
  const [origen, setOrigen] = useState("");
  const [personas, setPersonas] = useState("3");
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState<Plan>();
  const [guardados, setGuardados] = useState<Plan[]>([]);
  const [aviso, setAviso] = useState("");
  const [fallo, setFallo] = useState<{ plan: Plan; texto: string }>();
  const seccion = useRef<HTMLElement>(null);

  // El resultado sale debajo del formulario: baja hasta ahí cuando llega.
  useEffect(() => { if (resultado) seccion.current?.scrollIntoView(); }, [resultado]);

  const agregar = (lugar: Lugar) => {
    setAviso("");
    setElegidos((antes) => antes.some((l) => l.id === lugar.id || (l.esCiudad && lugar.esCiudad && l.nombre === lugar.nombre)) ? antes : [...antes, lugar]);
  };
  const quitar = (id: string) => setElegidos((antes) => antes.filter((l) => l.id !== id));
  const destinos = elegidos.filter((l) => l.esCiudad);
  const imperdibles = elegidos.filter((l) => !l.esCiudad);

  async function armar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    if (!elegidos.length) return setAviso("Elige al menos un lugar en el mapa o en el buscador.");
    if (destinos.length > 40 || imperdibles.length > 40) return setAviso("Son demasiados lugares. Quita algunos.");
    if (exactos && !fechas.hasta) return setAviso("Elige la ida y la vuelta en el calendario.");
    const { desde, hasta } = exactos ? fechas : { desde: null, hasta: null };
    const dias = desde && hasta ? (Date.parse(hasta) - Date.parse(desde)) / 86_400_000 + 1 : Number(datos.get("dias")) || null;
    if (dias && dias > 60) return setAviso("El máximo son 60 días.");
    setAviso("");
    setFallo(undefined);
    setResultado(undefined);
    setGuardados([]);
    setCargando(true);
    const porPersona = Number(datos.get("porPersona"));
    const pedido: Pedido = {
      destinos: destinos.map((l) => l.nombre),
      imperdibles: imperdibles.map((l) => (l.zona ? `${l.nombre} (${l.zona})` : l.nombre)),
      origen: origen.trim(),
      presupuesto: porPersona * Number(personas), // la IA trabaja con el total del grupo
      personas: Number(personas),
      dias,
      meses: datos.getAll("meses").map(String), // vacío con días exactos
      desde,
      hasta,
      extras: String(datos.get("extras")),
    };
    try {
      const res = await fetch("/api/itinerario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedido),
      });
      const cuerpo = await res.json();
      if (res.ok) setResultado({ respuesta: cuerpo, porPersona, personas: pedido.personas, desde, hasta });
      else setAviso(cuerpo.error);
    } catch {
      setAviso("Algo falló. Prueba otra vez.");
    } finally {
      setCargando(false);
    }
  }

  async function elegir(plan: Plan) {
    if (!resultado) return;
    setGuardando(plan);
    setFallo(undefined);
    const ok = await guardarPlan(plan, resultado.porPersona, resultado.personas, resultado.desde, resultado.hasta).catch(() => false);
    // Con una sola opción ya terminaron. Con varias se quedan aquí por si quieren guardar otra.
    if (ok && resultado.respuesta.viajes.length === 1) return router.push("/travel");
    setGuardando(undefined);
    if (ok) setGuardados((antes) => [...antes, plan]);
    else setFallo({ plan, texto: "No se pudo guardar. Prueba otra vez." });
  }

  const viajes = resultado?.respuesta.viajes ?? [];

  const grupo = (titulo: string, lugares: Lugar[]) => lugares.length > 0 && (
    <div className="grupo-elegidos">
      <h3>{titulo}</h3>
      <ul className="fichas">
        {lugares.map((l) => (
          <li key={l.id} className={l.esCiudad ? "ficha destino" : "ficha destino sitio"}>{l.nombre}
            <button type="button" aria-label={`Quitar ${l.nombre}`} onClick={() => quitar(l.id)}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <div className="planear">
        <Explorador clave={clave} elegidos={elegidos} agregar={agregar} quitar={quitar} />
        <form onSubmit={armar} className="tarjeta pila">
          <h2>Nuestro viaje</h2>
          {!elegidos.length && <p className="suave">Busca una ciudad o toca el mapa para agregar lugares.</p>}
          {grupo("Destinos", destinos)}
          {grupo("Lugares", imperdibles)}
          <label className="campo">¿Desde dónde salimos? <input value={origen} onChange={(e) => setOrigen(e.target.value)} required maxLength={100} /></label>
          <label className="campo"><span>Presupuesto por persona <small>(USD)</small></span> <input name="porPersona" type="number" inputMode="numeric" min={1} required /></label>
          <label className="campo">Cantidad de personas que van <input value={personas} onChange={(e) => setPersonas(e.target.value)} type="number" inputMode="numeric" min={1} max={20} required /></label>
          <fieldset>
            <legend>Fechas</legend>
            <div className="fichas">
              <label className="ficha"><input className="oculto" type="radio" name="tipo" checked={!exactos} onChange={() => setExactos(false)} />Días flexibles</label>
              <label className="ficha"><input className="oculto" type="radio" name="tipo" checked={exactos} onChange={() => setExactos(true)} />Días exactos</label>
            </div>
          </fieldset>
          {exactos ? (
            <Calendario {...fechas} cambiar={(desde, hasta) => { setFechas({ desde, hasta }); setAviso(""); }} />
          ) : (
            <>
              <label className="campo"><span>¿Cuántos días? <small>(opcional)</small></span> <input name="dias" type="number" inputMode="numeric" min={1} max={60} /></label>
              <fieldset>
                <legend>Meses <small>(opcional)</small></legend>
                <div className="fichas">
                  {MESES.map((m) => <label key={m} className="ficha"><input className="oculto" type="checkbox" name="meses" value={m} />{m}</label>)}
                </div>
              </fieldset>
            </>
          )}
          {origen.trim() && destinos[0] && (
            <Vuelos de={origen.trim()} a={destinos[0].nombre} personas={Number(personas) || undefined}
              desde={exactos ? fechas.desde : null} hasta={exactos ? fechas.hasta : null} />
          )}
          <label className="campo"><span>¿Algo más? <small>(opcional)</small></span> <textarea name="extras" maxLength={1000} placeholder="Playa, fiesta, cero caminar..." /></label>
          <p role="status" className="aviso">{aviso}</p>
          <button className="ancho" disabled={cargando}>{cargando ? "Armando el itinerario, tarda un minuto..." : "Armar itinerario"}</button>
        </form>
      </div>
      {resultado && (
        <section ref={seccion} className="tarjeta pila resultado">
          <h2>Itinerario</h2>
          <div className="tldr">
            <h3>TLDR</h3>
            <p>{resultado.respuesta.tldr}</p>
            <ul>
              {viajes.map((plan, i) => plan.itinerario.length > 0 && (
                <li key={i}>
                  {viajes.length > 1 ? <a href={`#opcion-${i + 1}`} onClick={() => abrir(i + 1)}>{i + 1}. {nombreDe(plan)}</a> : <b>{nombreDe(plan)}</b>}
                  <span>{diasDe(plan)} {diasDe(plan) === 1 ? "día" : "días"}, {dolares(Math.ceil(costoTotal(plan) / resultado.personas))} por persona</span>
                </li>
              ))}
            </ul>
          </div>
          {viajes.map((plan, i) => {
            const todo = (
              <div className="pila">
                {viajes.length > 1 && <p className="suave">{lugaresDe(plan)}</p>}
                <VerPlan plan={plan} porPersona={resultado.porPersona} personas={resultado.personas} desde={resultado.desde} hasta={resultado.hasta} />
                {plan.itinerario.length > 0 && (
                  <button className="ancho" disabled={!!guardando || guardados.includes(plan)} onClick={() => elegir(plan)}>
                    {guardando === plan ? "Guardando..." : guardados.includes(plan) ? "Guardado" : "Guardar en próximos viajes"}
                  </button>
                )}
                {fallo?.plan === plan && <p role="alert" className="aviso">{fallo.texto}</p>}
              </div>
            );
            if (viajes.length === 1) return <div key={i}>{todo}</div>;
            // Solo la primera sale abierta, para no llenar la pantalla.
            return (
              <details key={i} id={`opcion-${i + 1}`} className="opcion" open={i === 0}>
                <summary><span><small>{i ? `Opción ${i + 1}` : "Opción 1, la que más recomiendo"}</small><b>{nombreDe(plan)}</b></span></summary>
                {todo}
              </details>
            );
          })}
        </section>
      )}
    </>
  );
}
