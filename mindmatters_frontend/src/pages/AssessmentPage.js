import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config/api";
import Navigation from "../components/Navigation";

const questions = [
  "I feel mentally exhausted at the end of the day.",
  "I have trouble focusing on tasks.",
  "I find it hard to relax even when I have time.",
  "I feel supported emotionally by others.",
  "I feel hopeful about my future.",
  "I worry about things I can't control.",
  "I find joy in everyday moments.",
  "I have frequent mood changes.",
  "I struggle with sleep or rest.",
  "I feel confident in handling challenges.",
];

const options = [
  { label: "Rarely", value: 1, icon: "😌" },
  { label: "Sometimes", value: 2, icon: "😐" },
  { label: "Often", value: 3, icon: "😟" },
];

export default function AssessmentPage() {
  const { isAuthenticated, user, getAuthHeaders } = useAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState(Array(10).fill(null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  const handleAnswer = (index, value) => {
    const updated = [...answers];
    updated[index] = value;
    setAnswers(updated);
    setError(""); // Clear error when user answers
  };

  const handleSubmit = async () => {
    if (answers.includes(null)) {
      setError("Please answer all questions before submitting.");
      return;
    }

    if (!isAuthenticated || !user) {
      navigate("/login");
      return;
    }

    const totalScore = answers.reduce((a, b) => a + b, 0);
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/assessment`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ score: totalScore })
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to submit assessment");
      }

      navigate("/result", {
        state: { name: user.name, email: user.email, score: totalScore }
      });
    } catch (err) {
      setError("Failed to submit assessment. Please try again.");
      console.error("Assessment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const answeredCount = answers.filter(a => a !== null).length;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "#f1f5f9" }}>
      <Navigation showBackButton={true} backTo="/dashboard" />
      
      <div style={{ padding: "40px 20px", maxWidth: "900px", margin: "0 auto" }}>
        {/* Professional Header */}
        <div style={{ 
          marginBottom: "40px",
          textAlign: "center"
        }}>
          <h1 style={{ 
            color: "#f1f5f9", 
            fontSize: "42px", 
            marginBottom: "12px",
            fontWeight: "700",
            background: "linear-gradient(135deg, #93c5fd 0%, #6366f1 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>
            Mental Health Assessment
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "16px", marginBottom: "8px" }}>
            Welcome, <span style={{ color: "#93c5fd", fontWeight: 600 }}>{user?.name}</span>
          </p>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
            Please answer all questions honestly. Your responses help us understand your mental well-being.
          </p>
        </div>

        {/* Progress Bar */}
        <div style={{
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          padding: "24px",
          borderRadius: "16px",
          border: "1px solid #334155",
          marginBottom: "30px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)"
        }}>
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            marginBottom: "12px"
          }}>
            <span style={{ color: "#cbd5e1", fontSize: "14px", fontWeight: 600 }}>
              Progress
            </span>
            <span style={{ color: "#93c5fd", fontSize: "14px", fontWeight: 600 }}>
              {answeredCount} / {questions.length} answered
            </span>
          </div>
          <div style={{
            width: "100%",
            height: "10px",
            background: "#334155",
            borderRadius: "5px",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${progress}%`,
              height: "100%",
              background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
              borderRadius: "5px",
              transition: "width 0.3s ease",
              boxShadow: "0 0 10px rgba(99, 102, 241, 0.5)"
            }} />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#fca5a5",
            padding: "16px 20px",
            borderRadius: "12px",
            marginBottom: "30px",
            fontSize: "14px",
            fontWeight: 500
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Questions Container */}
        <div style={{
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          padding: "40px",
          borderRadius: "24px",
          border: "1px solid #334155",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
          marginBottom: "30px"
        }}>
          {questions.map((question, index) => (
            <div 
              key={index}
              style={{
                background: "#1e293b",
                padding: "28px",
                borderRadius: "16px",
                border: answers[index] ? "2px solid #6366f1" : "1px solid #334155",
                marginBottom: "24px",
                transition: "all 0.3s ease",
                boxShadow: answers[index] ? "0 4px 20px rgba(99, 102, 241, 0.2)" : "none"
              }}
            >
              <div style={{ 
                display: "flex", 
                alignItems: "flex-start", 
                gap: "12px",
                marginBottom: "20px"
              }}>
                <div style={{
                  minWidth: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  background: answers[index] 
                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)" 
                    : "#334155",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#f1f5f9",
                  fontWeight: 700,
                  fontSize: "14px"
                }}>
                  {index + 1}
                </div>
                <div style={{ 
                  color: "#f1f5f9", 
                  fontSize: "18px", 
                  fontWeight: 600,
                  lineHeight: "1.5",
                  flex: 1
                }}>
                  {question}
                </div>
              </div>
              
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "12px"
              }}>
                {options.map((option) => {
                  const isSelected = answers[index] === option.value;
                  return (
                    <button
                      key={option.label}
                      onClick={() => handleAnswer(index, option.value)}
                      style={{
                        padding: "16px 12px",
                        borderRadius: "12px",
                        border: isSelected ? "2px solid #6366f1" : "1px solid #475569",
                        background: isSelected 
                          ? "linear-gradient(135deg, #6366f1, #8b5cf6)" 
                          : "#334155",
                        color: isSelected ? "#ffffff" : "#cbd5e1",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        fontWeight: isSelected ? 600 : 500,
                        fontSize: "15px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "8px",
                        boxShadow: isSelected ? "0 4px 12px rgba(99, 102, 241, 0.3)" : "none"
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.background = "#475569";
                          e.currentTarget.style.borderColor = "#6366f1";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.background = "#334155";
                          e.currentTarget.style.borderColor = "#475569";
                        }
                      }}
                    >
                      <span style={{ fontSize: "24px" }}>{option.icon}</span>
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || answeredCount < questions.length}
          style={{
            width: "100%",
            padding: "18px",
            fontSize: "18px",
            fontWeight: 700,
            background: answeredCount === questions.length
              ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
              : "#475569",
            color: "white",
            border: "none",
            borderRadius: "16px",
            cursor: answeredCount === questions.length ? "pointer" : "not-allowed",
            transition: "all 0.3s ease",
            boxShadow: answeredCount === questions.length 
              ? "0 4px 20px rgba(99, 102, 241, 0.4)" 
              : "none",
            opacity: answeredCount === questions.length ? 1 : 0.6
          }}
          onMouseEnter={(e) => {
            if (answeredCount === questions.length && !loading) {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 6px 24px rgba(99, 102, 241, 0.5)";
            }
          }}
          onMouseLeave={(e) => {
            if (answeredCount === questions.length) {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(99, 102, 241, 0.4)";
            }
          }}
        >
          {loading ? (
            <>⏳ Submitting Assessment...</>
          ) : answeredCount < questions.length ? (
            <>Complete all questions to submit ({questions.length - answeredCount} remaining)</>
          ) : (
            <>✓ Submit Assessment</>
          )}
        </button>

        {/* Help Text */}
        <div style={{
          marginTop: "30px",
          padding: "20px",
          background: "rgba(99, 102, 241, 0.1)",
          border: "1px solid rgba(99, 102, 241, 0.2)",
          borderRadius: "12px",
          textAlign: "center"
        }}>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0, lineHeight: "1.6" }}>
            💡 <strong style={{ color: "#93c5fd" }}>Tip:</strong> Answer based on how you've felt over the past 2 weeks. 
            There are no right or wrong answers - be honest for the most accurate results.
          </p>
        </div>
      </div>
    </div>
  );
}
