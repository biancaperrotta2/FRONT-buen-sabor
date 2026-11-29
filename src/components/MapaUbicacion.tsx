import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface Coordenadas {
  latitud: number;
  longitud: number;
}

// Centro de Mendoza: donde arranca el mapa si la dirección todavía no tiene punto marcado.
const CENTRO_MENDOZA: [number, number] = [-32.8895, -68.8458];

// Mapa de OpenStreetMap donde el cliente toca su casa (figura 14, "Coordenadas"). Se marca con un
// círculo (no con el ícono de Leaflet, que con Vite pierde sus imágenes).
export const MapaUbicacion = ({
  valor,
  onCambiar,
  alto = "h-56",
}: {
  valor: Coordenadas | null;
  onCambiar: (c: Coordenadas) => void;
  alto?: string;
}) => {
  const centro: [number, number] = valor ? [valor.latitud, valor.longitud] : CENTRO_MENDOZA;
  return (
    <div className={`${alto} w-full rounded-md overflow-hidden border border-gray-300 relative z-0`}>
      <MapContainer center={centro} zoom={valor ? 16 : 12} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <AlTocar onCambiar={onCambiar} />
        <Seguir valor={valor} />
        {valor && (
          <CircleMarker
            center={[valor.latitud, valor.longitud]}
            radius={9}
            pathOptions={{ color: "#b45309", fillColor: "#f59e0b", fillOpacity: 0.9, weight: 3 }}
          />
        )}
      </MapContainer>
    </div>
  );
};

const AlTocar = ({ onCambiar }: { onCambiar: (c: Coordenadas) => void }) => {
  useMapEvents({
    click: (e) => onCambiar({ latitud: redondear(e.latlng.lat), longitud: redondear(e.latlng.lng) }),
  });
  return null;
};

// Si el punto cambia desde afuera (botón "Ubicar dirección" o "Usar mi ubicación"), el mapa lo sigue.
const Seguir = ({ valor }: { valor: Coordenadas | null }) => {
  const mapa = useMap();
  useEffect(() => {
    if (!valor) return;
    if (!mapa.getBounds().contains([valor.latitud, valor.longitud]) || mapa.getZoom() < 15) {
      mapa.setView([valor.latitud, valor.longitud], Math.max(mapa.getZoom(), 16));
    }
  }, [valor, mapa]);
  return null;
};

// 6 decimales ≈ 10 cm: de sobra para encontrar una casa.
const redondear = (n: number) => Math.round(n * 1_000_000) / 1_000_000;

// Busca la dirección escrita en OpenStreetMap (Nominatim) para poner el punto cerca; el cliente
// después lo corrige tocando el mapa. null si no la encuentra.
export async function buscarDireccion(texto: string): Promise<Coordenadas | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&q=${encodeURIComponent(texto)}`;
  const res = await fetch(url, { headers: { "Accept-Language": "es" } });
  if (!res.ok) return null;
  const datos: { lat: string; lon: string }[] = await res.json();
  if (datos.length === 0) return null;
  return { latitud: redondear(Number(datos[0].lat)), longitud: redondear(Number(datos[0].lon)) };
}

export default MapaUbicacion;
