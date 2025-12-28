import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Grid } from '@react-three/drei';
import * as THREE from 'three';

// 3D Bar component
const Bar3D = ({ position, height, color, date, score }) => {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, height, 0.8]} />
        <meshStandardMaterial 
          color={color} 
          metalness={0.8}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </mesh>
      {/* Glow effect */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[0.85, height + 0.1, 0.85]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.2}
        />
      </mesh>
    </group>
  );
};

// 3D Mood Timeline Visualization
const MoodTimeline3D = ({ entries = [] }) => {
  // Process last 14 days of data
  const processedData = useMemo(() => {
    if (!entries || entries.length === 0) return [];
    
    const last14Days = entries.slice(-14);
    const colorMap = {
      'happy': '#fbbf24',
      'sad': '#3b82f6',
      'anxious': '#ef4444',
      'calm': '#10b981',
      'excited': '#f97316',
      'tired': '#6366f1',
      'angry': '#dc2626',
      'neutral': '#94a3b8'
    };

    return last14Days.map((entry, index) => {
      const score = entry.score || entry.moodScore || 5;
      const mood = entry.mood || 'neutral';
      const height = (score / 10) * 3; // Scale to 0-3 units
      const color = colorMap[mood.toLowerCase()] || colorMap.neutral;
      
      return {
        x: (index - 7) * 1.2, // Center bars
        height,
        color,
        date: entry.date || new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: score.toFixed(1),
        mood
      };
    });
  }, [entries]);

  return (
    <group>
      {/* Grid floor */}
      <Grid
        args={[20, 20]}
        cellColor="#334155"
        sectionColor="#1e293b"
        cellThickness={0.5}
        sectionThickness={1}
        fadeDistance={25}
        fadeStrength={1}
        position={[0, 0, 0]}
      />
      
      {/* Bars */}
      {processedData.map((data, index) => (
        <Bar3D
          key={index}
          position={[data.x, 0, 0]}
          height={data.height}
          color={data.color}
          date={data.date}
          score={data.score}
        />
      ))}
      
      {/* Y-axis label */}
      <Text
        position={[-9, 2, 0]}
        fontSize={0.3}
        color="#94a3b8"
        anchorX="center"
        anchorY="middle"
        rotation={[-Math.PI / 2, 0, 0]}
      >
        Mood Score (0-10)
      </Text>
    </group>
  );
};

const MoodVisualization3D = ({ mood, moodScore, entries = [] }) => {
  const hasData = entries && entries.length > 0;
  
  // Calculate average mood score
  const avgMoodScore = entries.length > 0
    ? entries.reduce((sum, entry) => sum + (entry.score || entry.moodScore || 5), 0) / entries.length
    : moodScore || 5;

  // Get most common mood
  const moodCounts = {};
  entries.forEach(entry => {
    const m = entry.mood || 'neutral';
    moodCounts[m] = (moodCounts[m] || 0) + 1;
  });
  const mostCommonMood = Object.entries(moodCounts)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || mood || 'neutral';

  return (
    <div style={{ 
      width: '100%', 
      height: '500px', 
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: '12px',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid #334155'
    }}>
      {/* Professional Info Panel */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(20px)',
        padding: '20px 24px',
        borderRadius: '12px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        minWidth: '200px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ 
          color: '#93c5fd', 
          fontSize: '12px', 
          fontWeight: 600, 
          marginBottom: '12px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Mood Analytics
        </div>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>Average Score</div>
          <div style={{ color: '#f1f5f9', fontSize: '28px', fontWeight: 700 }}>
            {avgMoodScore.toFixed(1)}<span style={{ fontSize: '16px', color: '#64748b' }}>/10</span>
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>Dominant Mood</div>
          <div style={{ 
            color: '#93c5fd', 
            fontSize: '18px', 
            fontWeight: 600,
            textTransform: 'capitalize'
          }}>
            {mostCommonMood}
          </div>
        </div>
        <div>
          <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>Data Points</div>
          <div style={{ color: '#cbd5e1', fontSize: '16px', fontWeight: 600 }}>
            {entries.length} entries
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 10,
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(20px)',
        padding: '16px 20px',
        borderRadius: '12px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ 
          color: '#93c5fd', 
          fontSize: '12px', 
          fontWeight: 600, 
          marginBottom: '12px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Mood Colors
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { mood: 'Happy', color: '#fbbf24' },
            { mood: 'Calm', color: '#10b981' },
            { mood: 'Neutral', color: '#94a3b8' },
            { mood: 'Sad', color: '#3b82f6' },
            { mood: 'Anxious', color: '#ef4444' }
          ].map(({ mood, color }) => (
            <div key={mood} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '3px',
                background: color,
                boxShadow: `0 0 8px ${color}40`
              }} />
              <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{mood}</span>
            </div>
          ))}
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 4, 12], fov: 50 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <Suspense fallback={null}>
          {/* Professional lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight 
            position={[10, 10, 5]} 
            intensity={1.5} 
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-10, 5, -5]} intensity={0.5} />
          <pointLight position={[0, 10, 0]} intensity={0.8} color="#6366f1" />
          
          {hasData ? (
            <MoodTimeline3D entries={entries} />
          ) : (
            <Text
              position={[0, 2, 0]}
              fontSize={0.8}
              color="#64748b"
              anchorX="center"
              anchorY="middle"
            >
              No data available
            </Text>
          )}
          
          {/* Professional camera controls */}
          <OrbitControls
            enableZoom={true}
            enablePan={true}
            enableRotate={true}
            minDistance={8}
            maxDistance={20}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.2}
            autoRotate={false}
            dampingFactor={0.1}
            enableDamping
          />
        </Suspense>
      </Canvas>

      {/* Instructions */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(15, 23, 42, 0.95)',
        backdropFilter: 'blur(20px)',
        padding: '10px 20px',
        borderRadius: '10px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        color: '#94a3b8',
        fontSize: '12px',
        textAlign: 'center',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
      }}>
        <span style={{ marginRight: '12px' }}>🖱️ Drag to rotate</span>
        <span style={{ marginRight: '12px' }}>🔍 Scroll to zoom</span>
        <span>📊 Last 14 days of mood data</span>
      </div>
    </div>
  );
};

export default MoodVisualization3D;
