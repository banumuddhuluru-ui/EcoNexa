# EcoNexa: Smart Waste Management System

Citizens report garbage and track it. Admins update the status until it is collected.

## Features
- Register, login, logout (JWT, bcrypt)
- User: create, view, edit and delete own reports (edit/delete only while Reported)
- Admin: view all, filter, update status, delete, status counts, CSV download
- Extras: Clean Credits, "Is it clean now?" check, Repeat Spot Radar, heroes and area scores

## Technologies
MongoDB, Express, React, Node.js, Mongoose, React Router, Fetch API

## Run locally (Node.js 20 or newer, MongoDB running)
Terminal 1:

    cd server
    npm install
    cp .env.example .env      (then edit .env)
    npm run seed
    npm run dev

Terminal 2:

    cd client
    npm install
    cp .env.example .env
    npm run dev

Open http://localhost:5173

## Environment variables
Server: MONGO_URI, JWT_SECRET, CLIENT_URL, ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_PASSWORD, PORT
Client: VITE_API_URL

## API
| Method | Endpoint | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Anyone |
| GET | /api/auth/me | Logged in |
| POST | /api/reports | User |
| GET | /api/reports | User (own), Admin (all) |
| PUT | /api/reports/:id | User |
| PATCH | /api/reports/:id/verify | User |
| PATCH | /api/reports/:id/status | Admin |
| GET | /api/reports/repeats | Admin |
| DELETE | /api/reports/:id | Owner or Admin |
| GET | /api/public | Anyone |

## Test logins
- Admin: ADMIN_EMAIL and ADMIN_PASSWORD from your .env
- User: user@econexa.test and DEMO_PASSWORD

## Deploy
1. Create a MongoDB Atlas cluster and copy its connection string into MONGO_URI.
2. Server (Render): root folder `server`, build `npm install`, start `npm start`, add the server variables. Run the seed once from your computer using the Atlas MONGO_URI.
3. Client (Vercel): root folder `client`, set VITE_API_URL to `https://YOUR-SERVER/api`.
4. Set CLIENT_URL on the server to your Vercel address, with no slash at the end.

## AI prompts used
Add at least three prompts you used, with one line on what you checked or changed.

## New report alert
The admin dashboard shows how many reports are still marked Reported and checks again every 30 seconds while it is open.
