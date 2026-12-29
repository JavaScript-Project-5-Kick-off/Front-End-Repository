# BoSoNa — Bus Ticket Booking ("Travel Made Simple.")

WEP C · Group 5 JavaScript team project. The project has two separate parts:

```
bosona/
├── backend/     Node.js + Express API, MySQL schema, Postman collection
│   ├── server/  server.js, db.js, seed.js, schema.sql
│   ├── postman/ BoSoNa.postman_collection.json
│   ├── package.json
│   └── .env.example
└── frontend/    HTML, CSS and JavaScript website (no build step)
    ├── index.html
    ├── css/style.css
    ├── js/app.js, js/config.js
    └── img/
```

| Part | Technology |
|---|---|
| Front end | HTML, CSS, JavaScript (DOM, fetch, async/await) |
| Back-end API | Node.js + Express |
| Database | MySQL |
| API testing | Postman |

## Run the backend (API on port 3000)

1. Install Node.js 18+ and MySQL 8.
2. `cd backend && npm install`
3. Copy `.env.example` to `.env` and set your MySQL user and password.
4. `npm run setup` — creates the `bosona` database and 14 days of SAMPLE trips.
5. `npm start` — API at http://localhost:3000 (check http://localhost:3000/api/health)

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | customer@bosona.test | customer123 |
| Bus company | company@bosona.test | company123 |
| Admin | admin@bosona.test | admin123 |

The seed creates 364 sample trips and these demo accounts. Passwords are stored as salted Scrypt hashes.

## Run the frontend

The frontend is plain static files. Serve the `frontend/` folder with any static server, for example:

- VS Code "Live Server" extension: right-click `frontend/index.html` → Open with Live Server, or
- `cd frontend && npx serve .`

The page finds the API through `frontend/js/config.js`:

```js
window.BOSONA_CONFIG = { API_BASE: 'http://localhost:3000' };
```

Change `API_BASE` when the backend is hosted on a server or subdomain. The backend allows cross-origin
requests (CORS), so the two parts can run on different ports or domains.

If the API or database is not running, the website still opens and shows routes labelled
**Sample data** (demo bookings are kept only in the browser).

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Checks the API and database (the page uses it to tell live data from sample data) |
| GET | `/api/cities` | City list |
| GET | `/api/trips?from=&to=&date=YYYY-MM-DD&passengers=` | Search buses |
| GET | `/api/trips/:id/seats` | Seat map (taken seats) |
| POST | `/api/bookings` | Book seats `{tripId, seats[], name, phone, email}` |
| GET | `/api/bookings/:code` | Ticket status by booking code |
| POST | `/api/bookings/:code/cancel` | Cancel (more than 24 h before departure) |
| POST | `/api/contact` | Contact form |

Seats are locked by a `UNIQUE (trip_id, seat_no)` key, so two people can never book the same seat.
Import the Postman collection and run "Create booking", then "Book the same seat again" (expects 409).

## Replace before launch

- `frontend/img/hero.jpg` — bus on a Cambodian road (hero background)
- `frontend/img/about.jpg` — About section photo
- `frontend/img/destinations/{phnom-penh,siem-reap,battambang,sihanoukville,kampot,kampong-cham}.jpg`
- `frontend/img/logo.svg` — a recreation of the B / road-S / pin / N mark; swap in your original BSN logo
  (also update the `<symbol id="logo">` in `index.html`)
- Tour and destination photos can replace the CSS gradient fallbacks by adding the files listed below.

## Not included yet (from the proposal)

Native mobile apps, real payment processing, schedule-change notifications, and a review system are not included. Payments in this build are simulated. For setup instructions and current features, see [frontend/README.md](frontend/README.md) and [backend/README.md](backend/README.md).
