import Link from "next/link";

export default function EnProceso({ titulo }: { titulo: string }) {
  return (
    <main>
      <Link href="/">← Volver</Link>
      <h1>{titulo}</h1>
      <p>Esto todavía está en proceso, ténganme paciencia 🫠</p>
    </main>
  );
}
