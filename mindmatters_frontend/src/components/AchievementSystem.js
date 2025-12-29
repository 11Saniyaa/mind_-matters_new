import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config/api';

const achievements = [
  {
    id: 'first_entry',
    name: 'First Steps',
    description: 'Write your first journal entry',
    icon: '🎯',
    condition: (data) => data.journalEntries >= 1
  },
  {
    id: 'week_streak',
    name: 'Week Warrior',
    description: 'Journal for 7 consecutive days',
    icon: '🔥',
    condition: (data) => data.streak >= 7
  },
  {
    id: 'month_streak',
    name: 'Monthly Master',
    description: 'Journal for 30 consecutive days',
    icon: '⭐',
    condition: (data) => data.streak >= 30
  },
  {
    id: 'ten_entries',
    name: 'Dedicated Writer',
    description: 'Write 10 journal entries',
    icon: '📝',
    condition: (data) => data.journalEntries >= 10
  },
  {
    id: 'fifty_entries',
    name: 'Journaling Pro',
    description: 'Write 50 journal entries',
    icon: '🏆',
    condition: (data) => data.journalEntries >= 50
  },
  {
    id: 'first_assessment',
    name: 'Self Awareness',
    description: 'Complete your first mental health assessment',
    icon: '🧠',
    condition: (data) => data.assessments >= 1
  },
  {
    id: 'first_goal',
    name: 'Goal Setter',
    description: 'Set your first wellness goal',
    icon: '🎯',
    condition: (data) => data.goals >= 1
  },
  {
    id: 'goal_completed',
    name: 'Achiever',
    description: 'Complete your first goal',
    icon: '✅',
    condition: (data) => data.completedGoals >= 1
  },
  {
    id: 'meditation_session',
    name: 'Zen Master',
    description: 'Complete a meditation session',
    icon: '🧘',
    condition: (data) => data.meditationSessions >= 1
  },
  {
    id: 'positive_week',
    name: 'Positive Vibes',
    description: 'Have 7 days with positive mood',
    icon: '😊',
    condition: (data) => data.positiveDays >= 7
  }
];

const AchievementSystem = () => {
  const { isAuthenticated, getAuthHeaders } = useAuth();
  const [userAchievements, setUserAchievements] = useState([]);
  const [stats, setStats] = useState({
    journalEntries: 0,
    streak: 0,
    assessments: 0,
    goals: 0,
    completedGoals: 0,
    meditationSessions: 0,
    positiveDays: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated]);

  const fetchStats = async () => {
    try {
      // Fetch journal entries
      const journalRes = await fetch(`${API_BASE_URL}/api/journal`, {
        headers: getAuthHeaders()
      });
      const journalData = journalRes.ok ? await journalRes.json() : [];

      // Fetch goals
      const goalsRes = await fetch(`${API_BASE_URL}/api/goals`, {
        headers: getAuthHeaders()
      });
      const goalsData = goalsRes.ok ? await goalsRes.json() : [];

      // Fetch assessments (would need to add this endpoint)
      const assessments = 0; // Placeholder

      // Calculate stats
      const newStats = {
        journalEntries: journalData.length || 0,
        streak: calculateStreak(journalData),
        assessments: assessments,
        goals: goalsData.length || 0,
        completedGoals: goalsData.filter(g => g.status === 'completed').length || 0,
        meditationSessions: 0, // Placeholder
        positiveDays: calculatePositiveDays(journalData)
      };

      setStats(newStats);

      // Check achievements
      const unlocked = achievements.filter(achievement => 
        achievement.condition(newStats)
      );

      setUserAchievements(unlocked);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStreak = (entries) => {
    if (!entries || entries.length === 0) return 0;
    
    const sortedEntries = [...entries].sort((a, b) => 
      new Date(b.created_at) - new Date(a.created_at)
    );
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.created_at);
      entryDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate - entryDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
      } else if (diffDays > streak) {
        break;
      }
    }

    return streak;
  };

  const calculatePositiveDays = (entries) => {
    if (!entries || entries.length === 0) return 0;
    
    const positiveMoods = ['happy', 'excited', 'calm'];
    const daysWithPositiveMood = new Set();
    
    entries.forEach(entry => {
      if (positiveMoods.includes(entry.mood?.toLowerCase()) || (entry.moodScore && entry.moodScore >= 7)) {
        const date = new Date(entry.created_at).toDateString();
        daysWithPositiveMood.add(date);
      }
    });

    return daysWithPositiveMood.size;
  };

  if (!isAuthenticated || loading) {
    return null;
  }

  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const progress = (unlockedCount / totalCount) * 100;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid #334155',
      marginBottom: '24px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ color: '#93c5fd', fontSize: '20px', margin: 0 }}>
          🏆 Achievements
        </h3>
        <div style={{ color: '#cbd5e1', fontSize: '14px' }}>
          {unlockedCount} / {totalCount}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{
        width: '100%',
        height: '8px',
        background: '#334155',
        borderRadius: '4px',
        marginBottom: '20px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
          transition: 'width 0.5s ease',
          borderRadius: '4px'
        }} />
      </div>

      {/* Achievements Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '12px'
      }}>
        {achievements.map(achievement => {
          const isUnlocked = userAchievements.some(a => a.id === achievement.id);
          return (
            <div
              key={achievement.id}
              style={{
                padding: '16px',
                background: isUnlocked ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#334155',
                borderRadius: '12px',
                border: isUnlocked ? 'none' : '1px solid #475569',
                opacity: isUnlocked ? 1 : 0.6,
                transition: 'all 0.3s ease',
                transform: isUnlocked ? 'scale(1.02)' : 'scale(1)'
              }}
            >
              <div style={{ fontSize: '32px', marginBottom: '8px', textAlign: 'center' }}>
                {achievement.icon}
              </div>
              <div style={{
                color: isUnlocked ? '#ffffff' : '#94a3b8',
                fontWeight: isUnlocked ? 600 : 400,
                fontSize: '14px',
                textAlign: 'center',
                marginBottom: '4px'
              }}>
                {achievement.name}
              </div>
              <div style={{
                color: isUnlocked ? '#e2e8f0' : '#64748b',
                fontSize: '12px',
                textAlign: 'center'
              }}>
                {achievement.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AchievementSystem;



