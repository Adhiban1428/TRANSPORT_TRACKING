import { useState, useEffect, useRef } from 'react';
import { Navigation, Square, MapPin, Wifi, WifiOff, Bus, Route } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import LiveMap from '../components/LiveMap';
import StatsCard from '../components/StatsCard';
import Spinner from '../components/Spinner';
import api from '../services/api';
import { useDriverSocket } from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';

export default function DriverDashboard() {
  const [vehicle, setVehicle] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [isOnTrip, setIsOnTrip] = useState(false);
  const [currentPos, setCurrentPos] = useState(null);
  const [speed, setSpeed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [loadingVehicle, setLoadingVehicle] = useState(true);
  const watchRef = useRef(null);
  const prevPos = useRef(null);
  const { user } = useAuth();
  const { connected, emitLocation, emitTripEnd } = useDriverSocket(vehicle?._id);

  useEffect(() => {
    Promise.all([
      api.get('/vehicles/my-vehicle'),
      api.get('/routes'),
    ])
      .then(([vRes, rRes]) => {
        setVehicle(vRes.data);
        setRoutes(rRes.data);
      })
      .catch(() => toast.error('Failed to load vehicle data'))
      .finally(() => setLoadingVehicle(false));
  }, []);

  const startTrip = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    setIsOnTrip(true);
    toast.success('Trip started! Sharing location...');

    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, speed: spd } = pos.coords;
        setCurrentPos([lat, lng]);
        setSpeed(Math.round((spd || 0) * 3.6));

        if (prevPos.current) {
          const [pLat, pLng] = prevPos.current;
          const R = 6371;
          const dLat = ((lat - pLat) * Math.PI) / 180;
          const dLng = ((lng - pLng) * Math.PI) / 180;
          const a = Math.sin(dLat / 2) ** 2 + Math.cos((pLat * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
          const d = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          setDistance((prev) => +(prev + d).toFixed(2));
        }
        prevPos.current = [lat, lng];

        emitLocation({ lat, lng, speed: Math.round((spd || 0) * 3.6), routeId: vehicle?.routeId?._id });
      },
      (err) => toast.error('Location error: ' + err.message),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 5000 }
    );
  };

  const stopTrip = async () => {
    if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    emitTripEnd();
    try {
      await api.post('/location/end-trip');
    } catch {}
    setIsOnTrip(false);
    setSpeed(0);
    prevPos.current = null;
    toast.success('Trip ended');
  };

  const liveVehicles = currentPos
    ? [{ vehicleId: vehicle?._id, lat: currentPos[0], lng: currentPos[1], speed }]
    : [];

  if (loadingVehicle) return <Spinner full />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-16 max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Driver Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Hello, {user?.name}</p>
          </div>
          <div className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-full ${connected ? 'bg-green-50 dark:bg-green-900/20 text-green-600' : 'bg-red-50 dark:bg-red-900/20 text-red-500'}`}>
            {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {connected ? 'Connected' : 'Disconnected'}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard icon={<Bus size={20} />} label="Vehicle" value={vehicle?.vehicleNumber || 'N/A'} color="blue" />
          <StatsCard icon={<Route size={20} />} label="Route" value={vehicle?.routeId?.routeNumber || 'N/A'} color="green" />
          <StatsCard icon={<Navigation size={20} />} label="Speed" value={`${speed} km/h`} color="orange" />
          <StatsCard icon={<MapPin size={20} />} label="Distance" value={`${distance} km`} color="purple" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            {!vehicle ? (
              <div className="card text-center py-8">
                <Bus size={40} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 font-medium">No vehicle assigned</p>
                <p className="text-sm text-gray-400 mt-1">Contact admin to get assigned</p>
              </div>
            ) : (
              <div className="card">
                <h2 className="font-semibold mb-4">Vehicle Info</h2>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Vehicle No.</span>
                    <span className="font-semibold">{vehicle.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Type</span>
                    <span className="font-semibold capitalize">{vehicle.type}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Route</span>
                    <span className="font-semibold">{vehicle.routeId?.routeName || 'Not assigned'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Capacity</span>
                    <span className="font-semibold">{vehicle.capacity} seats</span>
                  </div>
                </div>
              </div>
            )}

            <div className="card">
              <h2 className="font-semibold mb-4">Trip Control</h2>
              {isOnTrip ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-700 dark:text-green-400 text-sm font-medium">Trip in progress</span>
                  </div>
                  {currentPos && (
                    <div className="text-xs text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded-lg font-mono">
                      {currentPos[0].toFixed(5)}, {currentPos[1].toFixed(5)}
                    </div>
                  )}
                  <button
                    onClick={stopTrip}
                    className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-95"
                  >
                    <Square size={18} />
                    End Trip
                  </button>
                </div>
              ) : (
                <button
                  onClick={startTrip}
                  disabled={!vehicle}
                  className="w-full py-3 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-95"
                >
                  <Navigation size={18} />
                  Start Trip
                </button>
              )}
            </div>

            {vehicle?.routeId?.stops?.length > 0 && (
              <div className="card">
                <h2 className="font-semibold mb-3 text-sm text-gray-500 uppercase tracking-wide">Stops</h2>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {vehicle.routeId.stops.map((stop, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {i + 1}
                      </div>
                      <span className="truncate">{stop.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="lg:col-span-2">
            <LiveMap
              vehicles={liveVehicles}
              routes={vehicle?.routeId ? [vehicle.routeId] : []}
              center={currentPos}
              height="520px"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
