import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { evaluateJourneyCycle } from "./sceneCurve";

/**
 * Restrained geometric electric-scooter energy capsule traveling along the route ribbon,
 * pausing smoothly at the mid-route charging node before continuing to destination.
 */
export function EnergyMarker({
  curve,
  reducedMotion,
}: {
  curve: THREE.CatmullRomCurve3;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const posTmp = useMemo(() => new THREE.Vector3(), []);
  const lookTmp = useMemo(() => new THREE.Vector3(), []);

  const geos = useMemo(() => {
    return {
      chassis: new THREE.CapsuleGeometry(0.11, 0.24, 8, 16),
      collar: new THREE.TorusGeometry(0.14, 0.024, 8, 24),
    };
  }, []);

  useEffect(() => {
    return () => {
      geos.chassis.dispose();
      geos.collar.dispose();
    };
  }, [geos]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = reducedMotion ? 0.38 : evaluateJourneyCycle(state.clock.elapsedTime).t;
    curve.getPointAt(t, posTmp);
    curve.getPointAt(Math.min(1, t + 0.02), lookTmp);

    groupRef.current.position.set(posTmp.x, posTmp.y + 0.16, posTmp.z);
    groupRef.current.lookAt(lookTmp.x, lookTmp.y + 0.16, lookTmp.z);
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geos.chassis} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#F7F8FF" roughness={0.3} metalness={0.22} />
      </mesh>
      <mesh geometry={geos.collar} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <meshStandardMaterial
          color="#D7FF00"
          emissive="#D7FF00"
          emissiveIntensity={0.35}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
