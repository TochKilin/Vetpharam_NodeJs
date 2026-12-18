# VetPharma Frontend

A standalone React + Vite frontend for the VetPharma REST API.

## Run

1. Start the API from `backend/` (`npm run dev`, default `http://localhost:3000`).
2. In this directory run `npm install` then `npm run dev`.
3. Open `http://localhost:5173` and sign in with an API account.

## Screens and workflows

- Overview shows stock, sales, purchase activity, low-stock alerts, and expiring batches.
- Inventory includes stock summary, low stock, expiring stock, batches, movement history, and batch adjustments.
- Products and variants support create, edit, deactivate, and price history.
- Sales support creating a sale, viewing line items, and voiding a sale.
- Purchases support creating an order, receiving batches, cancelling a pending order, and viewing order items.
- Categories, brands, suppliers, and permissions support create, edit, and deactivate.
- Team & access supports creating users, assigning roles, and deactivating users. Roles support permission assignment.

These screens call the existing `/api/v1` routes. The signed-in account needs the matching API permissions. The backend's public registration route creates an account without assigning a role; grant the first account the `admin` role as described in `backend/seed.sql` before using protected screens.

Set `VITE_API_URL` in a `.env` file if your API is hosted elsewhere. The default is `http://localhost:3000/api/v1`.

The app uses `/auth/login`, `/auth/me`, stock summary/low/expiring endpoints, and the API's products, sales, purchase orders, categories, brands, suppliers, and users routes. JWT is stored in browser local storage and sent as a Bearer token. API permissions remain enforced by the server.

## Notes

- Products use the API's product schema (`code`, `name`, `category_id`, `description`, `requires_cold_storage`). Variant management is separate in the API and sale/order forms accept variant IDs.
- Purchase order creation is included. Receiving is supported by the API but requires per-item batch details; use `/api/v1/purchase-orders/:id/receive` with batch info for now.
- Stock adjustments, role/permission management, and detailed record editing are not currently exposed in the UI.

## Code layout

- `src/main.jsx` starts the React app.
- `src/App.jsx` owns login state, navigation, and the shared workspace shell.
- `src/pages/` contains the login, dashboard, and API-backed records pages.
- `src/components/` contains reusable feedback and data-entry components.
- `src/config/navigation.js` maps sidebar items to API routes.
- `src/api.js` keeps fetch, authentication headers, and display helpers together.
- `src/style.css` contains the shared visual system and responsive layout.

When adding a new page, put its page component in `src/pages/`, add the API path and sidebar item in `src/config/navigation.js`, then render it from `App.jsx`.

