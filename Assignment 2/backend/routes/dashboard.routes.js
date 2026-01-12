import { Router } from "express";
import pool from "../db.js";

const router = Router();

/* ================= CREATE DASHBOARD ================= */
router.post("/pages", async (req, res) => {
    const { id, page_name, widgets } = req.body;

    await pool.query(
        `
        INSERT INTO dashboard_pages (id, page_name, widgets)
        VALUES ($1, $2, $3)
        ON CONFLICT (id)
        DO UPDATE SET widgets = $3, updated_at = NOW()
    `,
        [id, page_name, widgets]
    );

    res.json({ success: true, message: "Progress Saved" });
});

router.get("/pages", async (req, res) => {
    const result = await pool.query(
        "SELECT * FROM dashboard_pages ORDER BY updated_at DESC"
    );
    res.json(result.rows);
});

export default router;