import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import cors from "cors";

// Initialize data storage
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

const USERS_FILE = path.join(DATA_DIR, "users.json");
const ATTENDANCE_FILE = path.join(DATA_DIR, "attendance.json");

if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify([]));
if (!fs.existsSync(ATTENDANCE_FILE)) fs.writeFileSync(ATTENDANCE_FILE, JSON.stringify([]));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/users", (req, res) => {
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    res.json(users);
  });

  app.post("/api/register", (req, res) => {
    const { name, department, descriptors } = req.body;
    if (!name || !descriptors) {
      return res.status(400).json({ error: "Name and descriptors are required" });
    }

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
    const newUser = {
      id: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      department,
      descriptors, // Array of float arrays
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users));
    res.json({ success: true, user: newUser });
  });

  app.get("/api/attendance", (req, res) => {
    const logs = JSON.parse(fs.readFileSync(ATTENDANCE_FILE, "utf-8"));
    res.json(logs);
  });

  app.post("/api/attendance", (req, res) => {
    const { userId, name, status } = req.body;
    const logs = JSON.parse(fs.readFileSync(ATTENDANCE_FILE, "utf-8"));
    
    const today = new Date().toISOString().split('T')[0];
    const alreadyMarked = logs.find(log => log.userId === userId && log.date === today);

    if (alreadyMarked && status === 'Recognized') {
      return res.status(400).json({ error: "Already marked today" });
    }

    const newLog = {
      id: Date.now(),
      userId,
      name,
      status: status || 'Recognized',
      date: today,
      time: new Date().toLocaleTimeString(),
      timestamp: new Date().toISOString()
    };

    logs.push(newLog);
    fs.writeFileSync(ATTENDANCE_FILE, JSON.stringify(logs));
    res.json({ success: true, log: newLog });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
