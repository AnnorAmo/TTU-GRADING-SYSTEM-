/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Initialize SQLite Database
const db = new Database("gpa_data.db");

// Create Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS semesters (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    name TEXT NOT NULL,
    gpa REAL NOT NULL,
    totalCredits INTEGER NOT NULL,
    totalPoints REAL NOT NULL,
    date INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    semesterId TEXT NOT NULL,
    name TEXT NOT NULL,
    grade REAL NOT NULL,
    credits INTEGER NOT NULL,
    FOREIGN KEY (semesterId) REFERENCES semesters (id) ON DELETE CASCADE
  );
`);

app.use(express.json());

// API Routes

// Get history for a user
app.get("/api/history", (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) return res.status(400).json({ error: "userId required" });

  try {
    const semesters = db.prepare("SELECT * FROM semesters WHERE userId = ? ORDER BY date DESC").all(userId);
    res.json(semesters);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// Full export for a user
app.get("/api/export", (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) return res.status(400).json({ error: "userId required" });

  try {
    const semesters = db.prepare("SELECT * FROM semesters WHERE userId = ? ORDER BY date DESC").all(userId) as any[];
    const exportData = semesters.map(sem => {
      const courses = db.prepare("SELECT * FROM courses WHERE semesterId = ?").all(sem.id);
      return { ...sem, courses };
    });
    res.json(exportData);
  } catch (err) {
    res.status(500).json({ error: "Failed to export data" });
  }
});

// Save a semester
app.post("/api/history", (req, res) => {
  const { userId, id, name, gpa, totalCredits, totalPoints, courses, date } = req.body;
  
  const insertSemester = db.prepare(`
    INSERT INTO semesters (id, userId, name, gpa, totalCredits, totalPoints, date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertCourse = db.prepare(`
    INSERT INTO courses (id, semesterId, name, grade, credits)
    VALUES (?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    insertSemester.run(id, userId, name, gpa, totalCredits, totalPoints, date);
    for (const course of courses) {
      insertCourse.run(crypto.randomUUID(), id, course.name, course.grade, course.credits);
    }
  });

  try {
    transaction();
    res.json({ status: "success" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save to SQL" });
  }
});

// Delete a semester
app.delete("/api/history/:id", (req, res) => {
  const { id } = req.params;
  const userId = req.query.userId as string;

  try {
    const result = db.prepare("DELETE FROM semesters WHERE id = ? AND userId = ?").run(id, userId);
    if (result.changes === 0) return res.status(404).json({ error: "Not found or unauthorized" });
    res.json({ status: "success" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

// Vite Middleware Setup
async function setupVite() {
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
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

setupVite();
