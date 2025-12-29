import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config/api";
import Navigation from "../components/Navigation";
import Professional3DAnalytics from "../components/Professional3DAnalytics";
import AchievementSystem from "../components/AchievementSystem";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const DashboardPage = () => {
  const { isAuthenticated, getAuthHeaders, user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchAnalytics();
  }, [isAuthenticated, navigate]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/analytics/mood`, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const data = await response.json();
      setAnalytics(data);
    } catch (err) {
      setError(err.message || "Failed to load analytics");
      console.error("Error fetching analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/report/pdf`, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindmatters-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError("Failed to download PDF report. Please try again.");
      console.error("Error downloading PDF:", err);
    }
  };

  // Prepare data for charts
  const prepareMoodTrendData = () => {
    if (!analytics || !analytics.moodTrends) return [];
    
    // Group by date and calculate average mood score
    const dateMap = {};
    analytics.moodTrends.forEach((entry) => {
      if (!dateMap[entry.date]) {
        dateMap[entry.date] = { date: entry.date, score: 0, count: 0 };
      }
      dateMap[entry.date].score += entry.score;
      dateMap[entry.date].count += 1;
    });

    return Object.values(dateMap)
      .map((item) => ({
        date: new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: Math.round((item.score / item.count) * 10) / 10,
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const prepareMoodDistributionData = () => {
    if (!analytics || !analytics.moodDistribution) return [];
    
    const moodColors = {
      "very-happy": "#4ade80",
      "happy": "#84cc16",
      "excited": "#f59e0b",
      "calm": "#06b6d4",
      "neutral": "#6b7280",
      "anxious": "#f97316",
      "sad": "#3b82f6",
      "very-sad": "#8b5cf6",
    };

    return Object.entries(analytics.moodDistribution).map(([mood, count]) => ({
      name: mood.charAt(0).toUpperCase() + mood.slice(1).replace("-", " "),
      value: count,
      color: moodColors[mood] || "#6b7280",
    }));
  };

  const prepareWeeklyPatternData = () => {
    if (!analytics || !analytics.weeklyPattern) return [];
    
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days.map((day) => ({
      day: day.substring(0, 3),
      entries: analytics.weeklyPattern[day] || 0,
    }));
  };

  const moodTrendData = prepareMoodTrendData();
  const moodDistributionData = prepareMoodDistributionData();
  const weeklyPatternData = prepareWeeklyPatternData();

  if (loading) {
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
          <div style={{ 
            width: "40px", 
            height: "40px", 
            border: "4px solid #334155", 
            borderTop: "4px solid #6366f1", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite",
            margin: "0 auto 20px"
          }}></div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <div>Loading your mood analytics...</div>
        </div>
      </div>
    );
  }

  if (error) {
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
          <div style={{ color: "#f87171", marginBottom: "10px", fontSize: "16px" }}>{error}</div>
          <button
            onClick={fetchAnalytics}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analytics || analytics.totalEntries === 0) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        backgroundColor: "#0f172a",
        color: "#f1f5f9",
        padding: "40px 20px"
      }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h1 style={{ color: "#93c5fd", marginBottom: "20px", fontSize: "32px" }}>Mood Analytics Dashboard</h1>
          <div style={{
            backgroundColor: "#1e293b",
            padding: "40px",
            borderRadius: "16px",
            textAlign: "center"
          }}>
          <h2 style={{ color: "#cbd5e1", marginBottom: "10px", fontSize: "24px" }}>No Data Yet</h2>
          <p style={{ color: "#94a3b8", marginBottom: "30px", fontSize: "16px" }}>
            Start journaling to see your mood analytics and insights
          </p>
            <button
              onClick={() => navigate("/journal")}
              style={{
                padding: "12px 24px",
                backgroundColor: "#6366f1",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Go to Journal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "#f1f5f9" }}>
      <Navigation />
      <div style={{ padding: "40px 20px" }}>
      <style>{`
        body, html {
          margin: 0;
          padding: 0;
          font-family: "Segoe UI", sans-serif;
        }
      `}</style>

      <div style={{ maxWidth: "1600px", margin: "0 auto" }}>
        {/* Professional Header */}
        <div style={{ 
          marginBottom: "50px",
          paddingBottom: "30px",
          borderBottom: "2px solid #334155"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "20px" }}>
            <div>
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
                Analytics Dashboard
              </h1>
              <p style={{ color: "#94a3b8", fontSize: "16px", margin: 0 }}>
                Welcome back, <span style={{ color: "#93c5fd", fontWeight: 600 }}>{user?.name}</span> • Track your mental wellness journey
              </p>
            </div>
            <div style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              padding: "12px 24px",
              borderRadius: "12px",
              color: "white",
              fontWeight: 600,
              fontSize: "14px"
            }}>
              {analytics.totalEntries} Total Entries
            </div>
          </div>
        </div>

        {/* Stats Cards - Enhanced Design */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px",
          marginBottom: "40px"
        }}>
          <div style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #334155",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-4px)";
            e.currentTarget.style.boxShadow = "0 8px 30px rgba(99, 102, 241, 0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.3)";
          }}
          >
            <div style={{ 
              position: "absolute",
              top: "-20px",
              right: "-20px",
              width: "100px",
              height: "100px",
              background: "linear-gradient(135deg, rgba(99, 102, 241, 0.1), transparent)",
              borderRadius: "50%"
            }} />
            <div style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Total Entries
            </div>
            <div style={{ color: "#93c5fd", fontSize: "40px", fontWeight: "700", marginBottom: "8px" }}>
              {analytics.totalEntries}
            </div>
            <div style={{ color: "#64748b", fontSize: "12px" }}>
              Journal entries tracked
            </div>
          </div>

          <div style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #334155",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-4px)";
            e.currentTarget.style.boxShadow = "0 8px 30px rgba(16, 185, 129, 0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.3)";
          }}
          >
            <div style={{ 
              position: "absolute",
              top: "-20px",
              right: "-20px",
              width: "100px",
              height: "100px",
              background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), transparent)",
              borderRadius: "50%"
            }} />
            <div style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Average Mood
            </div>
            <div style={{ color: "#10b981", fontSize: "40px", fontWeight: "700", marginBottom: "8px" }}>
              {analytics.averageMoodScore.toFixed(1)}<span style={{ fontSize: "24px", color: "#64748b" }}>/10</span>
            </div>
            <div style={{ color: "#64748b", fontSize: "12px" }}>
              {analytics.averageMoodScore >= 7 ? "Great mood!" : analytics.averageMoodScore >= 5 ? "Balanced" : "Needs attention"}
            </div>
          </div>

          <div style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
            padding: "28px",
            borderRadius: "20px",
            border: "1px solid #334155",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-4px)";
            e.currentTarget.style.boxShadow = "0 8px 30px rgba(167, 139, 250, 0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.3)";
          }}
          >
            <div style={{ 
              position: "absolute",
              top: "-20px",
              right: "-20px",
              width: "100px",
              height: "100px",
              background: "linear-gradient(135deg, rgba(167, 139, 250, 0.1), transparent)",
              borderRadius: "50%"
            }} />
            <div style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "12px", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Dominant Mood
            </div>
            <div style={{ color: "#a78bfa", fontSize: "32px", fontWeight: "700", marginBottom: "8px", textTransform: "capitalize" }}>
              {Object.entries(analytics.moodDistribution || {})
                .sort(([, a], [, b]) => b - a)[0]?.[0]?.charAt(0).toUpperCase() + 
                Object.entries(analytics.moodDistribution || {})
                  .sort(([, a], [, b]) => b - a)[0]?.[0]?.slice(1).replace("-", " ") || "N/A"}
            </div>
            <div style={{ color: "#64748b", fontSize: "12px" }}>
              Most frequent mood
            </div>
          </div>
        </div>

        {/* Professional 3D Analytics Visualization */}
        <div style={{
          background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          padding: "40px",
          borderRadius: "24px",
          border: "1px solid #334155",
          marginBottom: "40px",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
          position: "relative",
          overflow: "hidden"
        }}>
          <div style={{ 
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "4px",
            background: "linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa)"
          }} />
          <div style={{ marginBottom: "30px", textAlign: "center" }}>
            <h2 style={{ 
              color: "#f1f5f9", 
              fontSize: "36px", 
              marginBottom: "12px",
              fontWeight: 700,
              background: "linear-gradient(135deg, #93c5fd 0%, #6366f1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text"
            }}>
              3D Mood Analytics Dashboard
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "16px", margin: 0, maxWidth: "900px", marginLeft: "auto", marginRight: "auto", lineHeight: "1.6" }}>
              Interactive 3D visualization of your mood trends over the last 30 days. Each bar represents a journal entry with height indicating mood score and color representing mood type. Hover over bars to see detailed information.
            </p>
          </div>
          <Professional3DAnalytics 
            entries={analytics.moodTrends || []}
          />
        </div>

        {/* Achievement System */}
        <AchievementSystem />

        {/* Charts Grid - Enhanced */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(550px, 1fr))",
          gap: "30px",
          marginBottom: "40px"
        }}>
          {/* Mood Trends Line Chart */}
          {moodTrendData.length > 0 && (
            <div style={{
              background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
              padding: "32px",
              borderRadius: "20px",
              border: "1px solid #334155",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)"
            }}>
              <h3 style={{ 
                color: "#f1f5f9", 
                marginBottom: "24px", 
                fontSize: "22px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "10px"
              }}>
                Mood Trends (Last 30 Days)
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={moodTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 10]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#f1f5f9"
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ fill: "#6366f1", r: 4 }}
                    name="Mood Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Mood Distribution Pie Chart */}
          {moodDistributionData.length > 0 && (
            <div style={{
              background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
              padding: "32px",
              borderRadius: "20px",
              border: "1px solid #334155",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)"
            }}>
              <h3 style={{ 
                color: "#f1f5f9", 
                marginBottom: "24px", 
                fontSize: "22px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "10px"
              }}>
                Mood Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={moodDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {moodDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#f1f5f9"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Weekly Pattern Bar Chart */}
          {weeklyPatternData.length > 0 && (
            <div style={{
              background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
              padding: "32px",
              borderRadius: "20px",
              border: "1px solid #334155",
              gridColumn: "1 / -1",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)"
            }}>
              <h3 style={{ 
                color: "#f1f5f9", 
                marginBottom: "24px", 
                fontSize: "22px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "10px"
              }}>
                Journaling Pattern by Day of Week
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyPatternData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#f1f5f9"
                    }}
                  />
                  <Bar dataKey="entries" fill="#6366f1" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Insights Section */}
        {analytics.insights && analytics.insights.length > 0 && (
          <div style={{
            backgroundColor: "#1e293b",
            padding: "30px",
            borderRadius: "16px",
            border: "1px solid #334155",
            marginBottom: "40px"
          }}>
            <h3 style={{ color: "#93c5fd", marginBottom: "20px", fontSize: "24px" }}>
              Insights & Recommendations
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {analytics.insights.map((insight, index) => (
                <div
                  key={index}
                  style={{
                    backgroundColor: "#0f172a",
                    padding: "16px",
                    borderRadius: "10px",
                    borderLeft: "4px solid #6366f1",
                    color: "#cbd5e1"
                  }}
                >
                  {insight}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          display: "flex",
          gap: "20px",
          justifyContent: "center",
          flexWrap: "wrap"
        }}>
          <button
            onClick={handleDownloadPDF}
            style={{
              padding: "14px 28px",
              backgroundColor: "#ef4444",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#dc2626"}
            onMouseOut={(e) => e.target.style.backgroundColor = "#ef4444"}
          >
            Download PDF Report
          </button>
          <button
            onClick={() => navigate("/journal")}
            style={{
              padding: "14px 28px",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#4f46e5"}
            onMouseOut={(e) => e.target.style.backgroundColor = "#6366f1"}
          >
            Add Journal Entry
          </button>
          <button
            onClick={() => navigate("/assessment")}
            style={{
              padding: "14px 28px",
              backgroundColor: "#8b5cf6",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.3s"
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = "#7c3aed"}
            onMouseOut={(e) => e.target.style.backgroundColor = "#8b5cf6"}
          >
            Take Assessment
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};

export default DashboardPage;

