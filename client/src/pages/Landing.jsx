import { Link } from 'react-router-dom';
import { MapPin, Zap, Shield, Clock, Bus, Navigation, Users } from 'lucide-react';
import Navbar from '../components/Navbar';

const features = [
  { icon: <Zap size={24} />, title: 'Real-Time Tracking', desc: 'Live GPS updates every few seconds so you never miss your bus.', color: 'text-yellow-500' },
  { icon: <MapPin size={24} />, title: 'Route Visualization', desc: 'See full routes, stops, and ETAs on an interactive map.', color: 'text-blue-500' },
  { icon: <Clock size={24} />, title: 'Smart ETA', desc: 'Accurate arrival predictions based on live location data.', color: 'text-green-500' },
  { icon: <Shield size={24} />, title: 'Secure & Reliable', desc: 'JWT-secured roles for users, drivers, and admins.', color: 'text-purple-500' },
  { icon: <Navigation size={24} />, title: 'Driver Mode', desc: 'Drivers share live location with a single tap.', color: 'text-orange-500' },
  { icon: <Users size={24} />, title: 'Admin Control', desc: 'Full fleet and route management from one dashboard.', color: 'text-pink-500' },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-24 pb-16 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-transparent dark:from-blue-900/20 dark:via-purple-900/10" />
        <div className="absolute top-32 right-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-56 h-56 bg-purple-400/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Live tracking active
            </div>
            <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Track Your Bus{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                In Real-Time
              </span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-lg">
              Never wait at a bus stop again. TransitTrack gives you live GPS tracking, smart ETAs, and route info for your city's public transport.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary text-base px-8 py-3">
                Start Tracking Free
              </Link>
              <Link to="/login" className="btn-secondary text-base px-8 py-3">
                Sign In
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-8 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5"><Bus size={16} className="text-blue-500" /> 50+ Vehicles</span>
              <span className="flex items-center gap-1.5"><MapPin size={16} className="text-green-500" /> 20+ Routes</span>
              <span className="flex items-center gap-1.5"><Users size={16} className="text-purple-500" /> 1000+ Users</span>
            </div>
          </div>

          {/* Map Preview Card */}
          <div className="relative">
            <div className="glass rounded-3xl p-4 shadow-2xl">
              <div className="bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 rounded-2xl h-80 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%233B82F6' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}
                />
                <div className="text-center z-10">
                  <div className="text-6xl mb-3">🗺️</div>
                  <p className="text-blue-700 dark:text-blue-300 font-semibold">Interactive Live Map</p>
                  <p className="text-sm text-blue-600/70 dark:text-blue-400/70 mt-1">Sign in to see live buses</p>
                </div>
                {/* Floating bus markers */}
                <div className="absolute top-8 left-12 bg-blue-500 text-white text-xs px-2 py-1 rounded-full shadow-lg animate-bounce">🚌 Bus 12</div>
                <div className="absolute bottom-12 right-16 bg-green-500 text-white text-xs px-2 py-1 rounded-full shadow-lg animate-bounce" style={{ animationDelay: '0.5s' }}>🚌 Bus 7</div>
                <div className="absolute top-1/2 right-8 bg-purple-500 text-white text-xs px-2 py-1 rounded-full shadow-lg animate-bounce" style={{ animationDelay: '1s' }}>🚌 Bus 3</div>
              </div>
              <div className="mt-3 flex gap-2">
                <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className="text-xs text-gray-400">Next Arrival</p>
                  <p className="font-bold text-green-500">3 min</p>
                </div>
                <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className="text-xs text-gray-400">Active Buses</p>
                  <p className="font-bold text-blue-500">12</p>
                </div>
                <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className="text-xs text-gray-400">Routes</p>
                  <p className="font-bold text-purple-500">8</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gray-50/50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Everything You Need</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              A complete public transport tracking solution built for small cities.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card hover:shadow-md transition-shadow group">
                <div className={`${f.color} mb-4 group-hover:scale-110 transition-transform inline-block`}>{f.icon}</div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 shadow-xl">
            <h2 className="text-4xl font-extrabold mb-4">Ready to Track?</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8">
              Join thousands of commuters who never miss their bus.
            </p>
            <Link to="/register" className="btn-primary text-lg px-10 py-3.5 inline-block">
              Get Started — It's Free
            </Link>
          </div>
        </div>
      </section>

      <footer className="text-center py-6 text-sm text-gray-400 border-t border-gray-100 dark:border-gray-800">
        © {new Date().getFullYear()} TransitTrack — Real-Time Public Transport Tracking
      </footer>
    </div>
  );
}
