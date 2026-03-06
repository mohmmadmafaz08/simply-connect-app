import "dotenv/config";
import express from "express";
import { connectDB } from "./db.js";
import usersRouter from "./routes/users.js";
import projectsRouter from "./routes/projects.js";
import eventsRouter from "./routes/events.js";
import tasksRouter from "./routes/tasks.js";
import connectionsRouter from "./routes/connections.js";
import feedbackRouter from "./routes/feedback.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/users", usersRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/events", eventsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/connections", connectionsRouter);
app.use("/api/feedback", feedbackRouter);

// Start server with optional DB connection
async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[Server] Running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[Server] Failed to start:", err);
    // Don't exit the process, try to start without database
    app.listen(PORT, () => {
      console.log(`[Server] Running at http://localhost:${PORT} (without database)`);
    });
  }
}

start();
