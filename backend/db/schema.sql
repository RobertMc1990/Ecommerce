-- Column and table identifiers are deliberately quoted so the camelCase names
-- survive; unquoted identifiers get folded to lowercase by Postgres and would no
-- longer match the "userId" / "cartItems" style references used in the models.

CREATE TABLE IF NOT EXISTS users (
  id          INT           PRIMARY KEY GENERATED ALWAYS AS IDENTITY NOT NULL,
  email       VARCHAR(255)  UNIQUE,
  password    TEXT,
  "firstName" VARCHAR(100),
  "lastName"  VARCHAR(100),
  google      JSONB,
  facebook    JSONB,
  created     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  modified    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id          INT           PRIMARY KEY GENERATED ALWAYS AS IDENTITY NOT NULL,
  name        VARCHAR(150)  NOT NULL,
  description TEXT          NOT NULL,
  -- Money is stored in cents to keep arithmetic exact.
  price       INTEGER       NOT NULL,
  image       TEXT,
  created     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  modified    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS carts (
  id          INT           PRIMARY KEY GENERATED ALWAYS AS IDENTITY NOT NULL,
  "userId"    INT           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "isActive"  BOOLEAN       NOT NULL DEFAULT TRUE,
  converted   TIMESTAMPTZ,
  created     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  modified    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "cartItems" (
  id          INT           PRIMARY KEY GENERATED ALWAYS AS IDENTITY NOT NULL,
  "cartId"    INT           NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  "productId" INT           NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  qty         INT           NOT NULL DEFAULT 1 CHECK (qty > 0),
  created     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  modified    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE ("cartId", "productId")
);

CREATE TABLE IF NOT EXISTS orders (
  id          INT           PRIMARY KEY GENERATED ALWAYS AS IDENTITY NOT NULL,
  "userId"    INT           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total       INTEGER       NOT NULL,
  status      VARCHAR(50)   NOT NULL DEFAULT 'PENDING',
  created     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  modified    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Order items copy the product name/description/price at purchase time so past
-- orders keep showing what was actually bought even if the product later changes.
CREATE TABLE IF NOT EXISTS "orderItems" (
  id          INT           PRIMARY KEY GENERATED ALWAYS AS IDENTITY NOT NULL,
  "orderId"   INT           NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  "productId" INT           NOT NULL REFERENCES products(id) ON DELETE SET NULL,
  name        VARCHAR(150)  NOT NULL,
  description TEXT          NOT NULL,
  image       TEXT,
  price       INTEGER       NOT NULL,
  qty         INT           NOT NULL DEFAULT 1,
  created     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  modified    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS carts_user_idx ON carts ("userId");
CREATE INDEX IF NOT EXISTS cart_items_cart_idx ON "cartItems" ("cartId");
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders ("userId");
CREATE INDEX IF NOT EXISTS order_items_order_idx ON "orderItems" ("orderId");
