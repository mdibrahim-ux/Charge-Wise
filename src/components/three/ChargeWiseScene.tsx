import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { ChargingNode } from "./ChargingNode";
import { ChargeWiseSceneFallback } from "./ChargeWiseSceneFallback";
import { EnergyMarker } from "./EnergyMarker";
import { RouteLandscape } from "./RouteLandscape";
import { RouteRibbon } from "./RouteRibbon";
import { createJourneyCurve } from "./sceneCurve";

/** Lightweight WebGL support probe so we never crash on software/disabled GPUs. */
function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return Boolean(ctx);
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function JourneyRig({
  pointer,
  reducedMotion,
}: {
  pointer: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const basePos = useMemo(() => new THREE.Vector3(6.4, 5.2, 6.4), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const px = reducedMotion ? 0 : pointer.current.x;
    const py = reducedMotion ? 0 : pointer.current.y;

    // Very gentle ambient drift + subtle clamped desktop parallax
    targetPos.set(
      basePos.x + px * 0.55 + Math.sin(t * 0.25) * 0.14,
      basePos.y + py * 0.28 + Math.cos(t * 0.2) * 0.08,
      basePos.z - px * 0.35,
    );
    camera.position.lerp(targetPos, 0.05);
    camera.lookAt(0, 0.15, 0);
  });

  return null;
}

function SceneContents({
  pointer,
  reducedMotion,
}: {
  pointer: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const curve = useMemo(() => createJourneyCurve(), []);

  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[6, 10, 5]} intensity={1.15} color="#F7F8FF" />
      <directionalLight position={[-6, 4, -5]} intensity={0.35} color="#00C8FF" />

      <group position={[0, -0.15, 0]}>
        <RouteLandscape />
        <RouteRibbon curve={curve} reducedMotion={reducedMotion} />
        <ChargingNode curve={curve} reducedMotion={reducedMotion} />
        <EnergyMarker curve={curve} reducedMotion={reducedMotion} />
      </group>

      <JourneyRig pointer={pointer} reducedMotion={reducedMotion} />
    </>
  );
}

/**
 * Lazy-loaded Three.js signature scene: "The ChargeWise Journey".
 * - Pauses rendering when scrolled out of view or tab is hidden.
 * - Respects prefers-reduced-motion.
 * - Falls back cleanly to ChargeWiseSceneFallback if WebGL fails or is unavailable.
 */
export function ChargeWiseScene({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL());
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);

    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = containerRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
        rootMargin: "120px",
      });
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener?.("change", update);
      document.removeEventListener("visibilitychange", onVis);
      observer?.disconnect();
    };
  }, []);

  if (!webglOk) {
    return <ChargeWiseSceneFallback className={className} />;
  }

  const shouldRender = inView && pageVisible;
  const frameloop = !shouldRender ? "never" : reducedMotion ? "demand" : "always";

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
      onPointerMove={(e) => {
        if (reducedMotion || e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.y = -(((e.clientY - rect.top) / rect.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
      aria-label="Interactive 3D miniature topographic route showing an electric scooter journey with a mid-route charging stop"
      role="img"
    >
      <SceneErrorBoundary fallback={<ChargeWiseSceneFallback className="h-full w-full" />}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={frameloop}
          camera={{ position: [6.4, 5.2, 6.4], fov: 34, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setWebglOk(false);
            };
            canvas.addEventListener("webglcontextlost", handleLost, false);
          }}
        >
          <SceneContents pointer={pointerRef} reducedMotion={reducedMotion} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}

export default ChargeWiseScene;
