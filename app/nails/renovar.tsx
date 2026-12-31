"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// La primera que entra en la semana hace que se busquen las ideas nuevas.
export default function Renovar() {
  const router = useRouter();
  const pedido = useRef(false);
  const [estado, setEstado] = useState("Buscando ideas nuevas. Tarda unos minutos.");

  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    fetch("/api/inspo", { method: "POST" })
      .then(async (res) => {
        if (res.status === 200) return router.refresh();
        setEstado((await res.json()).error);
      })
      .catch(() => setEstado("No se pudieron buscar ideas nuevas. Prueba más tarde."));
  }, [router]);

  return <p role="status" className="aviso">{estado}</p>;
}
