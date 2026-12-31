import Link from "next/link";
import Carrusel from "./carrusel";

// Para cambiar las fotos: pon los archivos en /public y actualiza esta lista.
const FOTOS = ["/lassupernenas1.png", "/lassupernenas2.png", "/lassupernenas3.png"];

export default function Inicio() {
  return (
    <main>
      <h1>las supernenas</h1>
      <Carrusel fotos={FOTOS} />
      <nav>
        <ul>
          <li><Link href="/travel">Viajecitos</Link></li>
          <li><Link href="/muro">El muro</Link></li>
          <li><Link href="/sorpresa">Sorpresa</Link></li>
        </ul>
      </nav>
    </main>
  );
}
