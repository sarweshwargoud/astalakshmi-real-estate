import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { type Property, price } from "./domain";
import { useSite } from "./shared";
export default function MapView({ items }: { items: Property[] }) {
  const ref = useRef<HTMLDivElement>(null),
    { t, te } = useSite();
  const points = items.filter((p) => p.lat && p.lng);
  useEffect(() => {
    if (!ref.current || !points.length) return;
    const map = L.map(ref.current, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const coords = points.map((p) => [+p.lat, +p.lng] as [number, number]);
    points.forEach((p, i) => {
      const link = document.createElement("a");
      link.href = "/properties/" + p.id;
      link.textContent = p.title + " · " + t(p.location) + " ↗";
      L.marker(coords[i], {
        icon: L.divIcon({
          className: "pin",
          html: price(p.price, te),
          iconSize: [96, 30],
        }),
      })
        .addTo(map)
        .bindPopup(link);
    });
    map.fitBounds(coords, { padding: [60, 45], maxZoom: 14 });
    return () => {
      map.remove();
    };
  }, [items, te]);
  return (
    <>
      {points.length > 0 && <div className="map" ref={ref} />}
      {points.length < items.length && (
        <p>
          {t("Coordinates unavailable for", "నిర్దేశాంకాలు లేని ఆస్తులు")}{" "}
          {items.length - points.length}
        </p>
      )}
    </>
  );
}
