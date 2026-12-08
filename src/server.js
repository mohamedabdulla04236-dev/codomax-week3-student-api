import dotenv from "dotenv";
import app from "./app.js";
import { initDatabase } from "./config/db.js";

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

async function start() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`Student Management API listening on http://127.0.0.1:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
