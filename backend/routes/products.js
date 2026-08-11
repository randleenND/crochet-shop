import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

// GET /api/products - list all products, optional ?category= filter
// PUBLIC
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;

    const query = category
      ? {
        text: "SELECT * FROM products WHERE category = $1 ORDER BY created_at DESC",
        values: [category],
      }
      : {
        text: "SELECT * FROM products ORDER BY created_at DESC",
      };

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// GET /api/products/:id - single product
// PUBLIC
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// POST /api/products - create a product
// ADMIN ONLY
router.post("/", requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price_cents,
      image_url,
      yarn_color,
      category,
      stock_quantity,
    } = req.body;

    if (!name || price_cents === undefined) {
      return res.status(400).json({
        error: "name and price_cents are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO products
        (name, description, price_cents, image_url, yarn_color, category, stock_quantity)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        name,
        description ?? null,
        price_cents,
        image_url ?? null,
        yarn_color ?? null,
        category ?? null,
        stock_quantity ?? 0,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create product" });
  }
});

// PUT /api/products/:id - edit a product
// ADMIN ONLY
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price_cents,
      image_url,
      yarn_color,
      category,
      stock_quantity,
    } = req.body;

    const result = await pool.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        price_cents = COALESCE($3, price_cents),
        image_url = COALESCE($4, image_url),
        yarn_color = COALESCE($5, yarn_color),
        category = COALESCE($6, category),
        stock_quantity = COALESCE($7, stock_quantity)
       WHERE id = $8
       RETURNING *`,
      [
        name,
        description,
        price_cents,
        image_url,
        yarn_color,
        category,
        stock_quantity,
        req.params.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update product" });
  }
});

// DELETE /api/products/:id - remove a product
// ADMIN ONLY
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product deleted",
      product: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;

