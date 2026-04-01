// routes/analyticsRoutes.js
import express from "express";
import pool from "../config/database.js";

const router = express.Router();

// Get mood analytics for the logged-in user
router.get("/mood", async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all journal entries for the user
    const [entries] = await pool.query(
      "SELECT mood, mood_score, created_at FROM journal_entries WHERE user_id = ? ORDER BY created_at ASC",
      [userId]
    );

    if (entries.length === 0) {
      return res.json({
        totalEntries: 0,
        moodTrends: [],
        moodDistribution: {},
        weeklyPattern: {},
        monthlyPattern: {},
        averageMoodScore: 0,
        insights: ["Start journaling to see your mood analytics!"]
      });
    }

    // Calculate mood trends (last 30 days or all time)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const moodTrends = entries
      .filter(entry => new Date(entry.created_at) >= thirtyDaysAgo)
      .map(entry => ({
        date: new Date(entry.created_at).toISOString().split('T')[0],
        mood: entry.mood,
        score: entry.mood_score || 5,
        timestamp: entry.created_at
      }));

    // Calculate mood distribution
    const moodDistribution = {};
    entries.forEach(entry => {
      moodDistribution[entry.mood] = (moodDistribution[entry.mood] || 0) + 1;
    });

    // Calculate weekly pattern (day of week)
    const weeklyPattern = {
      Sunday: 0,
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
      Saturday: 0
    };

    entries.forEach(entry => {
      const day = new Date(entry.created_at).toLocaleDateString('en-US', { weekday: 'long' });
      weeklyPattern[day] = (weeklyPattern[day] || 0) + 1;
    });

    // Calculate monthly pattern
    const monthlyPattern = {};
    entries.forEach(entry => {
      const month = new Date(entry.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      monthlyPattern[month] = (monthlyPattern[month] || 0) + 1;
    });

    // Calculate average mood score
    const scoresWithValues = entries.filter(e => e.mood_score !== null && e.mood_score !== undefined);
    const averageMoodScore = scoresWithValues.length > 0
      ? scoresWithValues.reduce((sum, e) => sum + e.mood_score, 0) / scoresWithValues.length
      : 0;

    // Generate insights
    const insights = generateInsights(entries, moodDistribution, averageMoodScore);

    res.json({
      totalEntries: entries.length,
      moodTrends,
      moodDistribution,
      weeklyPattern,
      monthlyPattern,
      averageMoodScore: Math.round(averageMoodScore * 10) / 10,
      insights
    });
  } catch (error) {
    console.error("Error fetching mood analytics:", error);
    res.status(500).json({ message: "Failed to fetch mood analytics" });
  }
});

// Helper function to generate insights
function generateInsights(entries, moodDistribution, averageMoodScore) {
  const insights = [];

  if (entries.length === 0) {
    return ["Start journaling to see your mood analytics!"];
  }

  // Most common mood
  const mostCommonMood = Object.entries(moodDistribution).reduce((a, b) => 
    moodDistribution[a[0]] > moodDistribution[b[0]] ? a : b
  )[0];
  insights.push(`Your most common mood is "${mostCommonMood}"`);

  // Average mood score insight
  if (averageMoodScore >= 7) {
    insights.push("Your average mood score is quite positive! Keep up the great work!");
  } else if (averageMoodScore >= 5) {
    insights.push("Your mood is generally balanced. Consider activities that boost your mood.");
  } else {
    insights.push("Your mood could use some improvement. Try journaling about positive experiences.");
  }

  // Trend insight
  if (entries.length >= 7) {
    const recentEntries = entries.slice(-7);
    const olderEntries = entries.slice(0, Math.min(7, entries.length - 7));
    
    const recentAvg = recentEntries.reduce((sum, e) => sum + (e.mood_score || 5), 0) / recentEntries.length;
    const olderAvg = olderEntries.reduce((sum, e) => sum + (e.mood_score || 5), 0) / olderEntries.length;
    
    if (recentAvg > olderAvg + 0.5) {
      insights.push("Your mood has been improving recently! 🎉");
    } else if (recentAvg < olderAvg - 0.5) {
      insights.push("Your mood has been declining. Consider reaching out for support.");
    }
  }

  // Consistency insight
  if (entries.length >= 14) {
    insights.push(`You've been journaling consistently with ${entries.length} entries! Great job!`);
  }

  return insights;
}

export default router;




