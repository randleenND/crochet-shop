import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

// GET /api/orders - list all orders with their line items
// ADMIN ONLY
router.get("/", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT o.*,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'product_name', p.name,
              'quantity', oi.quantity,
              'price_cents', oi.price_cents
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'
        ) AS items
      FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      LEFT JOIN products p ON p.id = oi.product_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to fetch orders",
    });
  }
});

// PATCH /api/orders/:id/status - update order status
// ADMIN ONLY
router.patch("/:id/status", requireAdmin, async (req, res) => {
  const { status } = req.body;
  const allowed = ["not_started", "in_progress", "done"];

  if (!allowed.includes(status)) {
    return res.status(400).json({
      error: "Invalid status",
    });
  }

  try {
    const result = await pool.query(
      "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to update order status",
    });
  }
});

// POST /api/orders - create a COD order with its line items
// PUBLIC - customers need this for checkout
router.post("/", async (req, res) => {
  const {
    customer_name,
    customer_phone,
    customer_address,
    items,
  } = req.body;

  if (
    !customer_name?.trim() ||
    !customer_phone?.trim() ||
    !customer_address?.trim()
  ) {
    return res.status(400).json({
      error: "Name, phone, and address are required",
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      error: "Cart is empty",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const totalCents = items.reduce(
      (sum, item) => sum + item.price_cents * item.quantity,
      0
    );

    const orderResult = await client.query(
      `INSERT INTO orders
        (customer_name, customer_phone, customer_address, status, total_cents)
       VALUES ($1, $2, $3, 'pending', $4)
       RETURNING *`,
      [
        customer_name,
        customer_phone,
        customer_address,
        totalCents,
      ]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id, quantity, price_cents)
         VALUES ($1, $2, $3, $4)`,
        [
          order.id,
          item.product_id,
          item.quantity,
          item.price_cents,
        ]
      );
    }

    await client.query("COMMIT");

    res.status(201).json(order);
  } catch (err) {
    await client.query("ROLLBACK");

    console.error(err);

    res.status(500).json({
      error: "Failed to create order",
    });
  } finally {
    client.release();
  }
});

export default router;
