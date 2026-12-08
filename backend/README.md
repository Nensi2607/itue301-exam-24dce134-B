# SwiftParcel backend

## Run locally

Set `MONGO_URI`, `JWT_SECRET`, and `PORT` in the local backend `.env` file. Keep `.env` private.

```powershell
npm install
npm run seed
npm start
```

The API uses `http://localhost:5000/api/v1` by default.

## Scaling the cache and parcel notifications

The `node-cache` hub cache and the parcel `EventEmitter` live only in the memory of one Node.js process. With multiple backend instances, each process has its own cache and event listeners. A hub update handled by one instance will not invalidate another instance's cache, and a parcel event emitted by one instance will not reach listeners attached to another.

For multiple instances, replace `node-cache` with Redis so every backend instance reads and invalidates the same shared cache. Replace the in-process `EventEmitter` with RabbitMQ (or another message broker) so parcel-booked messages are published once and can be consumed by notification workers across instances. Keep notification processing separate from the HTTP response so booking remains non-blocking.
