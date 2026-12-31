export default function EnProceso({ titulo }: { titulo: string }) {
  return (
    <main className="pila">
      <h1>{titulo}</h1>
      <p className="tarjeta">En proceso.</p>
    </main>
  );
}
