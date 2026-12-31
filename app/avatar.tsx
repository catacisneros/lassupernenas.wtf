export default function Avatar({ nombre, foto, color, grande }: { nombre: string; foto: string | null; color: string; grande?: boolean }) {
  return (
    <span className={grande ? "inicial grande" : "inicial"} style={{ "--color": color }} aria-hidden="true">
      {foto ? <img src={foto} alt="" /> : nombre[0]}
    </span>
  );
}
