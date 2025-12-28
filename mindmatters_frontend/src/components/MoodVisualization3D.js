import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Stars, PerspectiveCamera, Float } from '@react-three/drei';
import MoodSphere3D from './MoodSphere3D';

const MoodVisualization3D = ({ mood, moodScore, entries = [] }) => {
  // Calculate average mood score from entries
  const avgMoodScore = entries.length > 0
    ? entries.reduce((sum, entry) => sum + (entry.score || entry.moodScore || 5), 0) / entries.length
    : moodScore || 5;

  return (
    <div style={{ 
      width: '100%', 
      height: '500px', 
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      borderRadius: '12px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Info overlay */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        background: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(10px)',
        padding: '12px 20px',
        borderRadius: '10px',
        border: '1px solid rgba(99, 102, 241, 0.3)'
      }}>
        <div style={{ color: '#93c5fd', fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
          Current Mood
        </div>
        <div style={{ color: '#cbd5e1', fontSize: '18px', fontWeight: 700 }}>
          {mood ? mood.charAt(0).toUpperCase() + mood.slice(1) : 'Neutral'}
        </div>
        <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px' }}>
          Score: {avgMoodScore.toFixed(1)}/10
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          {/* Enhanced lighting setup */}
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
          <directionalLight position={[-5, -5, -5]} intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={1} color="#6366f1" />
          <pointLight position={[-10, -10, -10]} intensity={0.8} color="#8b5cf6" />
          
          {/* Environment for reflections */}
          <Environment preset="night" />
          
          {/* Floating sphere with animation */}
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
            <MoodSphere3D mood={mood} moodScore={avgMoodScore} size={1.8} />
          </Float>
          
          {/* Enhanced orbit controls */}
          <OrbitControls
            enableZoom={true}
            enablePan={false}
            enableRotate={true}
            minDistance={4}
            maxDistance={10}
            autoRotate
            autoRotateSpeed={0.8}
            dampingFactor={0.05}
            enableDamping
          />
          
          {/* Enhanced starfield */}
          <Stars 
            radius={150} 
            depth={60} 
            count={3000} 
            factor={6} 
            fade 
            speed={0.5}
            saturation={0.8}
          />
        </Suspense>
      </Canvas>

      {/* Instructions overlay */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(30, 41, 59, 0.8)',
        backdropFilter: 'blur(10px)',
        padding: '8px 16px',
        borderRadius: '8px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        color: '#94a3b8',
        fontSize: '12px',
        textAlign: 'center'
      }}>
        🖱️ Drag to rotate • Scroll to zoom
      </div>
    </div>
  );
};

export default MoodVisualization3D;
