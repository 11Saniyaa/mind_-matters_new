import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navigation from "../components/Navigation";

const MeditationPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("breathing");
  const [breathingPhase, setBreathingPhase] = useState("inhale"); // inhale, hold, exhale
  const [breathingCount, setBreathingCount] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [meditationTime, setMeditationTime] = useState(300); // 5 minutes default
  const [meditationElapsed, setMeditationElapsed] = useState(0);
  const [isMeditationActive, setIsMeditationActive] = useState(false);
  const intervalRef = useRef(null);
  const meditationIntervalRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isBreathingActive) {
      const cycle = () => {
        setBreathingPhase("inhale");
        setTimeout(() => setBreathingPhase("hold"), 4000);
        setTimeout(() => setBreathingPhase("exhale"), 6000);
        setTimeout(() => {
          setBreathingCount(prev => prev + 1);
          if (isBreathingActive) cycle();
        }, 10000);
      };
      cycle();
    }
    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, [isBreathingActive]);

  useEffect(() => {
    if (isMeditationActive && meditationElapsed < meditationTime) {
      meditationIntervalRef.current = setInterval(() => {
        setMeditationElapsed(prev => {
          if (prev + 1 >= meditationTime) {
            setIsMeditationActive(false);
            return meditationTime;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (meditationIntervalRef.current) {
        clearInterval(meditationIntervalRef.current);
      }
    }
    return () => {
      if (meditationIntervalRef.current) clearInterval(meditationIntervalRef.current);
    };
  }, [isMeditationActive, meditationElapsed, meditationTime]);

  const startBreathing = () => {
    setBreathingCount(0);
    setIsBreathingActive(true);
  };

  const stopBreathing = () => {
    setIsBreathingActive(false);
    setBreathingPhase("inhale");
  };

  const startMeditation = () => {
    setIsMeditationActive(true);
  };

  const pauseMeditation = () => {
    setIsMeditationActive(false);
  };

  const resetMeditation = () => {
    setIsMeditationActive(false);
    setMeditationElapsed(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getBreathingSize = () => {
    if (breathingPhase === "inhale") return "300px";
    if (breathingPhase === "hold") return "300px";
    if (breathingPhase === "exhale") return "150px";
    return "150px";
  };

  const getBreathingColor = () => {
    if (breathingPhase === "inhale") return "#10b981";
    if (breathingPhase === "hold") return "#6366f1";
    if (breathingPhase === "exhale") return "#06b6d4";
    return "#6b7280";
  };

  const getBreathingText = () => {
    if (breathingPhase === "inhale") return "Breathe In";
    if (breathingPhase === "hold") return "Hold";
    if (breathingPhase === "exhale") return "Breathe Out";
    return "Ready";
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "#f1f5f9" }}>
      <Navigation />
      <div style={{ padding: "40px 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <h1 style={{ color: "#93c5fd", fontSize: "36px", marginBottom: "10px" }}>🧘 Meditation & Breathing</h1>
          <p style={{ color: "#cbd5e1", fontSize: "18px" }}>Relax, breathe, and find your inner peace</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "30px", borderBottom: "2px solid #334155" }}>
          <button
            onClick={() => setActiveTab("breathing")}
            style={{
              padding: "12px 24px",
              backgroundColor: activeTab === "breathing" ? "#6366f1" : "transparent",
              color: activeTab === "breathing" ? "white" : "#cbd5e1",
              border: "none",
              borderBottom: activeTab === "breathing" ? "3px solid #6366f1" : "3px solid transparent",
              borderRadius: "8px 8px 0 0",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
              transition: "all 0.3s"
            }}
          >
            🌬️ Breathing Exercise
          </button>
          <button
            onClick={() => setActiveTab("meditation")}
            style={{
              padding: "12px 24px",
              backgroundColor: activeTab === "meditation" ? "#6366f1" : "transparent",
              color: activeTab === "meditation" ? "white" : "#cbd5e1",
              border: "none",
              borderBottom: activeTab === "meditation" ? "3px solid #6366f1" : "3px solid transparent",
              borderRadius: "8px 8px 0 0",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
              transition: "all 0.3s"
            }}
          >
            🧘 Guided Meditation
          </button>
        </div>

        {/* Breathing Exercise */}
        {activeTab === "breathing" && (
          <div style={{
            backgroundColor: "#1e293b",
            padding: "60px 40px",
            borderRadius: "16px",
            border: "1px solid #334155",
            textAlign: "center"
          }}>
            <div style={{ marginBottom: "40px" }}>
              <h2 style={{ color: "#93c5fd", fontSize: "28px", marginBottom: "10px" }}>4-2-4 Breathing Technique</h2>
              <p style={{ color: "#cbd5e1" }}>Inhale for 4 seconds, hold for 2 seconds, exhale for 4 seconds</p>
            </div>

            <div style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: "40px",
              minHeight: "400px"
            }}>
              <div
                style={{
                  width: getBreathingSize(),
                  height: getBreathingSize(),
                  borderRadius: "50%",
                  backgroundColor: getBreathingColor(),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 4s ease-in-out",
                  boxShadow: `0 0 60px ${getBreathingColor()}40`,
                  animation: breathingPhase === "inhale" ? "pulse 4s ease-in-out" : breathingPhase === "exhale" ? "shrink 4s ease-in-out" : "none"
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "32px", fontWeight: "700", color: "white", marginBottom: "10px" }}>
                    {getBreathingText()}
                  </div>
                  <div style={{ fontSize: "18px", color: "rgba(255,255,255,0.8)" }}>
                    {breathingCount} cycles
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
              {!isBreathingActive ? (
                <button
                  onClick={startBreathing}
                  style={{
                    padding: "16px 32px",
                    backgroundColor: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "18px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Start Breathing
                </button>
              ) : (
                <button
                  onClick={stopBreathing}
                  style={{
                    padding: "16px 32px",
                    backgroundColor: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "18px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Stop
                </button>
              )}
            </div>

            <div style={{ marginTop: "40px", padding: "20px", backgroundColor: "#0f172a", borderRadius: "12px" }}>
              <h3 style={{ color: "#93c5fd", marginBottom: "10px" }}>Benefits of Deep Breathing</h3>
              <ul style={{ color: "#cbd5e1", textAlign: "left", maxWidth: "600px", margin: "0 auto" }}>
                <li>Reduces stress and anxiety</li>
                <li>Improves focus and concentration</li>
                <li>Lowers blood pressure</li>
                <li>Promotes better sleep</li>
                <li>Increases energy levels</li>
              </ul>
            </div>
          </div>
        )}

        {/* Meditation Timer */}
        {activeTab === "meditation" && (
          <div style={{
            backgroundColor: "#1e293b",
            padding: "60px 40px",
            borderRadius: "16px",
            border: "1px solid #334155",
            textAlign: "center"
          }}>
            <div style={{ marginBottom: "40px" }}>
              <h2 style={{ color: "#93c5fd", fontSize: "28px", marginBottom: "10px" }}>Guided Meditation Timer</h2>
              <p style={{ color: "#cbd5e1" }}>Set your meditation duration and find your inner peace</p>
            </div>

            <div style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: "40px",
              minHeight: "300px"
            }}>
              <div style={{
                width: "300px",
                height: "300px",
                borderRadius: "50%",
                border: "8px solid #6366f1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                backgroundColor: "#0f172a"
              }}>
                <div style={{ fontSize: "64px", fontWeight: "700", color: "#93c5fd", marginBottom: "10px" }}>
                  {formatTime(meditationTime - meditationElapsed)}
                </div>
                <div style={{ fontSize: "16px", color: "#94a3b8" }}>
                  {isMeditationActive ? "Meditating..." : "Ready"}
                </div>
              </div>
            </div>

            {!isMeditationActive && (
              <div style={{ marginBottom: "30px" }}>
                <label style={{ display: "block", color: "#cbd5e1", marginBottom: "10px" }}>Duration (minutes)</label>
                <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                  {[5, 10, 15, 20, 30].map(min => (
                    <button
                      key={min}
                      onClick={() => setMeditationTime(min * 60)}
                      style={{
                        padding: "10px 20px",
                        backgroundColor: meditationTime === min * 60 ? "#6366f1" : "#475569",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "16px",
                        fontWeight: "600"
                      }}
                    >
                      {min} min
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
              {!isMeditationActive ? (
                <>
                  <button
                    onClick={startMeditation}
                    disabled={meditationElapsed >= meditationTime}
                    style={{
                      padding: "16px 32px",
                      backgroundColor: meditationElapsed >= meditationTime ? "#475569" : "#10b981",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "18px",
                      fontWeight: "600",
                      cursor: meditationElapsed >= meditationTime ? "not-allowed" : "pointer"
                    }}
                  >
                    Start Meditation
                  </button>
                  {meditationElapsed > 0 && (
                    <button
                      onClick={resetMeditation}
                      style={{
                        padding: "16px 32px",
                        backgroundColor: "#475569",
                        color: "white",
                        border: "none",
                        borderRadius: "12px",
                        fontSize: "18px",
                        fontWeight: "600",
                        cursor: "pointer"
                      }}
                    >
                      Reset
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={pauseMeditation}
                  style={{
                    padding: "16px 32px",
                    backgroundColor: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "18px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Pause
                </button>
              )}
            </div>

            {meditationElapsed >= meditationTime && meditationTime > 0 && (
              <div style={{
                marginTop: "30px",
                padding: "20px",
                backgroundColor: "#10b981",
                borderRadius: "12px",
                color: "white"
              }}>
                <div style={{ fontSize: "24px", marginBottom: "10px" }}>🎉</div>
                <div style={{ fontSize: "18px", fontWeight: "600" }}>Meditation Complete!</div>
                <div style={{ fontSize: "14px", marginTop: "5px" }}>Great job! Take a moment to appreciate this peaceful time.</div>
              </div>
            )}

            <div style={{ marginTop: "40px", padding: "20px", backgroundColor: "#0f172a", borderRadius: "12px" }}>
              <h3 style={{ color: "#93c5fd", marginBottom: "10px" }}>Meditation Tips</h3>
              <ul style={{ color: "#cbd5e1", textAlign: "left", maxWidth: "600px", margin: "0 auto" }}>
                <li>Find a quiet, comfortable space</li>
                <li>Sit or lie down in a relaxed position</li>
                <li>Focus on your breath or a calming word</li>
                <li>Don't worry about clearing your mind completely</li>
                <li>Start with shorter sessions and gradually increase</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes shrink {
          0% { transform: scale(1.1); }
          100% { transform: scale(0.5); }
        }
      `}</style>
      </div>
    </div>
  );
};

export default MeditationPage;


