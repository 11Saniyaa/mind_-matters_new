import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Stars } from '@react-three/drei';
import MoodSphere3D from './MoodSphere3D';

const MoodVisualization3D = ({ mood, moodScore, entries = [] }) => {
  // Calculate average mood score from entries
  const avgMoodScore = entries.length > 0
    ? entries.reduce((sum, entry) => sum + (entry.moodScore || 5), 0) / entries.length
    : moodScore || 5;

  return (
    <div style={{ width: '100%', height: '400px', background: 'transparent' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <MoodSphere3D mood={mood} moodScore={avgMoodScore} size={1.5} />
          
          <OrbitControls
            enableZoom={true}
            enablePan={false}
            enableRotate={true}
            minDistance={3}
            maxDistance={8}
            autoRotate
            autoRotateSpeed={0.5}
          />
          
          <Stars radius={100} depth={50} count={5000} factor={4} fade speed={1} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default MoodVisualization3D;

