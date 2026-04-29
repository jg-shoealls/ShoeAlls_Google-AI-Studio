import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Html } from '@react-three/drei';
import * as THREE from 'three';

// --- Mock Data Generation ---
interface DataPoint {
  position: [number, number, number];
  color: string;
  disease: string;
}

const generateCluster = (
  count: number,
  centerX: number,
  centerY: number,
  centerZ: number,
  spread: number,
  color: string,
  disease: string
): DataPoint[] => {
  return Array.from({ length: count }).map(() => ({
    position: [
      centerX + (Math.random() - 0.5) * spread,
      centerY + (Math.random() - 0.5) * spread,
      centerZ + (Math.random() - 0.5) * spread,
    ],
    color,
    disease,
  }));
};

const ScatterPlot = () => {
  const points = useMemo(() => {
    const normal = generateCluster(150, 10, 10, 10, 15, '#10b981', '정상 보행'); // Green
    const parkinsons = generateCluster(100, 80, 50, 60, 20, '#8b5cf6', '파킨슨병 의심'); // Purple
    const fallRisk = generateCluster(100, 30, 40, 85, 20, '#ef4444', '낙상 고위험'); // Red
    const jointIssue = generateCluster(100, 25, 85, 40, 20, '#f59e0b', '관절염/골반 비대칭'); // Orange
    return [...normal, ...parkinsons, ...fallRisk, ...jointIssue];
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002; // Slowly rotate the entire plot
    }
  });

  return (
    <group ref={groupRef} position={[-50, -50, -50]}> {/* Center the 0-100 grid */}
      {/* Points */}
      {points.map((point, i) => (
        <mesh key={i} position={point.position}>
          <sphereGeometry args={[1.5, 16, 16]} />
          <meshStandardMaterial color={point.color} roughness={0.4} metalness={0.1} />
        </mesh>
      ))}

      {/* Axes */}
      <axesHelper args={[120]} />
      
      {/* Axis Labels */}
      <Text position={[110, -5, 0]} fontSize={6} color="#ef4444" anchorX="center" anchorY="middle">
        X: 앞뒤 기울기 이상 (Pitch)
      </Text>
      <Text position={[0, 110, 0]} fontSize={6} color="#10b981" anchorX="center" anchorY="middle">
        Y: 수평 회전 비대칭 (Yaw)
      </Text>
      <Text position={[0, -5, 110]} fontSize={6} color="#3b82f6" anchorX="center" anchorY="middle">
        Z: 좌우 무너짐 (Roll)
      </Text>

      {/* Grid Helpers */}
      <gridHelper args={[100, 10, '#e2e8f0', '#f1f5f9']} position={[50, 0, 50]} />
    </group>
  );
};

export default function DiseaseDistribution3D() {
  const [hoveredDisease, setHoveredDisease] = useState<string | null>(null);

  return (
    <div className="w-full h-[600px] bg-slate-50 dark:bg-slate-900/50 rounded-3xl overflow-hidden relative border border-slate-200 dark:border-slate-800 shadow-inner">
      <Canvas camera={{ position: [120, 100, 150], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[50, 100, 50]} intensity={1} castShadow />
        <ScatterPlot />
        <OrbitControls enableZoom={true} autoRotate={false} />
      </Canvas>

      {/* Legend Overlay */}
      <div className="absolute top-6 left-6 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg pointer-events-auto">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">3차원 질병 분포도</h3>
        <div className="space-y-3">
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onMouseEnter={() => setHoveredDisease('정상 보행')}
            onMouseLeave={() => setHoveredDisease(null)}
          >
            <div className="w-4 h-4 rounded-full bg-emerald-500 shadow-sm" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">정상 보행</span>
          </div>
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onMouseEnter={() => setHoveredDisease('파킨슨병 의심')}
            onMouseLeave={() => setHoveredDisease(null)}
          >
            <div className="w-4 h-4 rounded-full bg-purple-500 shadow-sm" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">파킨슨병 의심 (X축 발끌림 뚜렷)</span>
          </div>
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onMouseEnter={() => setHoveredDisease('낙상 고위험')}
            onMouseLeave={() => setHoveredDisease(null)}
          >
            <div className="w-4 h-4 rounded-full bg-red-500 shadow-sm" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">낙상 고위험 (Z축 발목 불안정)</span>
          </div>
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onMouseEnter={() => setHoveredDisease('관절염/골반 비대칭')}
            onMouseLeave={() => setHoveredDisease(null)}
          >
            <div className="w-4 h-4 rounded-full bg-amber-500 shadow-sm" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">관절염/골반 비대칭 (Y축 회전 이상)</span>
          </div>
        </div>
      </div>

      {/* Axis Info Overlay */}
      <div className="absolute bottom-6 right-6 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg max-w-xs">
        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">축(Axes) 설명</h4>
        <ul className="text-xs space-y-2 text-slate-700 dark:text-slate-300">
          <li><strong className="text-red-500">X축 (Pitch):</strong> 앞뒤 기울기 이상도 (값이 클수록 발끌림 심함)</li>
          <li><strong className="text-green-500">Y축 (Yaw):</strong> 수평 회전 비대칭도 (값이 클수록 팔자/안짱걸음 심함)</li>
          <li><strong className="text-blue-500">Z축 (Roll):</strong> 좌우 무너짐 변동성 (값이 클수록 발목 불안정)</li>
        </ul>
      </div>
    </div>
  );
}
