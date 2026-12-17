const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const jwt = require("jsonwebtoken");
const { pool } = require("./config/db");
const { requireAdmin } = require("./middleware/auth");
const complaintRoutes = require("./routes/complaints");
const adminRoutes = require("./routes/admin");

const app = express();
const port = Number(process.env.PORT) || 5000;
const sessionSecret = process.env.SESSION_SECRET;
const cookieName = "racb_admin";
const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 8 * 60 * 60 * 1000
};

function getCookie(req, name) {
    const value = req.headers.cookie
        ?.split(";")
        .map(part => part.trim())
        .find(part => part.startsWith(`${name}=`))
        ?.slice(name.length + 1);
    return value ? decodeURIComponent(value) : null;
}

if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random value of at least 32 characters.");
}

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

app.get(["/admin", "/admin.html"], (req, res) => {
    try {
        const claims = jwt.verify(getCookie(req, cookieName), sessionSecret, { algorithms: ["HS256"] });
        if (claims.role === "admin") {
            return res.sendFile(path.join(__dirname, "public", "admin.html"));
        }
    } catch {}
    return res.sendFile(path.join(__dirname, "public", "admin-login.html"));
});

app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ok", database: "connected" });
    } catch (error) {
        console.error("Health check database error:", error.message);
        res.status(503).json({ status: "error", database: "unavailable" });
    }
});

app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/admin/session", requireAdmin, (req, res) => {
    res.json({ authenticated: true });
});

app.use((req, res) => {
    res.status(404).json({ message: "The requested resource was not found." });
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && "body" in error) {
        return res.status(400).json({ message: "Request body must contain valid JSON." });
    }
    console.error("Unhandled server error:", error.message);
    return res.status(500).json({ message: "An unexpected server error occurred." });
});

const server = app.listen(port, () => {
    console.log(`Rural Area Complaint Box is running at http://localhost:${port}`);
});

async function shutdown() {
    server.close(async () => {
        await pool.end();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);