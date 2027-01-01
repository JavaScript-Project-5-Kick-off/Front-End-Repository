# BoSoNa Frontend

The BoSoNa frontend is a static HTML, CSS, and JavaScript website. It has no build step or frontend package dependencies.

## Run locally

1. To use live data and login, start the backend and database by following [the backend README](../backend/README.md). This step is optional for frontend-only sample mode.
2. Serve this folder using VS Code Live Server, or use a terminal:

   ```powershell
   npx.cmd --yes serve . -l 5500
   ```

3. Open `http://localhost:5500`.

By default, `js/config.js` has an empty API URL, so the frontend does not contact a backend. It shows sample data and login/registration are unavailable. To connect a running backend, set its URL in `js/config.js`:

```js
window.BOSONA_CONFIG = { API_BASE: 'http://localhost:3000' };
```

## Features

- Search trips by origin, destination, date, and passenger count.
- Browse routes and schedules on the dedicated routes page, view seat availability, and select seats.
- Book seats, see the visual e-ticket and booking code, and look up a ticket.
- Register and log in as a customer; the customer dashboard summarizes upcoming and completed trips, filters searchable booking history by status, shows ticket details, and supports eligible cancellations.
- Company dashboard with fleet and schedule management, plus searchable booking history filtered by upcoming, past, and cancelled trips.
- Responsive admin workspace with a searchable sidebar, sales overview, monthly income-versus-expenses chart, income and expense tracking, and separate dashboards for users, companies, buses, routes and schedules, and bookings.
- Customers, company users, and admins can click their avatar to open photo-edit options, then upload or remove a JPG, PNG, or WebP profile photo (up to 8 MB). Uploaded photos are center-cropped, resized, and stored only in that browser.
- Responsive layouts for desktop and mobile screens.

Payments are simulated. The visual e-ticket appears in the browser; customers do not need to download it.

## Pages

- `index.html` - homepage, trip search, destinations, and feature information.
- `routes.html` - route filters, schedules, prices, and availability.
- `booking.html` - seat selection, passenger details, and booking confirmation.
- `account.html` - login, registration, and the signed-in customer dashboard.
- `company.html` - bus company dashboard.
- `admin.html` - administrator overview and sales report.
- `admin-users.html`, `admin-companies.html`, `admin-buses.html`, `admin-routes.html`, `admin-bookings.html`, `admin-finance.html` - separate administrator feature dashboards.
- `about.html` - information about BoSoNa.
- `contact.html` - contact details and message form.

## Sample mode

If the API URL is empty, or the backend/database is unavailable, the website displays clearly labelled sample trips and keeps demo bookings in the current browser's local storage. Sample data is not shared with the backend or other browsers. Login and registration require a configured, reachable backend and are unavailable in sample mode. The **Live availability** label indicates that the API and database connection are available.

## Demo accounts

These accounts are created by the backend seed command:

| Role | Email | Password |
|---|---|---|
| Customer | `customer@bosona.test` | `customer123` |
| Bus company | `company@bosona.test` | `company123` |
| Admin | `admin@bosona.test` | `admin123` |

These are development credentials only. Do not use them in a public deployment.

## Main files

- `css/style.css` - shared responsive styles used by every page.
- `js/layout.js` - shared site navigation, footer, and account links.
- `js/shared.js` - shared API access, formatting, and sample trip helpers.
- `js/home.js`, `js/routes.js`, `js/booking.js`, `js/tickets.js`, `js/account.js`, `js/company.js`, `js/admin.js`, `js/admin-shared.js`, `js/admin-users.js`, `js/admin-companies.js`, `js/admin-buses.js`, `js/admin-routes.js`, `js/admin-bookings.js`, `js/admin-finance.js`, `js/about.js`, `js/contact.js` - page-specific behavior.
- `js/config.js` - backend API base URL.
- `img/` - logo, destination photos, and illustrations.
