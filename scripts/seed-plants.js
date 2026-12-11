require('dotenv').config();
const db = require('../config/db');

const categories = [
  'Indoor Plants',
  'Succulents',
  'Statement Plants',
  'Air Purifying',
  'Flowering Plants'
];

const plants = [
  [
    'Monstera Deliciosa',
    'Iconic Swiss Cheese Plant (Monstera deliciosa) prized for its glossy, naturally split tropical leaves. Loves bright, filtered light.',
    1899,
    24,
    'images/plants/monstera-deliciosa.jpg',
    0
  ],
  [
    'Fiddle Leaf Fig',
    'Architectural indoor tree (Ficus lyrata) with sculptural violin-shaped leaves that anchor sunlit living rooms.',
    3299,
    12,
    'images/plants/fiddle-leaf-fig.jpg',
    2
  ],
  [
    'Snake Plant',
    'Upright sword-like blades (Dracaena trifasciata) edged in warm gold. Exceptionally resilient and naturally oxygen-releasing.',
    899,
    35,
    'images/plants/snake-plant.jpg',
    3
  ],
  [
    'Echeveria Elegans',
    'Known as the Mexican Snowball (Echeveria elegans), forming tight powder-blue succulent rosettes kissed with blush tips.',
    499,
    30,
    'images/plants/echeveria-elegans.jpg',
    1
  ],
  [
    'Peace Lily',
    'Lush emerald foliage (Spathiphyllum wallisii) crowned with serene ivory-white blooms. Thrives in soft indoor shade.',
    1299,
    18,
    'images/plants/peace-lily.jpg',
    4
  ],
  [
    'ZZ Plant',
    'Waxy, jewel-like emerald leaflets (Zamioculcas zamiifolia) on graceful arching stems. Forgives low light and missed waterings.',
    1199,
    28,
    'images/plants/zz-plant.jpg',
    3
  ],
  [
    'Jade Plant',
    'Long-lived miniature succulent tree (Crassula ovata) with woody stems and plump, glossy jade leaves.',
    799,
    26,
    'images/plants/jade-plant.jpg',
    1
  ],
  [
    'String of Pearls',
    'Cascading emerald tendrils (Curio rowleyanus) strung with delicate bead-like succulent leaves for sunlit shelves.',
    899,
    19,
    'images/plants/string-of-pearls.jpg',
    1
  ],
  [
    'Golden Pothos',
    'Trailing heart-shaped leaves (Epipremnum aureum) marbled in warm sunlight gold and forest green. Fast-growing and forgiving.',
    649,
    40,
    'images/plants/golden-pothos.jpg',
    0
  ],
  [
    'Aloe Vera',
    'Sculptural desert succulent (Aloe barbadensis miller) with thick, cooling gel-rich leaves for sunny windowsills.',
    549,
    32,
    'images/plants/aloe-vera.jpg',
    1
  ],
  [
    'Calathea Orbifolia',
    'Broad, velvety round leaves (Goeppertia orbifolia) painted with silver-green stripes that gently fold upward at dusk.',
    1599,
    16,
    'images/plants/calathea-orbifolia.jpg',
    0
  ],
  [
    'Variegated Rubber Plant',
    "Thick, glossy variegated leaves (Ficus elastica 'Tineke') brushed in creamy ivory, sage, and deep emerald for crisp botanical contrast.",
    1799,
    15,
    'images/plants/variegated-rubber-plant.jpg',
    2
  ]
];

(async () => {
  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    let [cats] = await conn.query('SELECT category_id FROM categories ORDER BY category_id LIMIT 5');
    for (let i = cats.length; i < categories.length; i++) {
      const [r] = await conn.execute('INSERT INTO categories (category_name) VALUES (?)', [categories[i]]);
      cats.push({ category_id: r.insertId });
    }
    for (let i = 0; i < categories.length; i++) {
      await conn.execute('UPDATE categories SET category_name=? WHERE category_id=?', [categories[i], cats[i].category_id]);
    }

    let [existing] = await conn.query('SELECT product_id FROM products ORDER BY product_id LIMIT 12');
    for (let i = 0; i < plants.length; i++) {
      const p = plants[i];
      const categoryId = cats[p[5]].category_id;
      if (existing[i]) {
        await conn.execute(
          'UPDATE products SET category_id=?, product_name=?, description=?, price=?, stock=?, image_url=? WHERE product_id=?',
          [categoryId, p[0], p[1], p[2], p[3], p[4], existing[i].product_id]
        );
      } else {
        await conn.execute(
          'INSERT INTO products (category_id, product_name, description, price, stock, image_url) VALUES (?,?,?,?,?,?)',
          [categoryId, p[0], p[1], p[2], p[3], p[4]]
        );
      }
    }

    await conn.commit();
    console.log("Shubh's plant catalogue seeded successfully (12 living plants across 5 plant categories).");
  } catch (e) {
    if (conn) await conn.rollback();
    console.error('Plant catalogue seed failed:', e.sqlMessage || e.message);
    process.exitCode = 1;
  } finally {
    if (conn) conn.release();
    await db.end();
  }
})();
