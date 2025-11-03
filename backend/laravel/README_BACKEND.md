# Backend (Laravel) - GPS Tracker (skeleton)

This is a minimal skeleton for the Laravel backend. It does NOT include vendor/ directory.
Steps to use:

1. Install dependencies
   ```
   composer install
   ```

2. Copy .env.example to .env and edit DB settings
   ```
   cp .env.example .env
   php artisan key:generate
   ```

3. Create database and run migrations
   ```
   php artisan migrate
   ```

4. Serve
   ```
   php artisan serve
   ```

API endpoints:
- POST /api/locations  -> store single point
- POST /api/locations/bulk -> store multiple points (payload: { points: [...] })

Notes:
- Add auth (Sanctum) if you need to restrict endpoints.
- This skeleton focuses on the tracking endpoints and basic model/migration.
