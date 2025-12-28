import React from "react";
import { Link } from "react-router-dom";
import Navigation from "../components/Navigation";

export default function FeaturesPage() {
  return (
    <div>
      <style>{`
        body, html {
          margin: 0;
          padding: 0;
          font-family: "Segoe UI", sans-serif;
          background-color: #0f172a;
          color: #f1f5f9;
        }

        .page {
          padding: 60px 30px;
          min-height: 100vh;
          max-width: 1400px;
          margin: 0 auto;
        }

        .title {
          text-align: center;
          font-size: 42px;
          font-weight: 700;
          margin-bottom: 20px;
          color: #a5b4fc;
          text-shadow: 0 0 20px rgba(165, 180, 252, 0.3);
        }

        .subtitle {
          text-align: center;
          font-size: 18px;
          color: #cbd5e1;
          margin-bottom: 50px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .features-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 30px;
          justify-items: center;
          max-width: 1200px;
          margin: 0 auto;
        }

        .feature-card {
          background: linear-gradient(145deg, #1e293b, #0f172a);
          padding: 35px 25px;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
          width: 100%;
          max-width: 300px;
          text-align: center;
          transition: all 0.3s ease;
          border: 1px solid #334155;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 280px;
        }

        .feature-card:hover {
          transform: translateY(-10px);
          border-color: #6366f1;
          box-shadow: 0 15px 40px rgba(99, 102, 241, 0.3);
        }

        .feature-title {
          font-size: 24px;
          font-weight: 600;
          color: #93c5fd;
          margin-bottom: 15px;
          line-height: 1.3;
        }

        .feature-desc {
          font-size: 15px;
          color: #cbd5e1;
          margin-bottom: 25px;
          line-height: 1.6;
          flex-grow: 1;
        }

        .feature-link {
          display: inline-block;
          padding: 12px 24px;
          background-color: #6366f1;
          color: white;
          border-radius: 10px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
          font-size: 15px;
        }

        .feature-link:hover {
          background-color: #4f46e5;
          transform: scale(1.05);
        }

      `}</style>

      <div className="page">
        <Navigation />
        <h1 className="title">Explore MindMatters Features</h1>
        <p className="subtitle">
          Discover powerful tools to support your mental health journey. Choose a feature below to get started.
        </p>
        <div className="features-container">
          {/* Assessment Feature */}
          <div className="feature-card">
            <h2 className="feature-title">🧠 Mental Health Assessment</h2>
            <p className="feature-desc">
              Take a quick mood-based assessment to understand your current mental well-being and get personalized insights.
            </p>
            <Link to="/assessment" className="feature-link">Start Assessment</Link>
          </div>
          
          {/* Journal Feature */}
          <div className="feature-card">
            <h2 className="feature-title">📝 Mood Journal</h2>
            <p className="feature-desc">
              Write your thoughts and track emotional patterns using sentiment analysis to better understand your mental health journey.
            </p>
            <Link to="/journal" className="feature-link">Try Journal</Link>
          </div>

          {/* Goals Feature */}
          <div className="feature-card">
            <h2 className="feature-title">🎯 Wellness Goals</h2>
            <p className="feature-desc">
              Set and track your wellness goals across different categories. Monitor your progress and celebrate your achievements.
            </p>
            <Link to="/goals" className="feature-link">Set Goals</Link>
          </div>

          {/* Meditation Feature */}
          <div className="feature-card">
            <h2 className="feature-title">🧘 Meditation & Breathing</h2>
            <p className="feature-desc">
              Practice guided breathing exercises and meditation techniques to reduce stress and improve mental clarity.
            </p>
            <Link to="/meditation" className="feature-link">Start Meditation</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
