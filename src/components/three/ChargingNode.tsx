import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CHARGER_T, evaluateJourneyCycle } from "./sceneCurve";

/**
 * Architectural origin marker, mid-route charging station pylon, destination pin,
 * and minimal 3D battery-cell column synced to the journey cycle.
 */
export function ChargingNode({
  curve,
  reducedMotion,
}: {
  curve: THREE.CatmullRomCurve3;
  reducedMotion: boolean;
}) {
  const chargerBarRef = useRef<THREE.Mesh>(null);
  const destRingRef = useRef<THREE.Mesh>(null);
  const batteryFillRef = useRef<THREE.Mesh>(null);

  const { originPos, chargerPos, destPos } = useMemo(() => {
    return {
      originPos: curve.getPointAt(0),
      chargerPos: curve.getPointAt(CHARGER_T),
      destPos: curve.getPointAt(1),
    };
  }, [curve]);

  const geos = useMemo(() => {
    return {
      pad: new THREE.CylinderGeometry(0.28, 0.32, 0.06, 24),
      ring: new THREE.TorusGeometry(0.26, 0.032, 10, 28),
      pinStem: new THREE.CylinderGeometry(0.035, 0.035, 0.52, 12),
      pinHead: new THREE.SphereGeometry(0.11, 16, 16),
      pylonBody: new THREE.BoxGeometry(0.24, 0.68, 0.16),
      pylonBar: new THREE.BoxGeometry(0.06, 0.42, 0.04),
      battShell: new THREE.BoxGeometry(0.42, 1.35, 0.24),
      battCap: new THREE.BoxGeometry(0.18, 0.09, 0.14),
      battFill: new THREE.BoxGeometry(0.32, 1.18, 0.16),
      reserveNotch: new THREE.BoxGeometry(0.45, 0.04, 0.26),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  useFrame((state) => {
    const cycle = reducedMotion
      ? { isCharging: false, arrived: false, soc: 58 }
      : evaluateJourneyCycle(state.clock.elapsedTime);

    if (chargerBarRef.current) {
      const mat = chargerBarRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = cycle.isCharging ? 0.65 : 0.22;
    }

    if (destRingRef.current) {
      const targetScale = cycle.arrived ? 1.24 : 1.0;
      destRingRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }

    if (batteryFillRef.current) {
      const frac = Math.max(0.12, Math.min(1, cycle.soc / 100));
      batteryFillRef.current.scale.y = THREE.MathUtils.lerp(
        batteryFillRef.current.scale.y,
        frac,
        0.12,
      );
      batteryFillRef.current.position.y = -0.59 + (1.18 * batteryFillRef.current.scale.y) / 2;
    }
  });

  return (
    <group>
      {/* Origin Marker — Electric Cyan architectural beacon */}
      <group position={[originPos.x, originPos.y - 0.05, originPos.z]}>
        <mesh geometry={geos.pad}>
          <meshStandardMaterial color="#2D2D2D" roughness={0.75} metalness={0.12} />
        </mesh>
        <mesh geometry={geos.ring} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <meshStandardMaterial
            color="#00C8FF"
            emissive="#00C8FF"
            emissiveIntensity={0.22}
            roughness={0.4}
          />
        </mesh>
        <mesh geometry={geos.pinStem} position={[0, 0.28, 0]}>
          <meshStandardMaterial color="#3D3D3D" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh geometry={geos.pinHead} position={[0, 0.56, 0]}>
          <meshStandardMaterial color="#00C8FF" roughness={0.35} metalness={0.1} />
        </mesh>
      </group>

      {/* Mid-route Charging Station Structure — Architectural charcoal monolith + Neon Mint bar */}
      <group position={[chargerPos.x + 0.36, chargerPos.y - 0.06, chargerPos.z + 0.36]}>
        <mesh geometry={geos.pad}>
          <meshStandardMaterial color="#2A2A2A" roughness={0.8} metalness={0.1} />
        </mesh>
        <mesh geometry={geos.pylonBody} position={[0, 0.36, 0]} rotation={[0, -Math.PI / 4, 0]}>
          <meshStandardMaterial color="#303030" roughness={0.55} metalness={0.18} />
        </mesh>
        <mesh
          ref={chargerBarRef}
          geometry={geos.pylonBar}
          position={[-0.08, 0.38, 0.08]}
          rotation={[0, -Math.PI / 4, 0]}
        >
          <meshStandardMaterial
            color="#00E6A8"
            emissive="#00E6A8"
            emissiveIntensity={0.25}
            roughness={0.35}
          />
        </mesh>
      </group>

      {/* Destination Marker — Hot Pink architectural beacon that emphasizes on arrival */}
      <group position={[destPos.x, destPos.y - 0.05, destPos.z]}>
        <mesh geometry={geos.pad}>
          <meshStandardMaterial color="#2D2D2D" roughness={0.75} metalness={0.12} />
        </mesh>
        <mesh
          ref={destRingRef}
          geometry={geos.ring}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0.04, 0]}
        >
          <meshStandardMaterial
            color="#FF3D81"
            emissive="#FF3D81"
            emissiveIntensity={0.24}
            roughness={0.4}
          />
        </mesh>
        <mesh geometry={geos.pinStem} position={[0, 0.28, 0]}>
          <meshStandardMaterial color="#3D3D3D" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh geometry={geos.pinHead} position={[0, 0.56, 0]}>
          <meshStandardMaterial color="#FF3D81" roughness={0.35} metalness={0.1} />
        </mesh>
      </group>

      {/* Minimal Architectural Battery-Cell Column beside the terrain */}
      <group position={[-3.35, 0.72, -2.55]} rotation={[0, Math.PI / 6, 0]}>
        <mesh geometry={geos.battShell}>
          <meshStandardMaterial
            color="#292929"
            transparent
            opacity={0.52}
            roughness={0.4}
            metalness={0.15}
          />
        </mesh>
        <mesh geometry={geos.battCap} position={[0, 0.72, 0]}>
          <meshStandardMaterial color="#4A4A4A" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh ref={batteryFillRef} geometry={geos.battFill} position={[0, -0.1, 0]}>
          <meshStandardMaterial
            color="#D7FF00"
            emissive="#D7FF00"
            emissiveIntensity={0.22}
            roughness={0.35}
          />
        </mesh>
        {/* 15% safety reserve threshold marker */}
        <mesh geometry={geos.reserveNotch} position={[0, -0.42, 0]}>
          <meshStandardMaterial color="#FF8A00" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
