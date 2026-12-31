import { miPerfil } from "@/lib/servidor";
import Planificador from "../planificador";

export default async function Planner() {
  // El mapa necesita la clave en el navegador: solo se la mandamos a quien es del grupo.
  if (!(await miPerfil())) return <p className="tarjeta">Esto es solo para nosotras.</p>;
  return <Planificador clave={process.env.GOOGLE_MAPS_API_KEY ?? ""} />;
}
