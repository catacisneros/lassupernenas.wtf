"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function Carrusel({ fotos }: { fotos: string[] }) {
  const cinta = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const [quieto, setQuieto] = useState(false);

  function ir(i: number) {
    const el = cinta.current;
    if (!el) return;
    const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: ((i + fotos.length) % fotos.length) * el.clientWidth, behavior: calma ? "auto" : "smooth" });
  }

  // Pasa sola cada 5 segundos hasta que alguien la toque.
  useEffect(() => {
    if (quieto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = setTimeout(() => ir(actual + 1), 5000);
    return () => clearTimeout(reloj);
  });

  const parar = () => setQuieto(true);

  return (
    <section className="carrusel" aria-label="Nuestras fotos" onPointerEnter={parar} onPointerDown={parar} onFocus={parar}>
      <div ref={cinta} className="cinta" tabIndex={0} role="group" aria-label="Desliza para ver más fotos"
        onScroll={(e) => setActual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {fotos.map((foto, i) => (
          <div key={foto} className="foto">
            <Image src={foto} alt={`Las supernenas, foto ${i + 1} de ${fotos.length}`} fill preload={i === 0}
              loading={i === 0 ? undefined : "eager"} sizes="(min-width: 860px) 900px, 100vw" />
          </div>
        ))}
      </div>
      <div className="pase">
        <span>{actual + 1} / {fotos.length}</span>
        <button type="button" aria-label="Foto anterior" onClick={() => ir(actual - 1)}>←</button>
        <button type="button" aria-label="Foto siguiente" onClick={() => ir(actual + 1)}>→</button>
      </div>
    </section>
  );
}
