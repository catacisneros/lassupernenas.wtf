"use client";

// Botón de borrar que pregunta antes.
export default function Borrar({ accion, pregunta, children }: { accion: () => Promise<void>; pregunta: string; children: string }) {
  return (
    <form action={accion} onSubmit={(e) => { if (!confirm(pregunta)) e.preventDefault(); }}>
      <button className="secundario chico">{children}</button>
    </form>
  );
}
