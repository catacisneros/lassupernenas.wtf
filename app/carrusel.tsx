"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// Ocupa el mismo espacio que la foto (600x400). Pasa sola cada 5 segundos; también se puede deslizar o tocar.
export default function Carrusel({ fotos }: { fotos: string[] }) {
  const cinta = useRef<HTMLDivElement>(null);
  const quieto = useRef(false);

  function siguiente() {
    const el = cinta.current;
    if (!el) return;
    const actual = Math.round(el.scrollLeft / el.clientWidth);
    const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((actual + 1) % fotos.length) * el.clientWidth, behavior: calma ? "auto" : "smooth" });
  }

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = setInterval(() => { if (!quieto.current) siguiente(); }, 5000);
    return () => clearInterval(reloj);
  });

  const parar = () => { quieto.current = true; };

  return (
    <div ref={cinta} tabIndex={0} role="group" aria-label="Nuestras fotos, desliza para ver más"
      onPointerDown={parar} onFocus={parar} onClick={siguiente}
      style={{ display: "flex", width: 600, maxWidth: "100%", aspectRatio: "3 / 2", marginBottom: 20, overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", cursor: "pointer" }}>
      {fotos.map((foto, i) => (
        <div key={foto} style={{ position: "relative", flex: "0 0 100%", overflow: "hidden", scrollSnapAlign: "start" }}>
          {/* El zoom chiquito esconde los bordes blancos de las capturas. */}
          <Image src={foto} alt={`Las supernenas, foto ${i + 1} de ${fotos.length}`} fill sizes="600px" loading="eager"
            style={{ objectFit: "cover", objectPosition: "center 20%", transform: "scale(1.03)" }} />
        </div>
      ))}
    </div>
  );
}
