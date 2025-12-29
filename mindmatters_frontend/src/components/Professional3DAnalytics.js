import React, { Suspense, useMemo, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

// Brain Hemisphere Component - Creates one half of the brain
const BrainHemisphere = ({ side = 'left', position, rotation }) => {
  const hemisphereRef = useRef();
  
  // Create brain-like shape using ellipsoid geometry
  const brainShape = useMemo(() => {
    const shape = new THREE.Shape();
    // Create a brain-like contour
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.3, 0.2, 0.5, 0.5);
    shape.quadraticCurveTo(0.6, 0.8, 0.5, 1);
    shape.quadraticCurveTo(0.3, 1.2, 0, 1);
    shape.quadraticCurveTo(-0.2, 0.8, -0.3, 0.5);
    shape.quadraticCurveTo(-0.2, 0.2, 0, 0);
    return shape;
  }, []);

  useFrame(() => {
    try {
      if (hemisphereRef.current) {
        hemisphereRef.current.rotation.y += 0.001;
      }
    } catch (error) {
      // Silently handle errors in animation
    }
  });

  return (
    <group ref={hemisphereRef} position={position} rotation={rotation}>
      {/* Main brain hemisphere - using ellipsoid for realistic shape */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshStandardMaterial
          color={side === 'left' ? "#5b6b7d" : "#6b7c8d"}
          metalness={0.2}
          roughness={0.8}
          emissive="#2a3441"
          emissiveIntensity={0.1}
        />
      </mesh>
      
      {/* Brain surface texture - add some detail */}
      <mesh castShadow>
        <sphereGeometry args={[1.82, 32, 32]} />
        <meshStandardMaterial
          color="#4a5568"
          metalness={0.1}
          roughness={0.9}
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Frontal Lobe */}
      <mesh position={[0, 0.8, 1.2]} castShadow>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshStandardMaterial
          color="#6b7280"
          metalness={0.3}
          roughness={0.7}
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* Parietal Lobe */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#6b7280"
          metalness={0.3}
          roughness={0.7}
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* Temporal Lobe */}
      <mesh position={[side === 'left' ? -1.1 : 1.1, 0, 0.3]} castShadow>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#6b7280"
          metalness={0.3}
          roughness={0.7}
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* Occipital Lobe */}
      <mesh position={[0, 0.5, -1.2]} castShadow>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial
          color="#6b7280"
          metalness={0.3}
          roughness={0.7}
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
};

