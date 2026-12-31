import { googleFlights, kayak } from "@/lib/vuelos";

export default function Vuelos(vuelo: Parameters<typeof googleFlights>[0]) {
  const enKayak = kayak(vuelo);
  return (
    <div>
      <p>Vuelos de {vuelo.de} a {vuelo.a}</p>
      <p className="links">
        <a href={googleFlights(vuelo)} target="_blank" rel="noreferrer">Ver en Google Flights</a>
        {enKayak && <a href={enKayak} target="_blank" rel="noreferrer">Ver en Kayak</a>}
      </p>
    </div>
  );
}
