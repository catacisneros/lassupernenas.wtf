"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Pedido, Plan } from "@/lib/plan";
import { guardarPlan } from "./acciones";
import VerPlan from "./plan";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export default function Planificador() {
  const [destinos, setDestinos] = useState<string[]>([]);
  const [lugar, setLugar] = useState("");
  const [sugerencias, setSugerencias] = useState<string[]>([]);
  const [resultado, setResultado] = useState<{ plan: Plan; presupuesto: number }>();
  const [cargando, setCargando] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (lugar.trim().length < 2) return;
    const control = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const res = await fetch(`/api/lugares?q=${encodeURIComponent(lugar)}`, { signal: control.signal });
        if (res.ok) setSugerencias(await res.json());
      } catch {
        // Sin sugerencias igual se puede escribir el lugar a mano.
      }
    }, 300);
    return () => { clearTimeout(espera); control.abort(); };
  }, [lugar]);

  function agregar() {
    const nuevo = lugar.trim();
    if (nuevo && !destinos.includes(nuevo)) setDestinos([...destinos, nuevo]);
    setLugar("");
  }

  async function armar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const pendiente = lugar.trim();
    const todos = pendiente && !destinos.includes(pendiente) ? [...destinos, pendiente] : destinos;
    if (!todos.length) return setAviso("Pon al menos un destino, pues");
    setDestinos(todos);
    setLugar("");
    setAviso("");
    setResultado(undefined);
    setCargando(true);
    const pedido: Pedido = {
      destinos: todos,
      origen: String(datos.get("origen")),
      presupuesto: Number(datos.get("presupuesto")),
      personas: Number(datos.get("personas")),
      dias: Number(datos.get("dias")) || null,
      meses: datos.getAll("meses").map(String),
      extras: String(datos.get("extras")),
    };
    try {
      const res = await fetch("/api/itinerario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedido),
      });
      const cuerpo = await res.json();
      if (res.ok) setResultado({ plan: cuerpo, presupuesto: pedido.presupuesto });
      else setAviso(cuerpo.error);
    } catch {
      setAviso("Algo falló, prueba otra vez");
    } finally {
      setCargando(false);
    }
  }

  async function elegir() {
    if (!resultado) return;
    const ok = await guardarPlan(resultado.plan, resultado.presupuesto);
    setAviso(ok ? "¡Listo! Ya es el próximo viaje 🎉" : "No se pudo guardar, prueba otra vez");
  }

  return (
    <>
      <form onSubmit={armar}>
        <p>
          <label>¿A dónde? (país o ciudad){" "}
            <input list="lugares" value={lugar} onChange={(e) => setLugar(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregar(); } }} />
          </label>{" "}
          <button type="button" onClick={agregar}>Agregar</button>
          <datalist id="lugares">{sugerencias.map((s) => <option key={s} value={s} />)}</datalist>
        </p>
        <ul>
          {destinos.map((d) => (
            <li key={d}>{d}{" "}
              <button type="button" aria-label={`Quitar ${d}`} onClick={() => setDestinos(destinos.filter((x) => x !== d))}>Quitar</button>
            </li>
          ))}
        </ul>
        <p><label>¿Desde dónde salen? <input name="origen" required maxLength={100} /></label></p>
        <p><label>Presupuesto total del grupo (USD) <input name="presupuesto" type="number" min={1} required /></label></p>
        <p><label>¿Cuántas personas? <input name="personas" type="number" min={1} max={20} defaultValue={3} required /></label></p>
        <p><label>Días (opcional) <input name="dias" type="number" min={1} max={60} /></label></p>
        <fieldset>
          <legend>Meses (opcional)</legend>
          {MESES.map((m) => <label key={m}><input type="checkbox" name="meses" value={m} /> {m} </label>)}
        </fieldset>
        <p><label>¿Algo más? (playa, fiesta, cero caminar...)<br /><textarea name="extras" maxLength={1000} /></label></p>
        <button disabled={cargando}>{cargando ? "Pensando, dame un minuto..." : "Ármame el viaje"}</button>
      </form>
      <p role="status">{aviso}</p>
      {resultado && (
        <section>
          <VerPlan {...resultado} />
          {resultado.plan.itinerario.length > 0 && <button onClick={elegir}>Este es el próximo viaje</button>}
        </section>
      )}
    </>
  );
}
