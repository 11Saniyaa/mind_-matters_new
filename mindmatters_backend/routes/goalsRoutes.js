// routes/goalsRoutes.js
import express from "express";
import pool from "../config/database.js";

const router = express.Router();

// Get all goals for user
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const [goals] = await pool.query(
      "SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json(goals);
  } catch (error) {
    console.error("Error fetching goals:", error);
    res.status(500).json({ message: "Failed to fetch goals" });
  }
});

// Create new goal
router.post("/", async (req, res) => {
  try {
    const { title, description, category, targetValue, targetDate } = req.body;
    const userId = req.user.id;

    if (!title || !category) {
      return res.status(400).json({ message: "Title and category are required" });
    }

    const [result] = await pool.query(
      "INSERT INTO goals (user_id, title, description, category, target_value, target_date) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, title, description || null, category, targetValue || null, targetDate || null]
    );

    const [newGoal] = await pool.query(
      "SELECT * FROM goals WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json(newGoal[0]);
  } catch (error) {
    console.error("Error creating goal:", error);
    res.status(500).json({ message: "Failed to create goal" });
  }
});

// Update goal
router.put("/:id", async (req, res) => {
  try {
    const { title, description, category, targetValue, currentValue, targetDate, status } = req.body;
    const userId = req.user.id;
    const goalId = req.params.id;

    const [result] = await pool.query(
      "UPDATE goals SET title = ?, description = ?, category = ?, target_value = ?, current_value = ?, target_date = ?, status = ? WHERE id = ? AND user_id = ?",
      [title, description, category, targetValue, currentValue || 0, targetDate, status || 'active', goalId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Goal not found" });
    }

    const [updatedGoal] = await pool.query(
      "SELECT * FROM goals WHERE id = ?",
      [goalId]
    );

    res.json(updatedGoal[0]);
  } catch (error) {
    console.error("Error updating goal:", error);
    res.status(500).json({ message: "Failed to update goal" });
  }
});

// Delete goal
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const goalId = req.params.id;

    const [result] = await pool.query(
      "DELETE FROM goals WHERE id = ? AND user_id = ?",
      [goalId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Goal not found" });
    }

    res.json({ message: "Goal deleted successfully" });
  } catch (error) {
    console.error("Error deleting goal:", error);
    res.status(500).json({ message: "Failed to delete goal" });
  }
});

// Get goal statistics
router.get("/stats", async (req, res) => {
  try {
    const userId = req.user.id;

    const [stats] = await pool.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'paused' THEN 1 ELSE 0 END) as paused
      FROM goals WHERE user_id = ?`,
      [userId]
    );

    res.json(stats[0]);
  } catch (error) {
    console.error("Error fetching goal stats:", error);
    res.status(500).json({ message: "Failed to fetch goal statistics" });
  }
});

export default router;




