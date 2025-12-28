import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

const MoodSphere3D = ({ mood, moodScore = 5, size = 1.5 }) => {
  const meshRef = useRef();
  
  // Color mapping based on mood
  const moodColors = {
    'happy': '#fbbf24',      // Yellow/Gold
    'sad': '#3b82f6',         // Blue
    'anxious': '#ef4444',     // Red
    'calm': '#10b981',        // Green
    'excited': '#f97316',     // Orange
    'tired': '#6366f1',       // Indigo
    'angry': '#dc2626',       // Dark Red
    'neutral': '#94a3b8'      // Gray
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

  const color = getColor();
  
  // Animate rotation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Sphere ref={meshRef} args={[size, 64, 64]} scale={1}>
      <MeshDistortMaterial
        color={color}
        attach="material"
        distort={0.3}
        speed={2}
        roughness={0.1}
        metalness={0.8}
        transparent
        opacity={0.9}
      />
    </Sphere>
  );
};

export default MoodSphere3D;

