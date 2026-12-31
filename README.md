# Indian Sign Language to Text System

## Production configuration

The frontend, Node.js backend, and Python recognition service are deployed separately.

### Backend

Copy `backend/.env.example` to `backend/.env` for local development, or configure the
same variables in the hosting provider.

Required variables:

- `PORT`: assigned by the hosting provider.
- `ALLOWED_ORIGINS`: comma-separated production frontend origin(s).
- `MONGO_URI`: production MongoDB connection string.
- `JWT_SECRET`: strong random secret used to sign authentication tokens.
- `PYTHON_SERVICE_URL`: public Python service URL.

Start locally:

```bash
cd backend
npm install
npm start
```

### Python recognition service

Use Python 3.11 and copy `python_service/.env.example` only for local development.
Set `ALLOWED_ORIGINS` to the Node.js backend origin if direct cross-origin access is
needed. The normal application flow proxies recognition through Node.js.

Install and start locally:

```bash
cd python_service
python -m pip install -r requirements.txt
uvicorn api:app --host 0.0.0.0 --port 8000
```

For a hosting provider, replace `8000` with the provider-assigned `$PORT` in the
service start command.

### Frontend

Set `VITE_API_URL` to the public Node.js backend origin. Example:

```text
VITE_API_URL=https://your-node-backend.example.com
```

Build:

```bash
cd frontend
npm install
npm run build
```

Deploy the generated `frontend/dist` directory to an HTTPS static host. Webcam access
requires HTTPS in a production browser.
