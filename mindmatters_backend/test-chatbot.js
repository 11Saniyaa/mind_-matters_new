// Test script for chatbot functionality
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

console.log("🔍 Testing Chatbot Setup...\n");

// Check API key
const apiKey = process.env.GOOGLE_AI_API_KEY;
if (!apiKey) {
  console.log("⚠️  GOOGLE_AI_API_KEY not found in .env");
  console.log("💡 The chatbot will work in fallback mode (without AI)");
  console.log("💡 To enable AI: Get API key from https://makersuite.google.com/app/apikey\n");
} else {
  console.log("✅ GOOGLE_AI_API_KEY found");
  console.log(`   Key starts with: ${apiKey.substring(0, 10)}...\n`);
  
  // Test AI connection
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("✅ Google Generative AI initialized");
    console.log("✅ Model: gemini-1.5-flash\n");
    
    // Test a simple request
    console.log("🧪 Testing AI connection...");
    const result = await model.generateContent("Say hello in one sentence");
    const response = result.response.text();
    console.log("✅ AI Response:", response.substring(0, 50) + "...\n");
    console.log("🎉 Chatbot is fully configured and working!\n");
  } catch (error) {
    console.error("❌ Error testing AI:", error.message);
    console.log("\n💡 Possible issues:");
    console.log("   - Invalid API key");
    console.log("   - Network connection");
    console.log("   - API quota exceeded\n");
  }
}

// Check database connection
try {
  const pool = (await import("./config/database.js")).default;
  const [rows] = await pool.query("SELECT 1 as test");
  console.log("✅ Database connection working");
} catch (error) {
  console.error("❌ Database error:", error.message);
}

console.log("\n📝 Next steps:");
console.log("   1. Make sure backend server is running: npm start");
console.log("   2. Test chatbot at: http://localhost:3000/chatbot");
console.log("   3. Check browser console for any errors\n");

process.exit(0);

