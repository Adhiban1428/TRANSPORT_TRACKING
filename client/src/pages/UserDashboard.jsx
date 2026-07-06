import { useState, useEffect } from 'react';
import { Search, MapPin, Clock, Bus, Wifi, WifiOff, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import LiveMap from '../components/LiveMap';
import StatsCard from '../components/StatsCard';
import Spinner from '../components/Spinner';
import Navbar from '../components/Navbar';
import api from '../services/api';
import { useSocketTracking } from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';

function calcETA(busLat, busLng, stopLat, stopLng, speed = 30) {
  const R = 6371;
  const dLat = ((stopLat - busLat) * Math.PI) / 180;
  const dLng = ((stopLng - busLng) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((busLat * Math.PI) / 180) * Math.cos((stopLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round((dist / speed) * 60);
}

export default function UserDashboard() {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [search, setSearch] = useState('');
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const { vehicles, connected } = useSocketTracking();
  const { user } = useAuth();

  useEffect(() => {
    api.get('/routes')
      .then(({ data }) => setRoutes(data))
      .catch(() => toast.error('Failed to load routes'))
      .finally(() => setLoadingRoutes(false));
  }, []);

  const filteredRoutes = routes.filter(
    (r) =>
      r.routeName.toLowerCase().includes(search.toLowerCase()) ||
      r.routeNumber.toLowerCase().includes(search.toLowerCase())
  );

  const displayedRoutes = selectedRoute ? [selectedRoute] : routes;

  const liveVehiclesOnRoute = selectedRoute
    ? vehicles.filter((v) => v.routeId === selectedRoute._id)
    : vehicles;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-16 max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Live Tracking</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Welcome back, {user?.name}</p>
          </div>
          <div className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-full ${connected ? 'bg-green-50 dark:bg-green-900/20 text-green-600' : 'bg-red-50 dark:bg-red-900/20 text-red-500'}`}>
            {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {connected ? 'Live' : 'Offline'}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard icon={<Bus size={20} />} label="Active Buses" value={vehicles.length} color="blue" />
          <StatsCard icon={<MapPin size={20} />} label="Routes" value={routes.length} color="green" />
          <StatsCard icon={<Clock size={20} />} label="Avg ETA" value="8 min" color="orange" />
          <StatsCard icon={<Search size={20} />} label="Stops" value={routes.reduce((a, r) => a + (r.stops?.length || 0), 0)} color="purple" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input pl-9"
                placeholder="Search routes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="card">
              <h2 className="font-semibold mb-3 text-sm text-gray-500 uppercase tracking-wide">Routes</h2>
              {loadingRoutes ? (
                <Spinner />
              ) : filteredRoutes.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">No routes found</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {filteredRoutes.map((route) => (
                    <button
                      key={route._id}
                      onClick={() => setSelectedRoute(selectedRoute?._id === route._id ? null : route)}
                      className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                        selectedRoute?._id === route._id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{route.routeNumber}</span>
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                          {route.stops?.length || 0} stops
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{route.routeName}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Buses Panel */}
            <div className="card">
              <h2 className="font-semibold mb-3 text-sm text-gray-500 uppercase tracking-wide">Live Buses</h2>
              {liveVehiclesOnRoute.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">No buses online</p>
              ) : (
                <div className="space-y-2">
                  {liveVehiclesOnRoute.map((v) => {
                    const firstStop = selectedRoute?.stops?.[0];
                    const eta = firstStop ? calcETA(v.lat, v.lng, firstStop.lat, firstStop.lng) : null;
                    return (
                      <div key={v.vehicleId} className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🚌</span>
                          <div>
                            <p className="text-sm font-medium">{v.vehicleId?.vehicleNumber || 'Bus'}</p>
                            <p className="text-xs text-gray-400">{v.speed || 0} km/h</p>
                          </div>
                        </div>
                        {eta !== null && (
                          <span className="text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
                            ~{eta} min
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-2">
            <LiveMap
              vehicles={liveVehiclesOnRoute}
              routes={displayedRoutes}
              height="520px"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