// Brain Region Component - Interactive regions on the brain
const BrainRegion = ({ 
  position, 
  color, 
  name, 
  value, 
  description, 
  onClick, 
  isHovered, 
  isSelected,
  brainSide = 'center'
}) => {
  const meshRef = useRef();
  const [scale, setScale] = useState(1);

  useFrame(() => {
    if (meshRef.current) {
      const targetScale = isSelected ? 1.4 : isHovered ? 1.2 : 1;
      setScale(THREE.MathUtils.lerp(scale, targetScale, 0.15));
      meshRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group
      position={position}
      onPointerEnter={() => onClick(name, true)}
      onPointerLeave={() => onClick(name, false)}
      onClick={() => onClick(name)}
    >
      <mesh ref={meshRef} castShadow>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshStandardMaterial
          color={color}
          metalness={0.8}
          roughness={0.2}
          emissive={isHovered || isSelected ? color : '#000000'}
          emissiveIntensity={isHovered || isSelected ? 0.8 : 0.2}
        />
      </mesh>
      
      {/* Glow effect */}
      {(isHovered || isSelected) && (
        <mesh>
          <sphereGeometry args={[0.45, 24, 24]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.3}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {/* Label */}
      {(isHovered || isSelected) && (
        <Text
          position={[0, 0.6, 0]}
          fontSize={0.15}
          color="#e2e8f0"
          anchorX="center"
          anchorY="middle"
          maxWidth={2}
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {name}
        </Text>
      )}
    </group>
  );
};

// Neural Pathway - Connections between brain regions
const NeuralPathway = ({ start, end, color, opacity = 0.15 }) => {
  const lineRef = useRef();
  const [currentOpacity, setCurrentOpacity] = useState(opacity);

  useFrame(() => {
    if (lineRef.current) {
      // Subtle pulsing animation
      const time = Date.now() * 0.001;
      setCurrentOpacity(opacity + Math.sin(time) * 0.05);
    }
  });

  return (
    <line ref={lineRef}>
      <bufferGeometry attach="geometry">
        <bufferAttribute
          attach="attributes-position"
          array={new Float32Array([start.x, start.y, start.z, end.x, end.y, end.z])}
          count={2}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial 
        color={color} 
        transparent 
        opacity={currentOpacity} 
        linewidth={1.5} 
      />
    </line>
  );
};

// Auto-rotation controller component (must be inside Canvas)
const AutoRotationController = ({ brainGroupRef, orbitControlsRef, selectedRegion }) => {
  useFrame(() => {
    try {
      if (brainGroupRef.current && !selectedRegion) {
        brainGroupRef.current.rotation.y += 0.003;
      }
      if (orbitControlsRef.current && !selectedRegion) {
        orbitControlsRef.current.autoRotate = true;
      } else if (orbitControlsRef.current) {
        orbitControlsRef.current.autoRotate = false;
      }
    } catch (error) {
      console.error('Error in useFrame:', error);
    }
  });
  return null;
};

// Main Brain Visualization Component
const Brain3DVisualization = ({ entries = [] }) => {
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const orbitControlsRef = useRef();
  const brainGroupRef = useRef();

  // Process data for analytics
  const analyticsData = useMemo(() => {
    if (!entries || entries.length === 0) {
      return {
        avgScore: 'N/A',
        trend: 'N/A',
        trendDirection: 'N/A',
        volatility: 'N/A',
        consistency: 'N/A',
        mostCommonMood: 'N/A',
        totalPoints: 0,
        positiveDays: 0,
        negativeDays: 0,
        neutralDays: 0,
      };
    }

    const scores = entries.map(e => parseFloat(e.score || e.moodScore || 5));
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    const firstHalf = entries.slice(0, Math.floor(entries.length / 2));
    const secondHalf = entries.slice(Math.floor(entries.length / 2));
    const firstAvg = firstHalf.reduce((sum, d) => sum + parseFloat(d.score || d.moodScore || 5), 0) / (firstHalf.length || 1);
    const secondAvg = secondHalf.reduce((sum, d) => sum + parseFloat(d.score || d.moodScore || 5), 0) / (secondHalf.length || 1);
    const trend = secondAvg - firstAvg;

    const variance = scores.reduce((sum, score) => sum + Math.pow(score - avgScore, 2), 0) / scores.length;
    const volatility = Math.sqrt(variance);

    const moodCounts = {};
    entries.forEach(d => {
      const mood = d.mood || 'neutral';
      moodCounts[mood] = (moodCounts[mood] || 0) + 1;
    });
    const mostCommonMood = Object.entries(moodCounts)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'neutral';

    const positiveDays = entries.filter(e => (e.score || e.moodScore || 5) >= 7).length;
    const negativeDays = entries.filter(e => (e.score || e.moodScore || 5) <= 3).length;
    const neutralDays = entries.filter(e => (e.score || e.moodScore || 5) > 3 && (e.score || e.moodScore || 5) < 7).length;

    return {
      avgScore: avgScore.toFixed(1),
      trend: trend.toFixed(2),
      trendDirection: trend > 0.5 ? 'Improving' : trend < -0.5 ? 'Declining' : 'Stable',
      volatility: volatility.toFixed(2),
      consistency: volatility < 1.5 ? 'High' : volatility < 2.5 ? 'Medium' : 'Low',
      mostCommonMood,
      totalPoints: entries.length,
      positiveDays,
      negativeDays,
      neutralDays,
    };
  }, [entries]);

  // Define brain regions with anatomically accurate positions
  const regions = useMemo(() => [
    {
      name: 'Prefrontal Cortex',
      position: new THREE.Vector3(0, 1.5, 1.8),
      color: '#6366f1',
      description: 'Overall mood regulation and emotional control.',
      value: analyticsData.avgScore,
      details: `Average mood score: ${analyticsData.avgScore}/10`,
      brainArea: 'Frontal Lobe'
    },
    {
      name: 'Amygdala',
      position: new THREE.Vector3(-1.2, 0.2, 0.5),
      color: analyticsData.trendDirection === 'Improving' ? '#10b981' : analyticsData.trendDirection === 'Declining' ? '#ef4444' : '#94a3b8',
      description: 'Emotional processing and mood trend analysis.',
      value: analyticsData.trendDirection,
      details: analyticsData.trend === 'N/A' ? 'No trend data available' : `Trend: ${analyticsData.trend} points (${analyticsData.trendDirection})`,
      brainArea: 'Temporal Lobe'
    },
    {
      name: 'Hippocampus',
      position: new THREE.Vector3(1.2, 0.2, 0.5),
      color: analyticsData.consistency === 'High' ? '#4ade80' : analyticsData.consistency === 'Medium' ? '#f97316' : '#ef4444',
      description: 'Memory and mood stability tracking.',
      value: analyticsData.consistency,
      details: `Mood stability: ${analyticsData.consistency} (Volatility: ${analyticsData.volatility})`,
      brainArea: 'Temporal Lobe'
    },
    {
      name: 'Dopamine Pathway',
      position: new THREE.Vector3(0, 1.8, 0),
      color: '#fbbf24',
      description: 'Positive emotions and reward processing.',
      value: `${analyticsData.positiveDays} days`,
      details: `Positive days: ${analyticsData.positiveDays} (${analyticsData.totalPoints > 0 ? ((analyticsData.positiveDays / analyticsData.totalPoints) * 100).toFixed(0) : 0}%)`,
      brainArea: 'Midbrain'
    },
    {
      name: 'Stress Response',
      position: new THREE.Vector3(0, -1.2, 0.8),
      color: '#dc2626',
      description: 'Negative emotions and stress indicators.',
      value: `${analyticsData.negativeDays} days`,
      details: `Challenging days: ${analyticsData.negativeDays} (${analyticsData.totalPoints > 0 ? ((analyticsData.negativeDays / analyticsData.totalPoints) * 100).toFixed(0) : 0}%)`,
      brainArea: 'Limbic System'
    },
    {
      name: 'Default Mode',
      position: new THREE.Vector3(0, 0.5, -1.5),
      color: '#a78bfa',
      description: 'Dominant mood patterns and baseline state.',
      value: analyticsData.mostCommonMood,
      details: `Most frequent mood: ${analyticsData.mostCommonMood}`,
      brainArea: 'Parietal Lobe'
    },
    {
      name: 'Emotional Balance',
      position: new THREE.Vector3(0, -0.8, -1.2),
      color: '#6b7280',
      description: 'Neutral emotional state and balance.',
      value: `${analyticsData.neutralDays} days`,
      details: `Balanced days: ${analyticsData.neutralDays} (${analyticsData.totalPoints > 0 ? ((analyticsData.neutralDays / analyticsData.totalPoints) * 100).toFixed(0) : 0}%)`,
      brainArea: 'Occipital Lobe'
    },
  ], [analyticsData]);

  const handleRegionClick = (name, isHover = false) => {
    if (isHover) {
      setHoveredRegion(name);
    } else {
      setHoveredRegion(null);
      setSelectedRegion(prev => (prev === name ? null : name));
    }
  };

  const selectedRegionData = selectedRegion ? regions.find(r => r.name === selectedRegion) : null;

  return (
    <div style={{
      width: '100%',
      height: '700px',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      borderRadius: '16px',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid #334155',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
    }}>
      {/* Analytics Panel - Left Side */}
      <div style={{
        position: 'absolute',
        top: '24px',
        left: '24px',
        zIndex: 10,
        background: 'rgba(15, 23, 42, 0.98)',
        backdropFilter: 'blur(20px)',
        padding: '24px 28px',
        borderRadius: '16px',
        border: '1px solid rgba(99, 102, 241, 0.4)',
        minWidth: '300px',
        maxWidth: '320px',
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
          🧠 Brain Analytics
        </div>

        {selectedRegionData ? (
          <>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Brain Region
              </div>
              <div style={{ color: selectedRegionData.color, fontSize: '22px', fontWeight: 700, lineHeight: 1 }}>
                {selectedRegionData.name}
              </div>
              <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px' }}>
                {selectedRegionData.brainArea}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Value
              </div>
              <div style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: 600 }}>
                {selectedRegionData.value}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Function
              </div>
              <div style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>
                {selectedRegionData.description}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Analysis
              </div>
              <div style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.6' }}>
                {selectedRegionData.details}
              </div>
            </div>
            <button
              onClick={() => setSelectedRegion(null)}
              style={{
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: 'white',
                padding: '10px 15px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                marginTop: '10px',
                width: '100%',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              Close Details
            </button>
          </>
        ) : (
          <>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Total Entries
              </div>
              <div style={{ color: '#f1f5f9', fontSize: '24px', fontWeight: 700 }}>
                {analyticsData.totalPoints}
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Average Mood Score
              </div>
              <div style={{ color: '#10b981', fontSize: '24px', fontWeight: 700 }}>
                {analyticsData.avgScore}/10
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500 }}>
                Dominant Mood
              </div>
              <div style={{ color: '#a78bfa', fontSize: '18px', fontWeight: 600, textTransform: 'capitalize' }}>
                {analyticsData.mostCommonMood}
              </div>
            </div>
            <div style={{ 
              color: '#94a3b8', 
              fontSize: '12px', 
              marginTop: '20px',
              padding: '12px',
              background: 'rgba(99, 102, 241, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(99, 102, 241, 0.2)'
            }}>
              Click on brain regions to explore detailed neuro-analytics about your mood patterns.
            </div>
          </>
        )}
      </div>

      {/* Legend Panel - Right Side */}
      <div style={{
        position: 'absolute',
        top: '24px',
        right: '24px',
        zIndex: 10,
        background: 'rgba(15, 23, 42, 0.98)',
        backdropFilter: 'blur(20px)',
        padding: '20px 24px',
        borderRadius: '16px',
        border: '1px solid rgba(99, 102, 241, 0.4)',
        minWidth: '200px',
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
          Brain Regions
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {regions.map((region, index) => (
            <div 
              key={index} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                background: selectedRegion === region.name ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                transition: 'background 0.2s'
              }}
              onClick={() => setSelectedRegion(selectedRegion === region.name ? null : region.name)}
            >
              <div style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: region.color,
                boxShadow: `0 0 10px ${region.color}40`
              }} />
              <span style={{ 
                color: selectedRegion === region.name ? '#93c5fd' : '#cbd5e1', 
                fontSize: '13px',
                fontWeight: selectedRegion === region.name ? 600 : 400
              }}>
                {region.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <Suspense fallback={null}>
          {/* Professional lighting setup */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight position={[-5, 5, -5]} intensity={0.8} />
          <pointLight position={[0, 10, 0]} intensity={0.7} color="#6366f1" />
          <pointLight position={[0, -5, 5]} intensity={0.5} color="#8b5cf6" />

          <group ref={brainGroupRef}>
            {/* Left Brain Hemisphere */}
            <BrainHemisphere 
              side="left" 
              position={[-0.3, 0, 0]} 
              rotation={[0, 0, 0]} 
            />
            
            {/* Right Brain Hemisphere */}
            <BrainHemisphere 
              side="right" 
              position={[0.3, 0, 0]} 
              rotation={[0, 0, 0]} 
            />

            {/* Corpus Callosum - connection between hemispheres */}
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.4, 2, 1.5]} />
              <meshStandardMaterial
                color="#4a5568"
                metalness={0.3}
                roughness={0.7}
              />
            </mesh>

            {/* Brain Regions */}
            {regions.map((region, index) => (
              <BrainRegion
                key={index}
                position={region.position}
                color={region.color}
                name={region.name}
                value={region.value}
                description={region.description}
                onClick={handleRegionClick}
                isHovered={hoveredRegion === region.name}
                isSelected={selectedRegion === region.name}
              />
            ))}

            {/* Neural Pathways - connect regions */}
            {regions.map((region, i) => (
              regions.slice(i + 1).map((otherRegion, j) => {
                return (
                  <NeuralPathway
                    key={`${i}-${i + j + 1}`}
                    start={region.position}
                    end={otherRegion.position}
                    color="#6366f1"
                    opacity={0.1}
                  />
                );
              })
            ))}
          </group>

          {/* Auto-rotation controller */}
          <AutoRotationController 
            brainGroupRef={brainGroupRef}
            orbitControlsRef={orbitControlsRef}
            selectedRegion={selectedRegion}
          />

          {/* Camera Controls */}
          <OrbitControls
            ref={orbitControlsRef}
            enableZoom={true}
            enablePan={true}
            enableRotate={true}
            minDistance={6}
            maxDistance={20}
            autoRotate={!selectedRegion}
            autoRotateSpeed={0.3}
            dampingFactor={0.05}
            enableDamping
          />
        </Suspense>
      </Canvas>

      {/* Instructions */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(15, 23, 42, 0.98)',
        backdropFilter: 'blur(20px)',
        padding: '12px 20px',
        borderRadius: '10px',
        border: '1px solid rgba(99, 102, 241, 0.4)',
        color: '#94a3b8',
        fontSize: '12px',
        textAlign: 'center',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        gap: '16px',
        alignItems: 'center'
      }}>
        <span style={{ color: '#cbd5e1' }}>🖱️ Click regions for details</span>
        <span style={{ color: '#64748b' }}>•</span>
        <span style={{ color: '#cbd5e1' }}>🔄 Drag to rotate</span>
        <span style={{ color: '#64748b' }}>•</span>
        <span style={{ color: '#cbd5e1' }}>🔍 Scroll to zoom</span>
      </div>
    </div>
  );
};

// Main Export Component
const Professional3DAnalytics = ({ entries = [] }) => {
  return <Brain3DVisualization entries={entries} />;
};

export default Professional3DAnalytics;
