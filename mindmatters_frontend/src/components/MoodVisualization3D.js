import React, { Suspense, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

// 3D Bar component with hover interaction
const Bar3D = ({ position, height, color, date, score, mood, onHover, isHovered }) => {
  const meshRef = React.useRef();
  
  useFrame(() => {
    if (meshRef.current && isHovered) {
      meshRef.current.scale.setScalar(1.1);
    } else if (meshRef.current) {
      meshRef.current.scale.setScalar(1);
    }
  });

  return (
    <group 
      position={position}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      {/* Main bar */}
      <mesh ref={meshRef} position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, height, 0.8]} />
        <meshStandardMaterial 
          color={color} 
          metalness={0.7}
          roughness={0.3}
          emissive={isHovered ? color : '#000000'}
          emissiveIntensity={isHovered ? 0.5 : 0.2}
        />
      </mesh>
      
      {/* Base platform */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[1, 0.1, 1]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      
      {/* Date label on base */}
      {isHovered && (
        <Html position={[0, -0.5, 0]} center>
          <div style={{
            background: 'rgba(15, 23, 42, 0.95)',
            padding: '6px 10px',
            borderRadius: '6px',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            color: '#cbd5e1',
            fontSize: '11px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none'
          }}>
            {date}<br />
            Score: {score} | {mood}
          </div>
        </Html>
      )}
    </group>
  );
};

// Trend line connecting bars
const TrendLine = ({ points, color }) => {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(points.length * 3);
    points.forEach((point, i) => {
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z;
    });
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [points]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color={color} linewidth={2} opacity={0.6} transparent />
    </line>
  );
};

// 3D Mood Timeline Visualization
const MoodTimeline3D = ({ entries = [] }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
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

  // Calculate trend line points
  const trendPoints = useMemo(() => {
    return processedData.map((data, index) => ({
      x: data.x,
      y: data.height + 0.5,
      z: 0
    }));
  }, [processedData]);

  // Calculate average trend
  const avgHeight = processedData.length > 0
    ? processedData.reduce((sum, d) => sum + d.height, 0) / processedData.length
    : 0;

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
      
      {/* Average trend line */}
      {processedData.length > 1 && (
        <mesh position={[0, avgHeight + 0.5, 0]}>
          <boxGeometry args={[20, 0.05, 0.05]} />
          <meshBasicMaterial color="#6366f1" opacity={0.3} transparent />
        </mesh>
      )}
      
      {/* Trend line connecting bar tops */}
      {processedData.length > 1 && (
        <TrendLine points={trendPoints} color="#6366f1" />
      )}
      
      {/* Bars */}
      {processedData.map((data, index) => (
        <Bar3D
          key={index}
          position={[data.x, 0, 0]}
          height={data.height}
          color={data.color}
          date={data.date}
          score={data.score}
          mood={data.mood}
          onHover={(hovered) => setHoveredIndex(hovered ? index : null)}
          isHovered={hoveredIndex === index}
        />
      ))}
      
      {/* Y-axis labels */}
      {[0, 1, 2, 3].map((value) => (
        <Text
          key={value}
          position={[-9, value, 0]}
          fontSize={0.25}
          color="#64748b"
          anchorX="right"
          anchorY="middle"
        >
          {(value / 3 * 10).toFixed(0)}
        </Text>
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
        Mood Score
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

  // Calculate trend (improving/declining)
  const trend = useMemo(() => {
    if (entries.length < 2) return null;
    const recent = entries.slice(-7);
    const older = entries.slice(0, Math.min(7, entries.length - 7));
    if (older.length === 0) return null;
    
    const recentAvg = recent.reduce((sum, e) => sum + (e.score || e.moodScore || 5), 0) / recent.length;
    const olderAvg = older.reduce((sum, e) => sum + (e.score || e.moodScore || 5), 0) / older.length;
    return recentAvg - olderAvg;
  }, [entries]);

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
        minWidth: '220px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ 
          color: '#93c5fd', 
          fontSize: '12px', 
          fontWeight: 600, 
          marginBottom: '16px',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          borderBottom: '1px solid #334155',
          paddingBottom: '12px'
        }}>
          Mood Analytics
        </div>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>Average Score</div>
          <div style={{ color: '#f1f5f9', fontSize: '32px', fontWeight: 700, lineHeight: 1 }}>
            {avgMoodScore.toFixed(1)}<span style={{ fontSize: '18px', color: '#64748b', fontWeight: 400 }}>/10</span>
          </div>
        </div>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>Dominant Mood</div>
          <div style={{ 
            color: '#93c5fd', 
            fontSize: '16px', 
            fontWeight: 600,
            textTransform: 'capitalize'
          }}>
            {mostCommonMood}
          </div>
        </div>
        {trend !== null && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>Trend</div>
            <div style={{ 
              color: trend > 0 ? '#10b981' : trend < 0 ? '#ef4444' : '#94a3b8',
              fontSize: '14px',
              fontWeight: 600
            }}>
              {trend > 0 ? '↗ Improving' : trend < 0 ? '↘ Declining' : '→ Stable'}
            </div>
          </div>
        )}
        <div>
          <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>Data Points</div>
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
        <span style={{ marginRight: '16px' }}>Drag to rotate</span>
        <span style={{ marginRight: '16px' }}>Scroll to zoom</span>
        <span>Hover bars for details</span>
      </div>
    </div>
  );
};

export default MoodVisualization3D;
