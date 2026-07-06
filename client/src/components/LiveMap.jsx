import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const busIcon = L.divIcon({
  html: `<div style="background:#3B82F6;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <span style="transform:rotate(45deg);font-size:14px;">🚌</span>
  </div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const stopIcon = L.divIcon({
  html: `<div style="background:#10B981;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`,
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 14, { duration: 1.5 });
  }, [center, map]);
  return null;
}

export default function LiveMap({ vehicles = [], routes = [], center, height = '100%' }) {
  const defaultCenter = center || [11.0168, 76.9558];

  return (
    <div style={{ height }} className="rounded-2xl overflow-hidden shadow-lg">
      <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {center && <FlyTo center={center} />}

        {routes.map((route) => {
          const positions = route.stops?.map((s) => [s.lat, s.lng]) || [];
          return (
            <div key={route._id}>
              {positions.length > 1 && (
                <Polyline positions={positions} color="#3B82F6" weight={4} opacity={0.7} dashArray="8,4" />
              )}
              {route.stops?.map((stop, i) => (
                <Marker key={i} position={[stop.lat, stop.lng]} icon={stopIcon}>
                  <Popup>
                    <div className="text-sm font-medium">{stop.name}</div>
                    <div className="text-xs text-gray-500">{route.routeName}</div>
                  </Popup>
                </Marker>
              ))}
            </div>
          );
        })}

        {vehicles.map((v) => (
          <Marker key={v.vehicleId} position={[v.lat, v.lng]} icon={busIcon}>
            <Popup>
              <div className="text-sm">
                <div className="font-bold text-blue-600">{v.vehicleId?.vehicleNumber || 'Bus'}</div>
                <div className="text-gray-600">{v.routeId?.routeName || 'En Route'}</div>
                <div className="text-xs text-gray-400 mt-1">Speed: {v.speed || 0} km/h</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
