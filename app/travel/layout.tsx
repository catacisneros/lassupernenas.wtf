import type { ReactNode } from "react";
import Pestanas from "../pestanas";

export default function Viajes({ children }: { children: ReactNode }) {
  return (
    <main className="pila ancha">
      <h1>Viajes</h1>
      <Pestanas de="/travel" />
      {children}
    </main>
  );
}
