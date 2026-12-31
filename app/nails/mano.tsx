// Unas uñas dibujadas con los colores de la idea, para cuando no hay foto.
export default function Mano({ colores }: { colores: string[] }) {
  const buenos = colores.filter((c) => /^#[0-9a-f]{6}$/i.test(c));
  const paleta = buenos.length ? buenos : ["#ecd3d1"];
  return (
    <svg viewBox="70 0 160 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="mano">
      {[72, 52, 44, 54, 84].map((y, i) => (
        <g key={i} transform={`translate(${26 + i * 52} ${y})`}>
          <path d="M-4 160V44C-4 14 8 2 20 2s24 12 24 42v116z" fill="#f3cdb8" />
          <path d="M2 62V32C2 10 10-14 20-14s18 24 18 46v30c0 9-36 9-36 0z" fill={paleta[i % paleta.length]} stroke="#2a1a15" strokeOpacity=".25" />
          <path d="M10 48V28c0-10 2-18 5-24" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
