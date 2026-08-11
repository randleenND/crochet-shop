-- Run this once against your PostgreSQL database to create the tables.

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,
  image_url TEXT,
  yarn_color TEXT,
  category TEXT,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Add duplicate protection on product name (safe to re-run)
ALTER TABLE products
  ADD CONSTRAINT IF NOT EXISTS unique_product_name UNIQUE (name);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_email TEXT,
  customer_name TEXT NOT NULL DEFAULT '',
  customer_phone TEXT NOT NULL DEFAULT '',
  customer_address TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'not_started', -- not_started, in_progress, done
  total_cents INTEGER NOT NULL,
  stripe_payment_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price_cents INTEGER NOT NULL -- price at time of purchase
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

-- A couple of sample products to get started
INSERT INTO products (name, description, price_cents, yarn_color, category, stock_quantity)
VALUES
  ('Chunky Knit Beanie', 'Warm handmade beanie in soft chunky yarn.', 2800, 'Oatmeal', 'Hats', 12),
  ('Amigurumi Fox', 'Small crocheted fox plushie, great gift.', 1800, 'Rust Orange', 'Plushies', 20),
  ('Granny Square Blanket', 'Cozy throw blanket, classic granny square pattern.', 8500, 'Multicolor', 'Blankets', 5)
ON CONFLICT (name) DO NOTHING;

-- Populate categories from whatever's already on products, deduplicated and title-cased
INSERT INTO categories (name)
SELECT DISTINCT INITCAP(TRIM(category))
FROM products
WHERE category IS NOT NULL AND TRIM(category) != ''
ON CONFLICT (name) DO NOTHING;