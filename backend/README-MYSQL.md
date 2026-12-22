# THE LITTLE Artbox — MySQL backend

## 1. Create the database
Open MySQL Workbench, open `database/the_little_artbox_mysql.sql` from the project root and execute it.

## 2. Configure backend
Copy `.env.example` to `.env` and set DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and a long random JWT_SECRET. Never commit real credentials.

## 3. Install and run
From the `backend` folder:

```bash
npm install
npm start
```

Backend runs on `http://localhost:5000`. Test `http://localhost:5000/health` and `http://localhost:5000/api/categories`.

## 4. Frontend
Open `frontend/assets/js/config.js` and set `API_BASE` to your deployed backend URL when deploying (for local development keep `http://localhost:5000`). Admin API URL is configured at the top of `frontend/admin/app.js` and must match.

## 5. Deploy
Deploy the `backend` folder to Render with Build Command `npm install` and Start Command `npm start`. Add the same environment variables from `.env.example` in Render. Host the `frontend` folder on Vercel and update both frontend API base settings to your Render URL. Persist uploaded images using a Render persistent disk or external object storage; the included local uploads folder is not durable on ephemeral hosting.

## Fix: "Server requested authentication using caching_sha2_password..."
MySQL 8 sends the password encrypted with the server's RSA key, and the driver refuses to fetch that key over an unencrypted connection. Use one of these in `backend/.env`:

1. **TLS (recommended, required for Aiven/Railway):** `DB_SSL=true`. If the provider gives a CA certificate, also set `DB_SSL_CA=path/to/ca.pem`.
2. **Local MySQL without TLS:** copy the server's public key (`public_key.pem` or `caching_sha2_password` key from the MySQL data directory) and set `DB_PUBLIC_KEY_PATH=path/to/public_key.pem`.

Restart with `npm start`. You should see `MySQL connected: the_little_artbox`.
