const db = require('./index');

// Prices are in cents.
const PRODUCTS = [
  {
    name: 'Aeropress Coffee Maker',
    description:
      'A lightweight immersion brewer that pulls a clean, full-bodied cup in under two minutes. Perfect for desks, kitchens and camp sites.',
    price: 3999,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Burr Coffee Grinder',
    description:
      'Forty grind settings from espresso-fine to French-press coarse, with conical steel burrs that keep the grounds uniform.',
    price: 8950,
    image: 'https://images.unsplash.com/photo-1522992319-0365e5f11656?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Gooseneck Kettle',
    description:
      'A thin, curved spout gives you precise control over the pour rate, which is the whole game with pour-over coffee.',
    price: 6500,
    image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Ceramic Pour-Over Dripper',
    description:
      'Glazed stoneware holds heat far better than plastic, so the brew temperature stays stable from first bloom to last drip.',
    price: 2800,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Double-Wall Glass Mugs (Set of 2)',
    description:
      'Borosilicate glass with an insulating air gap: drinks stay hot, the outside stays comfortable to hold.',
    price: 3200,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Single Origin Beans — Ethiopia Yirgacheffe',
    description:
      'Washed and lightly roasted, with jasmine and stone fruit notes. Twelve ounces, roasted to order.',
    price: 1875,
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Espresso Tamper',
    description:
      'A 58mm stainless base with a walnut handle, weighted so an even tamp takes no real effort.',
    price: 4200,
    image: 'https://images.unsplash.com/photo-1521302200778-33500795e128?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Digital Brew Scale',
    description:
      'Reads to a tenth of a gram and has a built-in timer, so you can dial in a ratio and actually repeat it.',
    price: 5400,
    image: 'https://images.unsplash.com/photo-1516224498413-84ecf3a1e7fd?auto=format&fit=crop&w=800&q=80'
  }
];

(async () => {
  try {
    const { rows } = await db.query('SELECT COUNT(*)::int AS count FROM products');

    if (rows[0].count > 0) {
      console.log(`Products table already has ${rows[0].count} rows; skipping seed.`);
      return;
    }

    for (const product of PRODUCTS) {
      await db.query(
        `INSERT INTO products (name, description, price, image)
         VALUES ($1, $2, $3, $4)`,
        [product.name, product.description, product.price, product.image]
      );
    }

    console.log(`Seeded ${PRODUCTS.length} products.`);
  } catch (err) {
    console.error('Failed to seed products:', err.message);
    process.exitCode = 1;
  } finally {
    await db.pool.end();
  }
})();
