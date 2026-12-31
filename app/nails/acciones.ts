"use server";

import { revalidatePath } from "next/cache";
import { supabaseServidor } from "@/lib/servidor";

export async function borrarUnas(id: number) {
  const { error } = await (await supabaseServidor()).from("unas").delete().eq("id", id);
  if (error) console.error("No se borraron las uñas:", error.message);
  revalidatePath("/nails");
}
