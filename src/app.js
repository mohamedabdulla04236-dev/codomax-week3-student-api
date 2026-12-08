import cors from "cors";
import express from "express";
import studentRoutes from "./routes/studentRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    service: "Student Management REST API",
    endpoints: [
      "GET /api/health",
      "GET /api/students",
      "GET /api/students/:id",
      "POST /api/students",
      "PUT /api/students/:id",
      "DELETE /api/students/:id",
    ],
  });
});

app.use("/api", studentRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled API error:", err.message);
  res.status(500).json({ error: "Internal server error." });
});

export default app;
