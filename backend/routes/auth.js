import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = Router();

router.post("/login", async (req, res) => {
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({ error: "Password is required" });
    }

    const match = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
    if (!match) {
        return res.status(401).json({ error: "Incorrect password" });
    }

    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, {
        expiresIn: "12h",
    });

    res.json({ token });
});

export default router;