import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ChatbotPage = () => {
  const { isAuthenticated, getAuthHeaders, user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchConversationHistory();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversationHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await fetch("http://localhost:5000/api/chatbot/history", {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch conversation history");
      }

      const data = await response.json();
      const formattedMessages = data.messages.flatMap((msg) => [
        { type: "user", text: msg.userMessage, timestamp: msg.timestamp },
        { type: "bot", text: msg.botResponse, timestamp: msg.timestamp, isCrisis: false },
      ]);
      setMessages(formattedMessages);
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userMessage = inputMessage.trim();
    setInputMessage("");
    setError("");

    // Add user message immediately
    const newUserMessage = {
      type: "user",
      text: userMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newUserMessage]);

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chatbot/message", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ message: userMessage }),
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Failed to send message" }));
        throw new Error(errorData.message || "Failed to send message");
      }

      const data = await response.json();

      // Add bot response
      const botMessage = {
        type: "bot",
        text: data.response,
        timestamp: data.timestamp,
        isCrisis: data.isCrisis || false,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setError(err.message || "Failed to send message. Please try again.");
      console.error("Error sending message:", err);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear all conversation history?")) {
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/chatbot/history", {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        setMessages([]);
      }
    } catch (err) {
      console.error("Error clearing history:", err);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  if (loadingHistory) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0f172a",
        color: "#f1f5f9"
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "24px", marginBottom: "10px" }}>💬</div>
          <div>Loading conversation...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "#f1f5f9", display: "flex", flexDirection: "column" }}>
      <style>{`
        body, html {
          margin: 0;
          padding: 0;
          font-family: "Segoe UI", sans-serif;
        }
      `}</style>

      {/* Header */}
      <div style={{
        backgroundColor: "#1e293b",
        padding: "20px 40px",
        borderBottom: "1px solid #334155",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <div>
          <h1 style={{ color: "#93c5fd", fontSize: "28px", margin: "0 0 5px 0" }}>
            🤖 MindMatters AI Chatbot
          </h1>
          <p style={{ color: "#94a3b8", margin: 0, fontSize: "14px" }}>
            Your supportive AI companion for mental health
          </p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClearHistory}
            style={{
              padding: "8px 16px",
              backgroundColor: "#7f1d1d",
              color: "#f1f5f9",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px"
            }}
          >
            Clear History
          </button>
        )}
      </div>

      {/* Messages Container */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "16px"
      }}>
        {messages.length === 0 ? (
          <div style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "40px"
          }}>
            <div style={{ fontSize: "64px", marginBottom: "20px" }}>💬</div>
            <h2 style={{ color: "#93c5fd", marginBottom: "10px" }}>Start a Conversation</h2>
            <p style={{ color: "#94a3b8", maxWidth: "500px" }}>
              I'm here to listen and support you. Share what's on your mind, ask questions, or just chat.
              I'll provide empathetic, non-judgmental support.
            </p>
            <div style={{
              marginTop: "30px",
              padding: "20px",
              backgroundColor: "#1e293b",
              borderRadius: "12px",
              maxWidth: "400px"
            }}>
              <p style={{ color: "#cbd5e1", fontSize: "14px", margin: "0 0 10px 0" }}>
                <strong>Try asking:</strong>
              </p>
              <ul style={{ color: "#94a3b8", textAlign: "left", fontSize: "14px", paddingLeft: "20px" }}>
                <li>"How can I manage stress?"</li>
                <li>"I'm feeling anxious today"</li>
                <li>"What are some coping strategies?"</li>
                <li>"I need someone to talk to"</li>
              </ul>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent: msg.type === "user" ? "flex-end" : "flex-start",
                marginBottom: "8px"
              }}
            >
              <div style={{
                maxWidth: "70%",
                padding: "12px 16px",
                borderRadius: "16px",
                backgroundColor: msg.type === "user" ? "#6366f1" : "#1e293b",
                color: "#f1f5f9",
                border: msg.isCrisis ? "2px solid #ef4444" : "1px solid #334155",
                position: "relative"
              }}>
                {msg.isCrisis && (
                  <div style={{
                    position: "absolute",
                    top: "-8px",
                    left: "12px",
                    backgroundColor: "#ef4444",
                    color: "white",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    fontSize: "10px",
                    fontWeight: "bold"
                  }}>
                    CRISIS RESOURCES
                  </div>
                )}
                <div style={{ whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
                  {msg.text}
                </div>
                <div style={{
                  fontSize: "11px",
                  color: msg.type === "user" ? "rgba(255,255,255,0.7)" : "#94a3b8",
                  marginTop: "6px",
                  textAlign: "right"
                }}>
                  {formatTime(msg.timestamp)}
                </div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div style={{
            display: "flex",
            justifyContent: "flex-start",
            marginBottom: "8px"
          }}>
            <div style={{
              padding: "12px 16px",
              borderRadius: "16px",
              backgroundColor: "#1e293b",
              color: "#94a3b8",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}>
              <div style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "#6366f1",
                animation: "pulse 1.5s ease-in-out infinite"
              }}></div>
              <div style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "#6366f1",
                animation: "pulse 1.5s ease-in-out infinite",
                animationDelay: "0.2s"
              }}></div>
              <div style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "#6366f1",
                animation: "pulse 1.5s ease-in-out infinite",
                animationDelay: "0.4s"
              }}></div>
            </div>
          </div>
        )}

        {error && (
          <div style={{
            padding: "12px 16px",
            backgroundColor: "#7f1d1d",
            color: "#f1f5f9",
            borderRadius: "8px",
            margin: "10px 0"
          }}>
            ❌ {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div style={{
        backgroundColor: "#1e293b",
        padding: "20px",
        borderTop: "1px solid #334155"
      }}>
        <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "12px", maxWidth: "1200px", margin: "0 auto" }}>
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type your message here..."
            disabled={loading}
            style={{
              flex: 1,
              padding: "12px 16px",
              fontSize: "16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              backgroundColor: "#0f172a",
              color: "#f1f5f9",
              outline: "none"
            }}
            onFocus={(e) => e.target.style.borderColor = "#6366f1"}
            onBlur={(e) => e.target.style.borderColor = "#334155"}
          />
          <button
            type="submit"
            disabled={loading || !inputMessage.trim()}
            style={{
              padding: "12px 24px",
              fontSize: "16px",
              fontWeight: "600",
              backgroundColor: loading || !inputMessage.trim() ? "#475569" : "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: loading || !inputMessage.trim() ? "not-allowed" : "pointer",
              transition: "background-color 0.3s"
            }}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
        <p style={{
          color: "#94a3b8",
          fontSize: "12px",
          margin: "10px 0 0 0",
          textAlign: "center"
        }}>
          💡 Tip: I can provide support, coping strategies, and resources. For emergencies, please contact 988 or 911.
        </p>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default ChatbotPage;

