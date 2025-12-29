import React, { Suspense, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

// 3D Scatter Point for mood data
const ScatterPoint = ({ position, color, size, date, score, mood, sentiment, onHover, isHovered }) => {
  const meshRef = React.useRef();
  const [scale, setScale] = useState(1);

  useFrame(() => {
    if (meshRef.current) {
      const targetScale = isHovered ? 1.5 : 1;
      setScale(THREE.MathUtils.lerp(scale, targetScale, 0.1));
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group
      position={position}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
    >
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          color={color}
          metalness={0.8}
          roughness={0.2}
          emissive={isHovered ? color : '#000000'}
          emissiveIntensity={isHovered ? 0.6 : 0.1}
        />
      </mesh>
      {isHovered && (
        <Html position={[0, size + 0.3, 0]} center>
          <div style={{
            background: 'rgba(15, 23, 42, 0.98)',
            padding: '10px 14px',
            borderRadius: '8px',
            border: '2px solid rgba(99, 102, 241, 0.5)',
            color: '#cbd5e1',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            minWidth: '180px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)'
          }}>
            <div style={{ fontWeight: 600, color: '#93c5fd', marginBottom: '4px' }}>{date}</div>
            <div>Mood: <span style={{ color: color }}>{mood}</span></div>
            <div>Score: <span style={{ color: '#10b981' }}>{score}/10</span></div>
            <div>Sentiment: <span style={{ color: sentiment > 0.5 ? '#10b981' : '#ef4444' }}>{(sentiment * 100).toFixed(0)}%</span></div>
          </div>
        </Html>
      )}
    </group>
  );
};

// 3D Surface Mesh for trend visualization
const TrendSurface = ({ dataPoints }) => {
  const geometry = useMemo(() => {
    const segments = 20;
    const geometry = new THREE.PlaneGeometry(10, 6, segments, segments);
    const positions = geometry.attributes.position;

    // Create a smooth surface based on data points
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      
      // Map x,y to data space and calculate height
      let height = 0;
      dataPoints.forEach((point, idx) => {
        const dist = Math.sqrt(
          Math.pow((x + 5) / 10 * dataPoints.length - idx, 2) +
          Math.pow((y + 3) / 6 * 10 - point.score, 2)
        );
        if (dist < 2) {
          height += point.score * Math.exp(-dist * 0.5) * 0.3;
        }
      });
      
      positions.setZ(i, height);
    }

    geometry.computeVertexNormals();
    return geometry;
  }, [dataPoints]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
      <meshStandardMaterial
        color="#6366f1"
        transparent
        opacity={0.4}
        wireframe={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

// Connection lines between related data points
const ConnectionLines = ({ points, threshold = 1.5 }) => {
  const lines = useMemo(() => {
    const lineSegments = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const distance = Math.sqrt(
        Math.pow(p2.x - p1.x, 2) +
        Math.pow(p2.y - p1.y, 2) +
        Math.pow(p2.z - p1.z, 2)
      );
      
      if (distance < threshold) {
        lineSegments.push(
          new THREE.Vector3(p1.x, p1.y, p1.z),
          new THREE.Vector3(p2.x, p2.y, p2.z)
        );
      }
    }
    return lineSegments;
  }, [points, threshold]);

  if (lines.length === 0) return null;

  const geometry = new THREE.BufferGeometry().setFromPoints(lines);
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#6366f1" opacity={0.3} transparent linewidth={1} />
    </lineSegments>
  );
};

// Main 3D Analytics Scene
const Analytics3DScene = ({ entries = [], viewMode = 'scatter' }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Process data for 3D visualization
  const processedData = useMemo(() => {
    if (!entries || entries.length === 0) return [];

    const colorMap = {
      'happy': '#fbbf24',
      'sad': '#3b82f6',
      'anxious': '#ef4444',
      'calm': '#10b981',
      'excited': '#f97316',
      'tired': '#6366f1',
      'angry': '#dc2626',
      'neutral': '#94a3b8',
      'very-happy': '#4ade80',
      'very-sad': '#8b5cf6'
    };

    // Get all timestamps and normalize
    const timestamps = entries.map(e => {
      if (e.timestamp) return new Date(e.timestamp).getTime();
      if (e.created_at) return new Date(e.created_at).getTime();
      if (e.date) return new Date(e.date).getTime();
      return Date.now();
    });
    const startTime = Math.min(...timestamps);
    const endTime = Math.max(...timestamps);
    const timeRange = endTime - startTime || 1;

    return entries.map((entry, index) => {
      const score = entry.score || entry.moodScore || 5;
      const mood = entry.mood || 'neutral';
      const timestamp = timestamps[index];
      
      // X: Time progression (normalized)
      const x = ((timestamp - startTime) / timeRange) * 10 - 5;
      
      // Y: Mood score (0-10 mapped to 0-6)
      const y = (score / 10) * 6 - 3;
      
      // Z: Sentiment intensity (derived from mood, mapped to -2 to 2)
      const sentimentMap = {
        'very-happy': 0.9, 'happy': 0.7, 'excited': 0.8,
        'calm': 0.6, 'neutral': 0.5,
        'anxious': 0.3, 'sad': 0.2, 'very-sad': 0.1, 'angry': 0.2
      };
      const sentiment = sentimentMap[mood.toLowerCase()] || 0.5;
      const z = (sentiment - 0.5) * 4;

      const color = colorMap[mood.toLowerCase()] || colorMap.neutral;
      const size = 0.15 + (score / 10) * 0.1; // Size based on score

      return {
        x, y, z,
        color,
        size,
        date: entry.date || (entry.timestamp ? new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : (entry.created_at ? new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))),
        score: score.toFixed(1),
        mood,
        sentiment,
        index
      };
    });
  }, [entries]);

  // Calculate correlation metrics
  const analytics = useMemo(() => {
    if (processedData.length < 2) return null;

    // Calculate trend
    const firstHalf = processedData.slice(0, Math.floor(processedData.length / 2));
    const secondHalf = processedData.slice(Math.floor(processedData.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, d) => sum + parseFloat(d.score), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, d) => sum + parseFloat(d.score), 0) / secondHalf.length;
    const trend = secondAvg - firstAvg;

    // Calculate volatility (standard deviation)
    const scores = processedData.map(d => parseFloat(d.score));
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const volatility = Math.sqrt(variance);

    // Calculate consistency (lower is better)
    const consistency = volatility < 2 ? 'High' : volatility < 3 ? 'Medium' : 'Low';

    return {
      trend: trend.toFixed(2),
      volatility: volatility.toFixed(2),
      consistency,
      avgScore: mean.toFixed(1),
      totalPoints: processedData.length
    };
  }, [processedData]);

  return (
    <div style={{
      width: '100%',
      height: '600px',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: '16px',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid #334155',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
    }}>
      {/* Analytics Panel */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        background: 'rgba(15, 23, 42, 0.98)',
        backdropFilter: 'blur(20px)',
        padding: '24px 28px',
        borderRadius: '16px',
        border: '1px solid rgba(99, 102, 241, 0.4)',
        minWidth: '280px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{
          color: '#93c5fd',
          fontSize: '13px',
          fontWeight: 700,
          marginBottom: '20px',
          textTransform: 'uppercase',
          letterSpacing: '1.5px',
          borderBottom: '2px solid #334155',
          paddingBottom: '12px'
        }}>
          3D Analytics Insights
        </div>

        {analytics ? (
          <>
            <div style={{ marginBottom: '18px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Trend Direction
              </div>
              <div style={{
                color: parseFloat(analytics.trend) > 0 ? '#10b981' : parseFloat(analytics.trend) < 0 ? '#ef4444' : '#94a3b8',
                fontSize: '20px',
                fontWeight: 700
              }}>
                {parseFloat(analytics.trend) > 0 ? '↗ Improving' : parseFloat(analytics.trend) < 0 ? '↘ Declining' : '→ Stable'}
                <span style={{ fontSize: '14px', marginLeft: '8px', color: '#64748b' }}>
                  ({analytics.trend > 0 ? '+' : ''}{analytics.trend})
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Mood Volatility
              </div>
              <div style={{ color: '#f1f5f9', fontSize: '18px', fontWeight: 600 }}>
                {analytics.volatility}
                <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '6px' }}>
                  ({analytics.consistency} Consistency)
                </span>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Average Score
              </div>
              <div style={{ color: '#93c5fd', fontSize: '24px', fontWeight: 700 }}>
                {analytics.avgScore}<span style={{ fontSize: '14px', color: '#64748b' }}>/10</span>
              </div>
            </div>

            <div>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Data Points Analyzed
              </div>
              <div style={{ color: '#cbd5e1', fontSize: '16px', fontWeight: 600 }}>
                {analytics.totalPoints} entries
              </div>
            </div>
          </>
        ) : (
          <div style={{ color: '#64748b', fontSize: '14px' }}>
            Need more data for analysis
          </div>
        )}
      </div>

      {/* View Mode Toggle */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 10,
        display: 'flex',
        gap: '8px'
      }}>
        <button
          onClick={() => {/* Toggle view mode */}}
          style={{
            background: 'rgba(15, 23, 42, 0.95)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            color: '#cbd5e1',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            cursor: 'pointer',
            backdropFilter: 'blur(20px)'
          }}
        >
          Scatter View
        </button>
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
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
          Dimensions
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', color: '#cbd5e1' }}>
          <div>X: Time Progression</div>
          <div>Y: Mood Score (0-10)</div>
          <div>Z: Sentiment Intensity</div>
        </div>
      </div>

      <Canvas
        camera={{ position: [8, 6, 10], fov: 60 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-10, 5, -5]} intensity={0.4} />
          <pointLight position={[0, 8, 0]} intensity={0.6} color="#6366f1" />

          {processedData.length > 0 ? (
            <>
              {/* Grid floor */}
              <Grid
                args={[20, 20]}
                cellColor="#334155"
                sectionColor="#1e293b"
                cellThickness={0.5}
                sectionThickness={1}
                fadeDistance={30}
                fadeStrength={1}
                position={[0, -3, 0]}
              />

              {/* Axis labels */}
              <Text position={[-6, -3.5, 0]} fontSize={0.3} color="#64748b" anchorX="center">
                Time →
              </Text>
              <Text position={[-6.5, 0, 0]} fontSize={0.3} color="#64748b" anchorX="right" rotation={[-Math.PI / 2, 0, 0]}>
                Mood Score ↑
              </Text>
              <Text position={[0, -3.5, 3]} fontSize={0.3} color="#64748b" anchorX="center">
                Sentiment →
              </Text>

              {/* Scatter points */}
              {processedData.map((data, index) => (
                <ScatterPoint
                  key={index}
                  position={[data.x, data.y, data.z]}
                  color={data.color}
                  size={data.size}
                  date={data.date}
                  score={data.score}
                  mood={data.mood}
                  sentiment={data.sentiment}
                  onHover={(hovered) => setHoveredIndex(hovered ? index : null)}
                  isHovered={hoveredIndex === index}
                />
              ))}

              {/* Connection lines for trend */}
              {processedData.length > 1 && (
                <ConnectionLines
                  points={processedData.map(d => new THREE.Vector3(d.x, d.y, d.z))}
                  threshold={2}
                />
              )}

              {/* Trend surface */}
              {processedData.length > 5 && viewMode === 'surface' && (
                <TrendSurface dataPoints={processedData} />
              )}
            </>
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

          {/* Camera controls */}
          <OrbitControls
            enableZoom={true}
            enablePan={true}
            enableRotate={true}
            minDistance={5}
            maxDistance={25}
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
        <span>Hover points for details</span>
      </div>
    </div>
  );
};

const Advanced3DAnalytics = ({ entries = [] }) => {
  return (
    <Analytics3DScene entries={entries} viewMode="scatter" />
  );
};

export default Advanced3DAnalytics;

