import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import localforage from 'localforage';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function Tracker() {
  const [status, setStatus] = useState('init');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [localCount, setLocalCount] = useState(0);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const store = localforage.createInstance({ name: 'gps-tracker' });
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

  const getLocalPoints = async () => {
    const arr = (await store.getItem('points')) || [];
    setLocalCount(arr.length);
    return arr;
  };

  const addLocalPoint = async (p) => {
    const arr = await getLocalPoints();
    arr.push(p);
    await store.setItem('points', arr);
    setLocalCount(arr.length);
  };

  const sendPointToServer = async (point) => {
    try {
      await axios.post(API_BASE + '/api/locations', point);
      return true;
    } catch (e) {
      console.log('send failed', e);
      return false;
    }
  };

  const syncLocalPoints = async () => {
    const points = await getLocalPoints();
    if (!points.length) return;
    try {
      await axios.post(API_BASE + '/api/locations/bulk', { points });
      await store.setItem('points', []);
      setLocalCount(0);
      console.log('Sync OK');
    } catch (e) {
      console.error('Sync failed', e);
    }
  };

  const updateOnlineStatus = () => {
    setIsOnline(navigator.onLine);
    setStatus(navigator.onLine ? 'online' : 'offline');
    if (navigator.onLine) syncLocalPoints();
  };

  const onPosition = async (pos) => {
    const p = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      speed: pos.coords.speed,
      bearing: pos.coords.heading,
      tracked_at: new Date().toISOString(),
    };

    if (!markerRef.current) {
      markerRef.current = L.marker([p.lat, p.lng]).addTo(mapRef.current);
      mapRef.current.setView([p.lat, p.lng], 15);
    } else {
      markerRef.current.setLatLng([p.lat, p.lng]);
    }

    if (isOnline) {
      const ok = await sendPointToServer(p);
      if (!ok) await addLocalPoint(p);
    } else {
      await addLocalPoint(p);
    }
  };

  useEffect(() => {
    mapRef.current = L.map('map').setView([33.5731, -7.5898], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(mapRef.current);

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    getLocalPoints();
    updateOnlineStatus();

    const watchId = navigator.geolocation.watchPosition(onPosition, console.error, {
      enableHighAccuracy: true,
      maximumAge: 2000,
      timeout: 10000,
    });

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  return (
    <div>
      <div id="map" style={{ height: '500px', width: '100%' }}></div>
      <p>Status: <strong>{status}</strong> | Stock local: {localCount}</p>
      <button onClick={syncLocalPoints} disabled={!isOnline}>Forcer la synchronisation</button>
    </div>
  );
}
