# Crochet Shop

A starter full-stack project: React (frontend) + Node/Express (backend) + PostgreSQL (database).

## Folder structure

```
crochet-shop/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── routes/
│   │   ├── products.js    # GET /api/products, /api/products/:id
│   │   └── orders.js      # POST /api/orders/checkout (Stripe)
│   ├── db/
│   │   ├── pool.js        # PostgreSQL connection
│   │   └── schema.sql     # Table definitions + sample data
│   ├── package.json
│   └── .env.example       # Copy to .env and fill in your values
│
└── frontend/
    ├── src/
    │   ├── main.jsx        # React entry point
    │   ├── App.jsx         # Routes
    │   ├── index.css       # Global styles
    │   ├── components/
    │   │   ├── ProductCard.jsx
    │   │   └── ProductList.jsx
    │   └── pages/
    │       ├── Home.jsx        # Product grid
    │       ├── ProductPage.jsx # Single product detail
    │       └── Cart.jsx        # Cart placeholder
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Getting started

### 1. Database
Create a PostgreSQL database, then run the schema:
```bash
psql -d crochet_shop -f backend/db/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env   # fill in DATABASE_URL and STRIPE_SECRET_KEY
npm install
npm run dev             # runs on http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev              # runs on http://localhost:5173
```

## What's already wired up
- Product listing pulled live from PostgreSQL via the Express API
- Single product detail page
- Server-side Stripe Checkout session creation (prices are looked up from the DB, never trusted from the client)
- Order + order_items tables so you can track what was purchased

## What you'll still want to add
- Actual cart state (Context API or a small library like Zustand)
- Product images (hook up to S3/Cloudinary or just serve static files for now)
- An admin view for adding/editing products (or manage that directly in the DB for now)
- Order confirmation emails
- Basic input validation/auth if you add an admin panel later
