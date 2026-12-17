import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { evaluateJourneyCycle } from "./sceneCurve";

/**
 * Dual-layer route ribbon: charcoal roadbed + animated Electric Lime progress ribbon.
 * Uses setDrawRange for smooth, zero-allocation route reveal.
 */
export function RouteRibbon({
  curve,
  reducedMotion,
}: {
  curve: THREE.CatmullRomCurve3;
  reducedMotion: boolean;
}) {
  const limeGeoRef = useRef<THREE.TubeGeometry>(null);

  const { roadGeo, limeGeo, totalIndices } = useMemo(() => {
    const road = new THREE.TubeGeometry(curve, 96, 0.085, 8, false);
    const lime = new THREE.TubeGeometry(curve, 96, 0.048, 8, false);
    const count = lime.index ? lime.index.count : lime.attributes.position.count;
    return { roadGeo: road, limeGeo: lime, totalIndices: count };
  }, [curve]);

  useEffect(() => {
    if (reducedMotion) {
      limeGeo.setDrawRange(0, totalIndices);
    }
    return () => {
      roadGeo.dispose();
      limeGeo.dispose();
    };
  }, [roadGeo, limeGeo, totalIndices, reducedMotion]);

  useFrame((state) => {
    if (reducedMotion || !limeGeoRef.current) return;
    const { revealT } = evaluateJourneyCycle(state.clock.elapsedTime);
    // Align draw count to triangle multiples (3 indices)
    const count = Math.floor((totalIndices * revealT) / 3) * 3;
    limeGeoRef.current.setDrawRange(0, count);
  });

  return (
    <group>
      {/* Matte charcoal roadbed */}
      <mesh geometry={roadGeo} position={[0, -0.02, 0]}>
        <meshStandardMaterial color="#353535" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* Luminous non-glowing Electric Lime route highlight */}
      <mesh>
        <primitive object={limeGeo} ref={limeGeoRef} attach="geometry" />
        <meshStandardMaterial
          color="#D7FF00"
          emissive="#D7FF00"
          emissiveIntensity={0.28}
          roughness={0.35}
          metalness={0.05}
        />
      </mesh>
    </group>
  );
}
