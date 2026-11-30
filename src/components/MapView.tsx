import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export function MapView() {
  return (
    <MapContainer
      center={[52.4125, 12.5316]} // Beispiel: Brandenburg an der Havel
      zoom={13}
      style={{ height: "400px", width: "100%" }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>

      <Marker position={[52.4125, 12.5316]} />
    </MapContainer>
  );
}