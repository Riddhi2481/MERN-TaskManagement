# TeamFlow

TeamFlow is a MERN stack application starter for building a team collaboration workspace. This Day 1 setup provides the frontend and backend foundations without business features.

## Technology Stack

- React
- Vite
- React Router
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

## Project Structure

- `backend/src/config` contains database configuration.
- `backend/src/models`, `controllers`, `routes`, `middleware`, `services`, and `utils` are extension points for the API architecture.
- `backend/src/app.js` configures Express and the API health check; `backend/src/server.js` connects to MongoDB and starts the server.
- `frontend/src/pages` contains the home and dashboard placeholders.
- `frontend/src/routes` configures client-side navigation.
- `frontend/src/services` contains the frontend API helper.
- `frontend/src/components`, `layouts`, `context`, `hooks`, and `utils` are extension points for future UI features.

## Installation

Install dependencies separately in each application:

```powershell
cd backend
npm install
cd ..\frontend
npm install
```

## Environment Variables

Create local environment files by copying each example:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Set `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string. Never commit `.env` files or share database credentials.

Backend `backend/.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
```

Frontend `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Run Backend

```powershell
cd backend
npm install
npm run dev
```

The backend connects to MongoDB before it starts listening. If MongoDB is unavailable or `MONGO_URI` is invalid, startup reports the error and does not start the API server.

## Run Frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

## URLs

- Backend: <http://localhost:5000>
- Health check: <http://localhost:5000/api/health>
- Frontend: <http://localhost:5173>
- Frontend routes: `/` and `/dashboard`

The backend CORS policy allows the Vite development origin at `http://localhost:5173`.
