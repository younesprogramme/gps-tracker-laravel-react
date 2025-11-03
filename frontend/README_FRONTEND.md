# Frontend (React + Vite) - GPS Tracker

Install:
```
npm install
npm run dev
```

By default the app expects the API to be at http://127.0.0.1:8000. To change, create a .env file:
```
VITE_API_BASE=http://your-backend
```

This frontend uses:
- axios for HTTP requests
- localforage for offline storage (IndexedDB)
- leaflet for map rendering
