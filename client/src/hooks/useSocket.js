import { useEffect, useState, useCallback } from 'react';
import socket from '../services/socket';

export function useSocketTracking() {
  const [vehicles, setVehicles] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('receiveLocation', ({ vehicleId, lat, lng, speed, routeId }) => {
      setVehicles((prev) => {
        const idx = prev.findIndex((v) => v.vehicleId === vehicleId);
        const updated = { vehicleId, lat, lng, speed, routeId, timestamp: Date.now() };
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = updated;
          return next;
        }
        return [...prev, updated];
      });
    });

    socket.on('vehicleOffline', ({ vehicleId }) => {
      setVehicles((prev) => prev.filter((v) => v.vehicleId !== vehicleId));
    });

    return () => {
      socket.off('receiveLocation');
      socket.off('vehicleOffline');
      socket.off('connect');
      socket.off('disconnect');
      socket.disconnect();
    };
  }, []);

  return { vehicles, connected };
}

export function useDriverSocket(vehicleId) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!vehicleId) return;
    socket.connect();
    socket.emit('driverConnect', { vehicleId });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.disconnect();
    };
  }, [vehicleId]);

  const emitLocation = useCallback(
    ({ lat, lng, speed, routeId }) => {
      if (vehicleId) socket.emit('locationUpdate', { vehicleId, lat, lng, speed, routeId });
    },
    [vehicleId]
  );

  const emitTripEnd = useCallback(() => {
    if (vehicleId) socket.emit('tripEnded', { vehicleId });
  }, [vehicleId]);

  return { connected, emitLocation, emitTripEnd };
}
