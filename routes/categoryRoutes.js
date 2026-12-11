
const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const [categories] = await db.query(
            "SELECT * FROM categories"
        );

        res.json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Unable to fetch categories" });
    }
});

module.exports = router;
