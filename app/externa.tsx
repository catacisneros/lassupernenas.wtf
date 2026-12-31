"use client";

import { useState, type ReactNode } from "react";

// Una imagen de otro sitio web. Si falta o no carga, muestra lo que tenga adentro.
export default function Externa({ src, children }: { src: string | null; children?: ReactNode }) {
  const [rota, setRota] = useState(false);
  if (!src || rota) return children ?? null;
  // Puede fallar antes de que React arranque: por eso también se revisa al montar.
  return (
    <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setRota(true)}
      ref={(img) => { if (img?.complete && !img.naturalWidth && img.currentSrc) setRota(true); }} />
  );
}
