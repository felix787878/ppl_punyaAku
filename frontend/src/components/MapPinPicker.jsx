import { useCallback, useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";

function ClickPick({ onChange }) {
  useMapEvents({
    click(e) {
      onChange([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function MapPinPicker({ value, onChange, heightClass = "h-48" }) {
  const position = useMemo(() => value || [-6.95, 110.42], [value]);
  const [center] = useState(position);

  const handleChange = useCallback(
    (latlng) => {
      onChange?.(latlng);
    },
    [onChange]
  );

  return (
    <div className={`overflow-hidden rounded-xl ring-1 ring-stone-200 ${heightClass}`}>
      <MapContainer center={center} zoom={14} scrollWheelZoom className="h-full min-h-[12rem]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickPick onChange={handleChange} />
        {value && <Marker position={value} />}
      </MapContainer>
    </div>
  );
}
