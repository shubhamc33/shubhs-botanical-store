
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get all products
router.get("/", async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT
                p.product_id,
                p.category_id,
                p.product_name,
                p.description,
                p.price,
                p.stock,
                p.image_url,
                c.category_name
            FROM products p
            LEFT JOIN categories c
            ON p.category_id = c.category_id
            ORDER BY p.product_id DESC
        `);

        res.json(products);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to fetch products" });
    }
});

// Get product by ID
router.get("/:id", async (req, res) => {
    try {
        const [products] = await db.execute(
            "SELECT * FROM products WHERE product_id = ?",
            [req.params.id]
        );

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
