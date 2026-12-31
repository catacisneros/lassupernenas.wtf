import { elGrupo } from "@/lib/grupo";
import { miPerfil } from "@/lib/servidor";
import Editar from "./editar";

export default async function Perfil() {
  const perfil = await miPerfil();
  const yo = perfil && (await elGrupo()).find((p) => p.id === perfil.id);
  if (!yo) return <main><p className="tarjeta">Esto es solo para nosotras.</p></main>;

  return (
    <main className="pila entrada">
      <h1>Mi perfil</h1>
      <Editar yo={yo} />
    </main>
  );
}
