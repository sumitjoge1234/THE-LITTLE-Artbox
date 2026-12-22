# THE LITTLE Artbox — Website + MySQL Backend

This package contains the original website frontend with a MySQL-based Express backend integration.

## Quick start (Windows / VS Code)

1. Open MySQL Workbench and run `database/the_little_artbox_mysql.sql`.
2. Open terminal and run `cd backend`.
3. Run `npm install`.
4. Copy `.env.example` to `.env`, then fill in your MySQL connection details and secure admin/JWT values.
5. Run `npm start`.
6. Open `http://localhost:5000/health` to verify the backend.
7. Open `frontend/index.html` with VS Code Live Server.

Local API URL is `http://localhost:5000`. It is configured in `frontend/assets/js/config.js`, `frontend/admin/app.js`, and `frontend/admin/login.html`. For deployment, replace all three with your Render backend URL. Deploy the `backend` folder to Render (`npm install` / `npm start`) and the `frontend` folder to Vercel. Add the `.env` values in Render's Environment settings; do not upload `.env` or commit credentials.

## Important deployment note

Uploaded product images are stored in `backend/uploads`. Render's ordinary filesystem is ephemeral. Configure a persistent disk mounted for this folder or use object storage before relying on uploaded images in production.
