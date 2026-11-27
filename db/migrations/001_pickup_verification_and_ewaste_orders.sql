-- Brings an existing ReLoop database up to date with db/schema.sql.
-- Safe to run more than once.
ALTER TABLE pickups
  ADD COLUMN IF NOT EXISTS tpc_reading NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS verified_grade VARCHAR(10),
  ADD COLUMN IF NOT EXISTS verified_quantity VARCHAR(50),
  ADD COLUMN IF NOT EXISTS driver_note TEXT;

ALTER TABLE ewaste_listings
  ADD COLUMN IF NOT EXISTS buyer_id INTEGER REFERENCES users(id);

CREATE TABLE IF NOT EXISTS ewaste_orders (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES ewaste_listings(id),
  buyer_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
