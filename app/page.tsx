import Link from "next/link";

// Para cambiar la foto: pon el archivo en /public y actualiza este nombre.
const FOTO = "/foto.svg";

export default function Inicio() {
  return (
    <main>
      <h1>las supernenas</h1>
      <img src={FOTO} alt="Foto grupal de las supernenas" width={600} style={{ maxWidth: "100%" }} />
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
