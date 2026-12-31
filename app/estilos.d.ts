import "react";

// Deja pasar el color de cada quien como variable de CSS: style={{ "--color": ... }}
declare module "react" {
  interface CSSProperties {
    "--color"?: string;
  }
}
