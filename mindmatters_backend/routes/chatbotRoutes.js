// routes/chatbotRoutes.js
import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import pool from "../config/database.js";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Initialize Google Generative AI
const genAI = process.env.GOOGLE_AI_API_KEY
  ? new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY)
  : null;

// Crisis keywords for detection
const crisisKeywords = [
  "suicide", "kill myself", "end my life", "want to die", "not worth living",
  "harm myself", "self harm", "cutting", "overdose", "no way out"
];

// Check for crisis in message
function detectCrisis(message) {
  const lowerMessage = message.toLowerCase();
  return crisisKeywords.some(keyword => lowerMessage.includes(keyword));
}

// Get user's recent mood context
async function getUserMoodContext(userId) {
  try {
    const [entries] = await pool.query(
      "SELECT mood, mood_score, content FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 5",
      [userId]
    );

    if (entries.length === 0) {
      return "The user hasn't journaled yet, so I don't have mood context.";
    }

    const recentMoods = entries.map(e => e.mood).join(", ");
    const avgScore = entries.reduce((sum, e) => sum + (e.mood_score || 5), 0) / entries.length;
    
    return `Recent mood context: User's recent moods include ${recentMoods}. Average mood score: ${avgScore.toFixed(1)}/10.`;
  } catch (error) {
    console.error("Error fetching mood context:", error);
    return "";
  }
}

// Get conversation history
async function getConversationHistory(userId, limit = 10) {
  try {
    const [messages] = await pool.query(
      "SELECT message, response FROM chat_messages WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?",
      [userId, limit]
    );
    return messages.reverse(); // Return in chronological order
  } catch (error) {
    console.error("Error fetching conversation history:", error);
    return [];
  }
}

// Send message to chatbot
router.post("/message", async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    // Crisis detection
    const isCrisis = detectCrisis(message);
    if (isCrisis) {
      // Save crisis message
      const crisisResponse = `I'm really concerned about what you've shared. Your life has value, and there are people who want to help you right now.

**Immediate Help:**
- **Crisis Text Line**: Text HOME to 741741
- **National Suicide Prevention Lifeline**: 988 (available 24/7)
- **Crisis Chat**: https://988lifeline.org/chat/

Please reach out to a mental health professional, a trusted friend or family member, or call emergency services (911) if you're in immediate danger.

I'm here to listen, but professional help is important for your safety. Would you like to talk about what's going on?`;

      await pool.query(
        "INSERT INTO chat_messages (user_id, message, response) VALUES (?, ?, ?)",
        [userId, message, crisisResponse]
      );

      return res.json({
        response: crisisResponse,
        isCrisis: true,
        timestamp: new Date().toISOString()
      });
    }

    // Check if Google AI is configured
    if (!genAI) {
      // Fallback response if API key is not set
      const fallbackResponse = `I'm here to listen and support you. I understand you're saying: "${message}".

While I'm still being set up with AI capabilities, I want you to know that:
- Your feelings are valid
- It's okay to not be okay
- Reaching out is a sign of strength

Would you like to try journaling your thoughts, or would you prefer to talk more about what's on your mind?

**Note**: To enable full AI chatbot features, please configure GOOGLE_AI_API_KEY in the backend .env file.`;

      await pool.query(
        "INSERT INTO chat_messages (user_id, message, response) VALUES (?, ?, ?)",
        [userId, message, fallbackResponse]
      );

      return res.json({
        response: fallbackResponse,
        isCrisis: false,
        timestamp: new Date().toISOString()
      });
    }

    // Get user context
    const moodContext = await getUserMoodContext(userId);
    const conversationHistory = await getConversationHistory(userId, 5);

    // Build conversation context for AI
    let conversationContext = `You are a compassionate, supportive mental health chatbot named MindMatters. Your role is to:
- Provide empathetic, non-judgmental support
- Offer helpful coping strategies
- Encourage healthy habits
- Recognize when professional help is needed
- Be warm, understanding, and encouraging

${moodContext}

Keep responses concise (2-3 sentences when possible), warm, and supportive.`;

    // Add conversation history
    if (conversationHistory.length > 0) {
      conversationContext += "\n\nRecent conversation:\n";
      conversationHistory.forEach((msg, idx) => {
        conversationContext += `User: ${msg.message}\nAssistant: ${msg.response}\n\n`;
      });
    }

    conversationContext += `User: ${message}\nAssistant:`;

    // Generate AI response
    // Use the default model (will auto-select based on API version)
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    let aiResponse;
    try {
      const result = await model.generateContent(conversationContext);
      aiResponse = result.response.text();
    } catch (apiError) {
      // If model name fails, try with different model or fallback
      console.error("AI API Error:", apiError.message);
      
      // Fallback: provide helpful response even if AI fails
      aiResponse = `I'm here to listen and support you. I understand you're saying: "${message}".

While I'm experiencing some technical difficulties with my AI capabilities right now, I want you to know:
- Your feelings are valid and important
- It's okay to not be okay
- Reaching out is a sign of strength

Would you like to try journaling your thoughts, or would you prefer to talk more about what's on your mind? I'm still here to support you, even if my responses are more limited right now.`;
    }

    // Save conversation to database
    await pool.query(
      "INSERT INTO chat_messages (user_id, message, response) VALUES (?, ?, ?)",
      [userId, message, aiResponse]
    );

    res.json({
      response: aiResponse,
      isCrisis: false,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error in chatbot:", error);
    res.status(500).json({
      message: "Sorry, I'm having trouble processing that. Please try again.",
      error: error.message
    });
  }
});

// Get conversation history
router.get("/history", async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;

    const [messages] = await pool.query(
      "SELECT id, message, response, timestamp FROM chat_messages WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?",
      [userId, limit]
    );

    // Reverse to get chronological order
    const formattedMessages = messages.reverse().map(msg => ({
      id: msg.id,
      userMessage: msg.message,
      botResponse: msg.response,
      timestamp: msg.timestamp
    }));

    res.json({ messages: formattedMessages });
  } catch (error) {
    console.error("Error fetching conversation history:", error);
    res.status(500).json({ message: "Failed to fetch conversation history" });
  }
});

// Clear conversation history
router.delete("/history", async (req, res) => {
  try {
    const userId = req.user.id;
    await pool.query(
      "DELETE FROM chat_messages WHERE user_id = ?",
      [userId]
    );
    res.json({ message: "Conversation history cleared" });
  } catch (error) {
    console.error("Error clearing conversation history:", error);
    res.status(500).json({ message: "Failed to clear conversation history" });
  }
});

export default router;

