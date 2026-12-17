import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { terrainHeight } from "./sceneCurve";

/**
 * Minimal architectural dark charcoal topographic terrain with crisp contour grid lines.
 * Matte PBR finish, zero neon glow, zero real-time shadow overhead.
 */
export function RouteLandscape() {
  const { terrainGeo, wireGeo, baseGeo } = useMemo(() => {
    const size = 9.2;
    const segs = 44;
    const plane = new THREE.PlaneGeometry(size, size, segs, segs);
    plane.rotateX(-Math.PI / 2);

    const pos = plane.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Softly taper edges into a clean architectural slab
      const edge = Math.max(Math.abs(x), Math.abs(z)) / (size / 2);
      const taper = edge > 0.82 ? Math.max(0, 1 - (edge - 0.82) / 0.18) : 1;
      pos.setY(i, terrainHeight(x, z) * taper);
    }
    plane.computeVertexNormals();

    // Subtle elevation wireframe slightly above the matte terrain
    const wire = plane.clone();
    const wPos = wire.attributes.position;
    for (let i = 0; i < wPos.count; i++) {
      wPos.setY(i, wPos.getY(i) + 0.008);
    }

    // Architectural charcoal plinth base underneath the terrain
    const base = new THREE.BoxGeometry(size, 0.36, size);
    return { terrainGeo: plane, wireGeo: wire, baseGeo: base };
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      wireGeo.dispose();
      baseGeo.dispose();
    };
  }, [terrainGeo, wireGeo, baseGeo]);

  return (
    <group>
      <mesh geometry={terrainGeo}>
        <meshStandardMaterial color="#232323" roughness={0.92} metalness={0.06} />
      </mesh>
      <mesh geometry={wireGeo}>
        <meshBasicMaterial color="#363636" wireframe transparent opacity={0.42} />
      </mesh>
      <mesh geometry={baseGeo} position={[0, -0.22, 0]}>
        <meshStandardMaterial color="#1E1E1E" roughness={0.95} metalness={0.05} />
      </mesh>
    </group>
  );
}
