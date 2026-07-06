import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Bus, MapPin, Users, Route, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import api from '../services/api';

const TABS = ['Routes', 'Vehicles', 'Users'];

export default function AdminPanel() {
  const [tab, setTab] = useState('Routes');
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [editItem, setEditItem] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [r, v, u, d] = await Promise.all([
        api.get('/routes'),
        api.get('/vehicles'),
        api.get('/users'),
        api.get('/users/drivers'),
      ]);
      setRoutes(r.data);
      setVehicles(v.data);
      setUsers(u.data);
      setDrivers(d.data);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const openModal = (type, item = null) => {
    setEditItem(item);
    setModal(type);
  };

  const closeModal = () => {
    setModal(null);
    setEditItem(null);
  };

  const deleteItem = async (type, id) => {
    if (!confirm('Are you sure?')) return;
    try {
      await api.delete(`/${type}/${id}`);
      toast.success('Deleted successfully');
      fetchAll();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-16 max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Manage your fleet and routes</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard icon={<Route size={20} />} label="Total Routes" value={routes.length} color="blue" />
          <StatsCard icon={<Bus size={20} />} label="Vehicles" value={vehicles.length} color="green" />
          <StatsCard icon={<Users size={20} />} label="Users" value={users.filter(u => u.role === 'user').length} color="purple" />
          <StatsCard icon={<MapPin size={20} />} label="Drivers" value={drivers.length} color="orange" />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit mb-6">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t ? 'bg-white dark:bg-gray-900 shadow text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <>
            {tab === 'Routes' && (
              <RoutesTab routes={routes} onAdd={() => openModal('route')} onEdit={(r) => openModal('route', r)} onDelete={(id) => deleteItem('routes', id)} />
            )}
            {tab === 'Vehicles' && (
              <VehiclesTab vehicles={vehicles} onAdd={() => openModal('vehicle')} onEdit={(v) => openModal('vehicle', v)} onDelete={(id) => deleteItem('vehicles', id)} />
            )}
            {tab === 'Users' && (
              <UsersTab users={users} onDelete={(id) => deleteItem('users', id)} />
            )}
          </>
        )}
      </div>

      {modal === 'route' && (
        <RouteModal item={editItem} onClose={closeModal} onSave={fetchAll} />
      )}
      {modal === 'vehicle' && (
        <VehicleModal item={editItem} drivers={drivers} routes={routes} onClose={closeModal} onSave={fetchAll} />
      )}
    </div>
  );
}

