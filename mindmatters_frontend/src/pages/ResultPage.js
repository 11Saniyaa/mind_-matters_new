import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Navigation from "../components/Navigation";

export default function ResultPage() {
  const { state } = useLocation();
  const { name, email, score } = state || {};
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (score !== undefined && score <= 15) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  }, [score]);

  const getMessage = () => {
    if (score <= 15)
      return "🎉 You're mentally doing quite well! Keep maintaining healthy habits and positivity.";
    if (score <= 25)
      return "🧘 You may be experiencing moderate stress. Some lifestyle tweaks and mindfulness may help.";
    return "⚠️ High stress levels detected. Please consider speaking to a licensed mental health professional.";
  };

  const getDoctorLinks = () => {
    return (
      <>
        <li style={{ marginBottom: "12px" }}>
          🩺 Find nearby therapists on{" "}
          <a
            href="https://www.practo.com/consult"
            target="_blank"
            rel="noreferrer"
            style={{ color: "#818cf8", textDecoration: "none" }}
          >
            Practo
          </a>
        </li>
        <li style={{ marginBottom: "12px" }}>
          🧠 Book video therapy sessions at{" "}
          <a
            href="https://www.mind.pe/"
            target="_blank"
            rel="noreferrer"
            style={{ color: "#818cf8", textDecoration: "none" }}
          >
            Mind.Pe
          </a>
        </li>
        <li style={{ marginBottom: "12px" }}>
          🌐 Browse specialists on{" "}
          <a
            href="https://www.1mg.com/doctors"
            target="_blank"
            rel="noreferrer"
            style={{ color: "#818cf8", textDecoration: "none" }}
          >
            Tata 1mg
          </a>
        </li>
      </>
    );
  };

  if (!state || !name || score === undefined) {
    return (
      <div>
        <Navigation />
        <div className="page-container" style={{ textAlign: "center" }}>
          <h1 style={{ color: "#f87171" }}>No Results Found</h1>
          <p style={{ color: "#cbd5e1", marginTop: "20px" }}>
            Please complete an assessment first.
          </p>
          <Link to="/assessment" className="btn-primary" style={{ display: "inline-block", marginTop: "20px" }}>
            Take Assessment
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#0f172a", minHeight: "100vh", position: "relative" }}>
      <Navigation showBackButton={true} backTo="/assessment" />
      {showConfetti && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundImage:
              "url('https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif')",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            opacity: 0.2,
            pointerEvents: "none",
            zIndex: 1,
          }}
        />
      )}
      <div className="page-container" style={{ position: "relative", zIndex: 2 }}>
        <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1 style={{ color: "#60a5fa", marginBottom: "10px" }}>Hi {name}!</h1>
          <p style={{ color: "#94a3b8", marginBottom: "30px" }}>{email}</p>
          <div style={{ 
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            padding: "30px",
            borderRadius: "12px",
            marginBottom: "30px",
            textAlign: "center"
          }}>
            <h2 style={{ color: "#ffffff", fontSize: "32px", margin: "0" }}>
              Your Assessment Score: {score}/30
            </h2>
          </div>

          <div style={{
            fontSize: "18px",
            marginTop: "30px",
            lineHeight: "1.8",
            color: "#cbd5e1",
            padding: "20px",
            background: "#1e293b",
            borderRadius: "10px",
            marginBottom: "30px"
          }}>
            {getMessage()}
          </div>

          <div style={{ marginTop: "40px" }}>
            <h3 style={{ color: "#fbbf24", fontSize: "24px", marginBottom: "20px" }}>
              💡 Personalized Wellness Suggestions
            </h3>
            <ul style={{ 
              lineHeight: "2",
              color: "#cbd5e1",
              paddingLeft: "20px"
            }}>
              <li style={{ marginBottom: "12px" }}>
                🌬️ Try mindfulness or meditation apps like{" "}
                <a
                  href="https://www.calm.com/"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "#818cf8", textDecoration: "none" }}
                >
                  Calm
                </a>{" "}
                or{" "}
                <a
                  href="https://www.headspace.com/"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "#818cf8", textDecoration: "none" }}
                >
                  Headspace
                </a>
              </li>
              <li style={{ marginBottom: "12px" }}>📝 Keep a daily gratitude or emotion journal</li>
              <li style={{ marginBottom: "12px" }}>🛌 Follow a consistent sleep and wake-up routine</li>
              <li style={{ marginBottom: "12px" }}>🚶‍♀️ Engage in regular physical activity, even short walks</li>
            </ul>
          </div>

          <div style={{ marginTop: "40px" }}>
            <h3 style={{ color: "#fbbf24", fontSize: "24px", marginBottom: "20px" }}>
              🩺 Connect with a Professional
            </h3>
            <ul style={{ 
              lineHeight: "2",
              color: "#cbd5e1",
              paddingLeft: "20px"
            }}>
              {getDoctorLinks()}
            </ul>
          </div>

          <div style={{ marginTop: "40px", display: "flex", gap: "15px", flexWrap: "wrap" }}>
            <Link to="/dashboard" className="btn-primary">
              View Dashboard
            </Link>
            <Link to="/journal" className="btn-secondary">
              Start Journaling
            </Link>
            <Link to="/assessment" className="btn-secondary">
              Retake Assessment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
