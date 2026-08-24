# Bean & Barrel — E-Commerce App

A full-stack storefront: an Express REST API backed by PostgreSQL, and a React
frontend. Visitors can browse products, create an account (locally or through a
third-party provider), build a cart, check out, and review their order history.

- **Backend** — Express, PostgreSQL, Passport, `express-session` with a Postgres
  session store, bcrypt password hashing, OpenAPI docs
- **Frontend** — React 18, React Router 6, Redux Toolkit, Material UI 5

---

## Running it locally

You need Node 18+ and Docker (for PostgreSQL).

```bash
# 1. Start PostgreSQL (listens on host port 5433)
npm run db:up

# 2. Install dependencies, create the schema, seed the catalog
npm run setup

# 3. Run the API (port 5000) and the React dev server (port 3000) together
npm run dev
```

Then open <http://localhost:3000>. The API docs are at <http://localhost:5000/docs>.

The React dev server proxies `/api` and `/docs` through to Express, so the browser
only ever talks to one origin and the session cookie just works.

### Other useful commands

| Command | What it does |
| --- | --- |
| `npm run api` | Run only the API, with reload on change |
| `npm run web` | Run only the React dev server |
| `npm test` | Frontend render tests (21 tests, jsdom) |
| `npm run test:api` | End-to-end API check (49 assertions, needs the API running) |
| `npm run db:reset` | Drop every table, recreate the schema, reseed |
| `npm run db:down` | Stop the PostgreSQL container |
| `npm run build` | Build the production frontend bundle |

---

## How it fits together

```
.
├── backend/                 Express REST API
│   ├── server.js            Entry point
│   ├── config.js            Environment configuration, with sane local defaults
│   ├── db/                  Connection pool, schema.sql, setup + seed scripts
│   ├── loaders/             Composable startup steps (express, passport, swagger, static)
│   ├── middleware/          requireAuth guard, JSON error handler
│   ├── models/              SQL per table
│   ├── services/            Business rules, ownership checks, checkout transaction
│   ├── routes/              HTTP layer, thin wrappers over the services
│   ├── scripts/             smoke-test.js
│   └── swagger.yml          OpenAPI 3 description of every endpoint
└── frontend/                React storefront
    ├── src/apis/            Thin axios wrappers per resource
    ├── src/store/           Redux Toolkit slices: auth, cart, products, orders
    ├── src/components/      Header, RequireAuth, ProductCard, QuantityStepper, OAuthButtons
    └── src/pages/           One component per route
```

A request flows `route -> service -> model -> Postgres`. Routes never contain SQL
and models never contain business rules, which keeps the authorization checks in
one predictable place.

### Data model

`users` -> `carts` -> `cartItems`, and `users` -> `orders` -> `orderItems`.

Two details worth knowing:

- **Money is stored in whole cents** as integers. Formatting to dollars happens
  only at display time, so no rounding error can creep into a total.
- **Order items copy the product's name, description, image and price** at the
  moment of purchase rather than referencing the live product row. A past order
  therefore remains an accurate receipt even after a product is renamed or
  repriced.

### Authentication

Sessions, not tokens. Logging in stores a signed session ID in an `httpOnly`
cookie, and the session itself lives in the `session` table in Postgres, so
logins survive a server restart and would work across multiple instances.

Passwords are hashed with bcrypt. A wrong email and a wrong password produce the
same error message, so the API cannot be used to enumerate which accounts exist.

Third-party login is wired up for Google and Facebook but stays dormant until
credentials are supplied. `GET /api/auth/providers` reports what is configured and
the login page disables buttons the server cannot honour. To switch Google on, add
to `backend/.env`:

```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

and register `http://localhost:5000/api/auth/google/callback` as an authorised
redirect URI in the Google Cloud console. If a provider account shares an email
with an existing local account, the provider is linked to that account rather than
creating a duplicate.

### Protected resources

Two layers, because client-side checks are a convenience and never a control:

- **Server** — `requireAuth` guards the whole cart, orders and users routers.
  Beyond simply requiring a login, the services verify *ownership*: reading
  someone else's order or editing a cart line you do not own returns 403 rather
  than 404, and order history is always scoped to the requesting user.