function RoutesTab({ routes, onAdd, onEdit, onDelete }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Routes</h2>
        <button onClick={onAdd} className="btn-primary flex items-center gap-1.5 text-sm py-2 px-3">
          <Plus size={16} /> Add Route
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Route No.</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Name</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Stops</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Timings</th>
              <th className="text-right py-2 px-3 text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r) => (
              <tr key={r._id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                <td className="py-3 px-3 font-semibold text-blue-600 dark:text-blue-400">{r.routeNumber}</td>
                <td className="py-3 px-3">{r.routeName}</td>
                <td className="py-3 px-3">{r.stops?.length || 0}</td>
                <td className="py-3 px-3 text-gray-500">{r.timings?.join(', ') || '—'}</td>
                <td className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => onEdit(r)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 rounded-lg"><Pencil size={15} /></button>
                    <button onClick={() => onDelete(r._id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {routes.length === 0 && (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">No routes yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function VehiclesTab({ vehicles, onAdd, onEdit, onDelete }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Vehicles</h2>
        <button onClick={onAdd} className="btn-primary flex items-center gap-1.5 text-sm py-2 px-3">
          <Plus size={16} /> Add Vehicle
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Vehicle No.</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Type</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Driver</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Route</th>
              <th className="text-right py-2 px-3 text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v._id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                <td className="py-3 px-3 font-semibold">{v.vehicleNumber}</td>
                <td className="py-3 px-3 capitalize">{v.type}</td>
                <td className="py-3 px-3 text-gray-500">{v.driverId?.name || '—'}</td>
                <td className="py-3 px-3 text-gray-500">{v.routeId?.routeNumber || '—'}</td>
                <td className="py-3 px-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => onEdit(v)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-500 rounded-lg"><Pencil size={15} /></button>
                    <button onClick={() => onDelete(v._id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">No vehicles yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersTab({ users, onDelete }) {
  const roleColors = { admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', driver: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', user: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' };
  return (
    <div className="card">
      <h2 className="font-semibold mb-4">All Users</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Name</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Email</th>
              <th className="text-left py-2 px-3 text-gray-500 font-medium">Role</th>
              <th className="text-right py-2 px-3 text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                <td className="py-3 px-3 font-medium">{u.name}</td>
                <td className="py-3 px-3 text-gray-500">{u.email}</td>
                <td className="py-3 px-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[u.role]}`}>{u.role}</span>
                </td>
                <td className="py-3 px-3 text-right">
                  <button onClick={() => onDelete(u._id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={4} className="text-center py-8 text-gray-400">No users yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RouteModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({
    routeName: item?.routeName || '',
    routeNumber: item?.routeNumber || '',
    timings: item?.timings?.join(', ') || '',
    stops: item?.stops || [{ name: '', lat: '', lng: '' }],
  });
  const [saving, setSaving] = useState(false);

  const addStop = () => setForm({ ...form, stops: [...form.stops, { name: '', lat: '', lng: '' }] });
  const removeStop = (i) => setForm({ ...form, stops: form.stops.filter((_, idx) => idx !== i) });
  const updateStop = (i, field, val) => {
    const stops = [...form.stops];
    stops[i] = { ...stops[i], [field]: val };
    setForm({ ...form, stops });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      timings: form.timings.split(',').map((t) => t.trim()).filter(Boolean),
      stops: form.stops.map((s) => ({ name: s.name, lat: parseFloat(s.lat), lng: parseFloat(s.lng) })),
    };
    try {
      if (item) await api.put(`/routes/${item._id}`, payload);
      else await api.post('/routes', payload);
      toast.success(item ? 'Route updated' : 'Route created');
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? 'Edit Route' : 'Add Route'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Route Number</label>
            <input className="input" placeholder="e.g. R-01" value={form.routeNumber} onChange={(e) => setForm({ ...form, routeNumber: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Route Name</label>
            <input className="input" placeholder="e.g. City Center Loop" value={form.routeName} onChange={(e) => setForm({ ...form, routeName: e.target.value })} required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Timings (comma separated)</label>
          <input className="input" placeholder="06:00, 08:00, 10:00" value={form.timings} onChange={(e) => setForm({ ...form, timings: e.target.value })} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium">Stops</label>
            <button type="button" onClick={addStop} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><Plus size={12} /> Add Stop</button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {form.stops.map((stop, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input className="input flex-1" placeholder="Stop name" value={stop.name} onChange={(e) => updateStop(i, 'name', e.target.value)} required />
                <input className="input w-24" placeholder="Lat" type="number" step="any" value={stop.lat} onChange={(e) => updateStop(i, 'lat', e.target.value)} required />
                <input className="input w-24" placeholder="Lng" type="number" step="any" value={stop.lng} onChange={(e) => updateStop(i, 'lng', e.target.value)} required />
                {form.stops.length > 1 && (
                  <button type="button" onClick={() => removeStop(i)} className="text-red-400 hover:text-red-600 flex-shrink-0"><X size={16} /></button>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save Route'}</button>
        </div>
      </form>
    </Modal>
  );
}

function VehicleModal({ item, drivers, routes, onClose, onSave }) {
  const [form, setForm] = useState({
    vehicleNumber: item?.vehicleNumber || '',
    type: item?.type || 'bus',
    capacity: item?.capacity || 40,
    driverId: item?.driverId?._id || '',
    routeId: item?.routeId?._id || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (item) await api.put(`/vehicles/${item._id}`, form);
      else await api.post('/vehicles', form);
      toast.success(item ? 'Vehicle updated' : 'Vehicle created');
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? 'Edit Vehicle' : 'Add Vehicle'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Vehicle Number</label>
            <input className="input" placeholder="e.g. TN01AB1234" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="bus">Bus</option>
              <option value="minibus">Minibus</option>
              <option value="van">Van</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Capacity</label>
          <input className="input" type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Assign Driver</label>
          <select className="input" value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })}>
            <option value="">— No Driver —</option>
            {drivers.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.email})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Assign Route</label>
          <select className="input" value={form.routeId} onChange={(e) => setForm({ ...form, routeId: e.target.value })}>
            <option value="">— No Route —</option>
            {routes.map((r) => <option key={r._id} value={r._id}>{r.routeNumber} — {r.routeName}</option>)}
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" className="btn-primary flex-1" disabled={saving}>{saving ? 'Saving...' : 'Save Vehicle'}</button>
        </div>
      </form>
    </Modal>
  );
}
