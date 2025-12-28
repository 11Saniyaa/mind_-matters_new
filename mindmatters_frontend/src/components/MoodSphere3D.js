import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

const MoodSphere3D = ({ mood, moodScore = 5, size = 1.5 }) => {
  const meshRef = useRef();
  
  // Enhanced color mapping with gradients
  const moodColors = {
    'happy': { primary: '#fbbf24', secondary: '#f59e0b', glow: '#fef3c7' },
    'sad': { primary: '#3b82f6', secondary: '#2563eb', glow: '#dbeafe' },
    'anxious': { primary: '#ef4444', secondary: '#dc2626', glow: '#fee2e2' },
    'calm': { primary: '#10b981', secondary: '#059669', glow: '#d1fae5' },
    'excited': { primary: '#f97316', secondary: '#ea580c', glow: '#fed7aa' },
    'tired': { primary: '#6366f1', secondary: '#4f46e5', glow: '#e0e7ff' },
    'angry': { primary: '#dc2626', secondary: '#b91c1c', glow: '#fee2e2' },
    'neutral': { primary: '#94a3b8', secondary: '#64748b', glow: '#f1f5f9' }
  };

  // Get color based on mood or mood score
  const getColor = () => {
    if (mood && moodColors[mood.toLowerCase()]) {
      return moodColors[mood.toLowerCase()];
    }
    // Fallback to mood score (1-10 scale)
    const normalizedScore = Math.max(1, Math.min(10, moodScore));
    if (normalizedScore >= 8) return moodColors.happy;
    if (normalizedScore >= 6) return moodColors.calm;
    if (normalizedScore >= 4) return moodColors.neutral;
    if (normalizedScore >= 2) return moodColors.sad;
    return moodColors.anxious;
  };

  const colors = getColor();
  
  // Animate rotation with smooth easing
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.25;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Main sphere with enhanced material */}
      <Sphere args={[size, 128, 128]}>
        <MeshDistortMaterial
          color={colors.primary}
          attach="material"
          distort={0.4}
          speed={1.5}
          roughness={0.2}
          metalness={0.9}
          transparent
          opacity={0.95}
          emissive={colors.glow}
          emissiveIntensity={0.3}
        />
      </Sphere>
      
      {/* Outer glow sphere */}
      <Sphere args={[size * 1.15, 64, 64]}>
        <meshBasicMaterial
          color={colors.glow}
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </Sphere>
      
      {/* Inner glow for depth */}
      <Sphere args={[size * 0.7, 64, 64]}>
        <meshBasicMaterial
          color={colors.secondary}
          transparent
          opacity={0.4}
          side={THREE.BackSide}
        />
      </Sphere>
    </group>
  );
};

export default MoodSphere3D;
