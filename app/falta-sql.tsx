// Cuando la base todavía no tiene la tabla que pide una página.
export const faltaTabla = (error: { code?: string } | null) => error?.code === "PGRST205";

export default function ErrorBase({ error }: { error: { code?: string } | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="aviso">
      {faltaTabla(error) ? "Falta correr supabase/actualizar.sql en Supabase para usar esta sección." : "Algo falló. Prueba otra vez."}
    </p>
  );
}
