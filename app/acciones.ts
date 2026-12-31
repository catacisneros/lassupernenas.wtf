"use server";

import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/servidor";

export async function salir() {
  await (await supabaseServidor()).auth.signOut({ scope: "local" });
  redirect("/");
}
