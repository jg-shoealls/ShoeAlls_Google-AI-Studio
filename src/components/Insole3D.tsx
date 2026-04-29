import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html } from '@react-three/drei';
import * as THREE from 'three';

interface Insole3DProps {
  isConnected: boolean;
  pressureL: number;
  pressureR: number;
}

const InsoleModel = ({ isConnected, pressureL, pressureR }: Insole3DProps) => {
  const meshRef = useRef<THREE.Group>(null);

  // Procedural Shoe Shape
  const shoeShape = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -1.5); // Heel center
    shape.bezierCurveTo(0.4, -1.5, 0.4, -0.5, 0.3, -0.2); // Outer heel to mid
    shape.bezierCurveTo(0.2, 0.1, 0.5, 0.8, 0.4, 1.5); // Mid to outer forefoot
    shape.bezierCurveTo(0.2, 1.8, -0.2, 1.8, -0.4, 1.5); // Toe
    shape.bezierCurveTo(-0.5, 0.8, -0.2, 0.1, -0.3, -0.2); // Inner forefoot to mid
    shape.bezierCurveTo(-0.4, -0.5, -0.4, -1.5, 0, -1.5); // Mid to inner heel
    return shape;
  }, []);

  const soleSettings = { depth: 0.15, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 };
  const upperSettings = { depth: 0.7, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: 0.08, bevelThickness: 0.3 };

  useFrame((state) => {
    if (meshRef.current) {
      if (isConnected) {
        const time = state.clock.getElapsedTime();
        
        // 1. Z-axis Rotation (Roll)
        // 압력 차이에 따라 좌우로 기울어짐
        const targetRoll = ((pressureL - pressureR) / 100) * 0.4;
        
        // 2. X-axis Rotation (Pitch)
        // 정상적인 보행(Heel-to-Toe) 시뮬레이션
        const targetPitch = Math.sin(time * 4) * 0.25;

        // 3. Y-axis Rotation (Yaw)
        // 약간의 팔자걸음 시뮬레이션
        const targetYaw = Math.sin(time * 2) * 0.1;

        meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRoll, 0.1);
        meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetPitch, 0.1);
        meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetYaw, 0.1);
      } else {
        meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, 0, 0.05);
        meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, 0, 0.05);
        meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, 0, 0.05);
      }
    }
  });

  return (
    <group>
      {/* 3D Axes Helper (X: Red, Y: Green, Z: Blue) */}
      <axesHelper args={[2.5]} />
      
      <group ref={meshRef} position={[0, 0.3, 0]}>
        {/* Sole - White for contrast */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <extrudeGeometry args={[shoeShape, soleSettings]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
        
        {/* Upper - Vibrant Yellow `#facc15` */}
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <extrudeGeometry args={[shoeShape, upperSettings]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>

        {/* Ankle Hole / Collar lining - Dark contrasting color */}
        <mesh position={[0, 0.83, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.35, 0.1, 32]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Mock Laces - Bright White to pop against the yellow */}
        <mesh position={[0, 0.75, 0.2]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.05, 0.8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.76, 0.2]} rotation={[0.2, 0, 0]}>
           {/* Detailed cross laces */}
           <group position={[0,0,0]}>
              <mesh position={[0, 0, -0.2]} rotation={[0, 0.2, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4]}/><meshStandardMaterial color="#ffffff" /></mesh>
              <mesh position={[0, 0, 0]} rotation={[0, -0.2, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4]}/><meshStandardMaterial color="#ffffff" /></mesh>
              <mesh position={[0, 0, 0.2]} rotation={[0, 0.2, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4]}/><meshStandardMaterial color="#ffffff" /></mesh>
           </group>
        </mesh>

        {/* Side Cream/White Accents */}
        <mesh position={[-0.46, 0.4, 0.2]} rotation={[0, 0, 0.1]} castShadow>
          <boxGeometry args={[0.04, 0.3, 0.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
        <mesh position={[0.46, 0.4, 0.2]} rotation={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[0.04, 0.3, 0.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>

        {/* Heel Pressure Glow */}
        <mesh position={[0, -0.02, -1.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.35, 32]} />
          <meshBasicMaterial color={isConnected ? "#f43f5e" : "#cbd5e1"} transparent opacity={0.7} />
        </mesh>
        
        {/* Toe Pressure Glow */}
        <mesh position={[0, -0.02, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.4, 32]} />
          <meshBasicMaterial color={isConnected ? "#10b981" : "#cbd5e1"} transparent opacity={0.7} />
        </mesh>
      </group>
    </group>
  );
};

export default function Insole3D({ isConnected, pressureL, pressureR }: Insole3DProps) {
  return (
    <div className="w-full h-full min-h-[350px] bg-slate-50 dark:bg-slate-900/50 rounded-2xl overflow-hidden relative border border-slate-200 dark:border-slate-800">
      <Canvas camera={{ position: [3.5, 2.5, 4], fov: 40 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
        <InsoleModel isConnected={isConnected} pressureL={pressureL} pressureR={pressureR} />
        <OrbitControls enableZoom={true} autoRotate={!isConnected} autoRotateSpeed={1.5} maxPolarAngle={Math.PI / 2 + 0.1} />
        <ContactShadows position={[0, -0.5, 0]} opacity={0.6} scale={12} blur={2.5} far={4} color="#000000" />
        <Environment preset="city" />
      </Canvas>
      
      {/* UI Overlay for Medical Context */}
      <div className="absolute bottom-4 right-4 left-4 md:left-auto max-w-full md:max-w-[320px] flex flex-col gap-2 pointer-events-none">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm pointer-events-auto hover:bg-white/95 dark:hover:bg-slate-800/95 transition-colors">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">3차원 보행 생체역학 지표</h4>
          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-start gap-2">
              <div className="w-2.5 h-2.5 rounded-sm bg-red-500 mt-1 shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">X축 (Pitch) : 앞뒤 기울기</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">진폭 감소 시 <span className="text-rose-500 font-semibold">파킨슨병, 족하수</span> 의심</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2.5 h-2.5 rounded-sm bg-blue-500 mt-1 shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Z축 (Roll) : 좌우 무너짐</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">비대칭 시 <span className="text-rose-500 font-semibold">발목 불안정성, 평발</span> 의심</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2.5 h-2.5 rounded-sm bg-green-500 mt-1 shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Y축 (Yaw) : 발끝 방향</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">과도할 시 <span className="text-rose-500 font-semibold">팔자/안짱걸음, 골반 비대칭</span> 의심</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