- **Client** — `RequireAuth` wraps the private routes and redirects to `/login`,
  passing the attempted path along so the visitor lands where they meant to go
  after signing in. Adding to the cart while signed out redirects too, with an
  explanation of why.

### Checkout

Payment is **simulated**: card details are validated for shape, never stored, and
no charge is made. The order header, its line items, the cart conversion and the
creation of a fresh cart happen inside a single database transaction, so a failure
part-way through cannot leave a half-written order behind.

---

## Project tasks

| Task | Where it lives |
| --- | --- |
| Plan the project | This README, plus `backend/swagger.yml` as the API contract |
| Set up the React project | `frontend/` — CRA with React 18, MUI 5, Redux Toolkit |
| Set up React Router | `frontend/src/components/App.js` |
| Registration page | `frontend/src/pages/RegisterPage.js` (links to login) |
| Login page | `frontend/src/pages/LoginPage.js` (links to register, third-party buttons) |
| Third-party login | `backend/loaders/passport.js`, `backend/routes/auth.js`, `frontend/src/components/OAuthButtons.js` |
| Session support | `backend/loaders/express.js` — `express-session` + `connect-pg-simple` |
| Logout | `POST /api/auth/logout`; account menu in `frontend/src/components/Header.js`, present on every page |
| Products listing | `frontend/src/pages/ProductsPage.js` — name, description, image, plus search |
| Product details | `frontend/src/pages/ProductDetailsPage.js` — details and add-to-cart |
| Track cart items | `carts`/`cartItems` tables, `frontend/src/store/cartSlice.js`, header badge |
| Checkout flow | `frontend/src/pages/CheckoutPage.js`, `CartService.checkout` |
| Protected resources | `backend/middleware/requireAuth.js`, `frontend/src/components/RequireAuth.js` |
| Order history | `frontend/src/pages/OrdersPage.js` and `OrderDetailsPage.js` |
| Deploy to Render | `render.yaml` (see below) |

---

## Deploying to Render

`render.yaml` is a blueprint describing a free Postgres instance and one web
service. The service builds the React bundle and then serves it from Express, so
the whole app runs on a single origin and the session cookie is first-party.

1. Push this repository to GitHub.
2. In Render, choose **New +** > **Blueprint** and select the repository.
3. Render creates the database, injects `DATABASE_URL`, generates a
   `SESSION_SECRET`, applies the schema and seeds the catalog during the build.
4. To enable third-party login, add the OAuth credentials as environment variables
   and register `https://<your-service>.onrender.com/api/auth/<provider>/callback`
   with the provider.

In production the app trusts Render's proxy headers and marks the session cookie
`secure`, so it is only ever sent over HTTPS.

---

## API reference

Full interactive docs run at `/docs`. In summary:

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health probe |
| `POST` | `/api/auth/register` | — | Create an account and sign in |
| `POST` | `/api/auth/login` | — | Sign in |
| `POST` | `/api/auth/logout` | Yes | Sign out and destroy the session |
| `GET` | `/api/auth/logged_in` | — | Current session state (always 200) |
| `GET` | `/api/auth/providers` | — | Which third-party logins are configured |
| `GET` | `/api/auth/google`, `/api/auth/facebook` | — | Begin OAuth |
| `GET` | `/api/products` | — | List products (`search`, `limit`, `offset`) |
| `GET` | `/api/products/:id` | — | One product |
| `GET` | `/api/carts/mine` | Yes | Active cart with items and total |
| `POST` | `/api/carts/mine/items` | Yes | Add a product (re-adding increases quantity) |
| `PUT` | `/api/carts/mine/items/:id` | Yes | Change a line quantity |
| `DELETE` | `/api/carts/mine/items/:id` | Yes | Remove a line |
| `POST` | `/api/carts/mine/checkout` | Yes | Turn the cart into an order |
| `GET` | `/api/orders` | Yes | Order history |
| `GET` | `/api/orders/:id` | Yes | One order with its items |
| `GET` | `/api/users/me` | Yes | Your profile |
| `PUT` | `/api/users/:id` | Yes | Update your own profile |

---

## Ideas for extending it

- Save payment methods for repeat purchases
- Let shoppers favourite products for later
- Product categories, and sorting by price
- An admin area for managing the catalog
- Email confirmation when an order is placed
