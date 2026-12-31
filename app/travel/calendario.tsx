"use client";

import { useState } from "react";
import { bonita, hoy, rango } from "@/lib/fechas";

type Props = { desde: string; hasta: string; cambiar: (desde: string, hasta: string) => void };

// Se toca el día de ida y después el de vuelta.
export default function Calendario({ desde, hasta, cambiar }: Props) {
  const minimo = hoy();
  const [mes, setMes] = useState((desde || minimo).slice(0, 7));
  const [ano, numero] = mes.split("-").map(Number);
  const primero = new Date(Date.UTC(ano, numero - 1, 1));
  const dias = new Date(Date.UTC(ano, numero, 0)).getUTCDate();
  const mover = (cuanto: number) => setMes(new Date(Date.UTC(ano, numero - 1 + cuanto, 1)).toISOString().slice(0, 7));

  function tocar(dia: string) {
    if (!desde || hasta || dia < desde) cambiar(dia, "");
    else cambiar(desde, dia);
  }

  return (
    <div className="calendario">
      <div className="calendario-mes">
        <button type="button" aria-label="Mes anterior" disabled={mes <= minimo.slice(0, 7)} onClick={() => mover(-1)}>←</button>
        <b aria-live="polite">{primero.toLocaleDateString("es", { month: "long", year: "numeric", timeZone: "UTC" })}</b>
        <button type="button" aria-label="Mes siguiente" onClick={() => mover(1)}>→</button>
      </div>
      <div className="calendario-dias">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <span key={i} aria-hidden="true">{d}</span>)}
        {Array.from({ length: dias }, (_, i) => {
          const dia = `${mes}-${String(i + 1).padStart(2, "0")}`;
          const punta = dia === desde || dia === hasta;
          return (
            <button key={dia} type="button" disabled={dia < minimo} aria-label={bonita(dia)} aria-pressed={punta}
              className={hasta && dia > desde && dia < hasta ? "medio" : undefined}
              style={i === 0 ? { gridColumnStart: ((primero.getUTCDay() + 6) % 7) + 1 } : undefined}
              onClick={() => tocar(dia)}>{i + 1}</button>
          );
        })}
      </div>
      <p role="status" className="suave">{hasta ? rango(desde, hasta) : desde ? "Ahora elige la vuelta" : "Elige la ida"}</p>
    </div>
  );
}
