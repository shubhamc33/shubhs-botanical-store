const express = require("express");
const router = express.Router();
const db = require("../config/db");

const PRODUCT_SELECT = `
  SELECT
    p.product_id,
    p.category_id,
    p.product_name,
    p.botanical_name,
    p.description,
    p.price,
    p.stock,
    p.image_url,
    p.sunlight,
    p.watering,
    p.soil,
    p.humidity,
    p.difficulty,
    p.common_mistakes,
    p.seasonal_tips,
    p.gift_collections,
    p.space_categories,
    c.category_name
  FROM products p
  LEFT JOIN categories c ON p.category_id = c.category_id
`;

router.get("/", async (req, res) => {
  try {
    const [products] = await db.query(`${PRODUCT_SELECT} ORDER BY p.product_id ASC`);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to fetch products" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [products] = await db.execute(`${PRODUCT_SELECT} WHERE p.product_id = ?`, [req.params.id]);
    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(products[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to fetch product" });
  }
});

module.exports = router;
