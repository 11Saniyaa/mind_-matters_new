import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config/api";
import Navigation from "../components/Navigation";

const GoalsPage = () => {
  const { isAuthenticated, getAuthHeaders, user } = useAuth();
  const navigate = useNavigate();
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, active: 0, paused: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "wellness",
    targetValue: "",
    targetDate: ""
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchGoals();
    fetchStats();
  }, [isAuthenticated, navigate]);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/goals`, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      const data = await response.json();
      setGoals(data);
    } catch (err) {
      console.error("Error fetching goals:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/goals/stats`, {
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingGoal
        ? `${API_BASE_URL}/api/goals/${editingGoal.id}`
        : `${API_BASE_URL}/api/goals`;
      const method = editingGoal ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          targetValue: formData.targetValue ? parseInt(formData.targetValue) : null,
          targetDate: formData.targetDate || null,
          currentValue: editingGoal?.current_value || 0,
          status: editingGoal?.status || 'active'
        }),
      });

      if (response.ok) {
        await fetchGoals();
        await fetchStats();
        resetForm();
      }
    } catch (err) {
      console.error("Error saving goal:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/goals/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        await fetchGoals();
        await fetchStats();
      }
    } catch (err) {
      console.error("Error deleting goal:", err);
    }
  };

  const handleUpdateProgress = async (goal, newValue) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/goals/${goal.id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          ...goal,
          currentValue: newValue,
          status: newValue >= (goal.target_value || 100) ? 'completed' : goal.status
        }),
      });

      if (response.ok) {
        await fetchGoals();
        await fetchStats();
      }
    } catch (err) {
      console.error("Error updating progress:", err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "wellness",
      targetValue: "",
      targetDate: ""
    });
    setEditingGoal(null);
    setShowForm(false);
  };

  const startEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      description: goal.description || "",
      category: goal.category,
      targetValue: goal.target_value || "",
      targetDate: goal.target_date ? goal.target_date.split('T')[0] : ""
    });
    setShowForm(true);
  };

  const getProgressPercentage = (goal) => {
    if (!goal.target_value) return 0;
    return Math.min((goal.current_value / goal.target_value) * 100, 100);
  };

  const getCategoryColor = (category) => {
    const colors = {
      wellness: "#6366f1",
      journaling: "#8b5cf6",
      exercise: "#10b981",
      meditation: "#06b6d4",
      social: "#f59e0b",
      other: "#6b7280"
    };
    return colors[category] || colors.other;
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#0f172a", color: "#f1f5f9" }}>
        <div>Loading goals...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a", color: "#f1f5f9" }}>
      <Navigation />
      <div style={{ padding: "40px 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "40px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ color: "#93c5fd", fontSize: "36px", marginBottom: "10px" }}>🎯 Goals & Tracking</h1>
            <p style={{ color: "#cbd5e1", fontSize: "18px" }}>Set and track your mental health goals</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            style={{
              padding: "12px 24px",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            + New Goal
          </button>
        </div>

        {/* Stats Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "40px" }}>
          <div style={{ backgroundColor: "#1e293b", padding: "24px", borderRadius: "16px", border: "1px solid #334155" }}>
            <div style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>Total Goals</div>
            <div style={{ color: "#93c5fd", fontSize: "32px", fontWeight: "700" }}>{stats.total}</div>
          </div>
          <div style={{ backgroundColor: "#1e293b", padding: "24px", borderRadius: "16px", border: "1px solid #334155" }}>
            <div style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>Completed</div>
            <div style={{ color: "#10b981", fontSize: "32px", fontWeight: "700" }}>{stats.completed}</div>
          </div>
          <div style={{ backgroundColor: "#1e293b", padding: "24px", borderRadius: "16px", border: "1px solid #334155" }}>
            <div style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>Active</div>
            <div style={{ color: "#6366f1", fontSize: "32px", fontWeight: "700" }}>{stats.active}</div>
          </div>
          <div style={{ backgroundColor: "#1e293b", padding: "24px", borderRadius: "16px", border: "1px solid #334155" }}>
            <div style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "8px" }}>Completion Rate</div>
            <div style={{ color: "#f59e0b", fontSize: "32px", fontWeight: "700" }}>
              {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
            </div>
          </div>
        </div>

        {/* Goal Form */}
        {showForm && (
          <div style={{ backgroundColor: "#1e293b", padding: "30px", borderRadius: "16px", marginBottom: "40px", border: "1px solid #334155" }}>
            <h3 style={{ color: "#93c5fd", marginBottom: "20px" }}>{editingGoal ? "Edit Goal" : "Create New Goal"}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px" }}>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  style={{
                    width: "100%",
                    padding: "12px",
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#f1f5f9",
                    fontSize: "16px"
                  }}
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px" }}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "12px",
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#f1f5f9",
                    fontSize: "16px"
                  }}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px" }}>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    style={{
                      width: "100%",
                      padding: "12px",
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#f1f5f9",
                      fontSize: "16px"
                    }}
                  >
                    <option value="wellness">Wellness</option>
                    <option value="journaling">Journaling</option>
                    <option value="exercise">Exercise</option>
                    <option value="meditation">Meditation</option>
                    <option value="social">Social</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px" }}>Target Value</label>
                  <input
                    type="number"
                    value={formData.targetValue}
                    onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "12px",
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#f1f5f9",
                      fontSize: "16px"
                    }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", color: "#cbd5e1", marginBottom: "8px" }}>Target Date</label>
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "12px",
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#f1f5f9",
                    fontSize: "16px"
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="submit"
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "#6366f1",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  {editingGoal ? "Update Goal" : "Create Goal"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    padding: "12px 24px",
                    backgroundColor: "#475569",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontSize: "16px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Goals List */}
        {goals.length === 0 ? (
          <div style={{ backgroundColor: "#1e293b", padding: "60px", borderRadius: "16px", textAlign: "center", border: "1px solid #334155" }}>
            <div style={{ fontSize: "64px", marginBottom: "20px" }}>🎯</div>
            <h2 style={{ color: "#cbd5e1", marginBottom: "10px" }}>No Goals Yet</h2>
            <p style={{ color: "#94a3b8", marginBottom: "30px" }}>Start by creating your first mental health goal!</p>
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              style={{
                padding: "12px 24px",
                backgroundColor: "#6366f1",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {goals.map((goal) => {
              const progress = getProgressPercentage(goal);
              const isCompleted = goal.status === 'completed';
              return (
                <div
                  key={goal.id}
                  style={{
                    backgroundColor: "#1e293b",
                    padding: "24px",
                    borderRadius: "16px",
                    border: `2px solid ${isCompleted ? "#10b981" : getCategoryColor(goal.category)}`,
                    borderLeft: `6px solid ${getCategoryColor(goal.category)}`
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "16px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                        <h3 style={{ color: "#93c5fd", fontSize: "20px", margin: 0 }}>{goal.title}</h3>
                        {isCompleted && <span style={{ backgroundColor: "#10b981", color: "white", padding: "4px 8px", borderRadius: "4px", fontSize: "12px", fontWeight: "600" }}>✓ Completed</span>}
                        <span style={{ backgroundColor: getCategoryColor(goal.category), color: "white", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>
                          {goal.category.charAt(0).toUpperCase() + goal.category.slice(1)}
                        </span>
                      </div>
                      {goal.description && (
                        <p style={{ color: "#cbd5e1", margin: "8px 0" }}>{goal.description}</p>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => startEdit(goal)}
                        style={{
                          padding: "8px 16px",
                          backgroundColor: "#475569",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "14px"
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        style={{
                          padding: "8px 16px",
                          backgroundColor: "#7f1d1d",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "14px"
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {goal.target_value && (
                    <div style={{ marginTop: "16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                        <span style={{ color: "#cbd5e1", fontSize: "14px" }}>Progress</span>
                        <span style={{ color: "#93c5fd", fontSize: "14px", fontWeight: "600" }}>
                          {goal.current_value} / {goal.target_value} ({Math.round(progress)}%)
                        </span>
                      </div>
                      <div style={{
                        width: "100%",
                        height: "12px",
                        backgroundColor: "#0f172a",
                        borderRadius: "6px",
                        overflow: "hidden"
                      }}>
                        <div style={{
                          width: `${progress}%`,
                          height: "100%",
                          backgroundColor: isCompleted ? "#10b981" : getCategoryColor(goal.category),
                          transition: "width 0.3s ease"
                        }} />
                      </div>
                      <div style={{ marginTop: "12px", display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => handleUpdateProgress(goal, Math.max(0, goal.current_value - 1))}
                          style={{
                            padding: "6px 12px",
                            backgroundColor: "#475569",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "12px"
                          }}
                        >
                          -1
                        </button>
                        <button
                          onClick={() => handleUpdateProgress(goal, goal.current_value + 1)}
                          style={{
                            padding: "6px 12px",
                            backgroundColor: getCategoryColor(goal.category),
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "12px"
                          }}
                        >
                          +1
                        </button>
                        {goal.target_value > 10 && (
                          <button
                            onClick={() => handleUpdateProgress(goal, goal.current_value + 5)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: getCategoryColor(goal.category),
                              color: "white",
                              border: "none",
                              borderRadius: "6px",
                              cursor: "pointer",
                              fontSize: "12px"
                            }}
                          >
                            +5
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {goal.target_date && (
                    <div style={{ marginTop: "12px", color: "#94a3b8", fontSize: "12px" }}>
                      Target Date: {new Date(goal.target_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default GoalsPage;


