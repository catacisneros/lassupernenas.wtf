import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/servidor";

async function entrar(datos: FormData) {
  "use server";
  const supabase = await supabaseServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: `${String(datos.get("usuario")).trim().toLowerCase()}@lassupernenas.wtf`,
    password: String(datos.get("clave")),
  });
  redirect(error ? "/login?error=1" : "/");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const listo = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  return (
    <main className="pila entrada">
      <Link href="/" className="volver">← Inicio</Link>
      <h1>Entrar</h1>
      {listo ? (
        <form action={entrar} className="tarjeta pila">
          <label className="campo">Usuario <input name="usuario" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required /></label>
          <label className="campo">Clave <input name="clave" type="password" autoComplete="current-password" required /></label>
          {error && <p role="alert" className="aviso">Usuario o clave incorrectos.</p>}
          <button className="ancho">Entrar</button>
        </form>
      ) : (
        <p className="tarjeta">Falta conectar Supabase (mira .env.example).</p>
      )}
    </main>
  );
}
