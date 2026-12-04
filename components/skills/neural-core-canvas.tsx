"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei/core/Environment";
import { Lightformer } from "@react-three/drei/core/Lightformer";
import { useGLTF } from "@react-three/drei/core/Gltf";
import {
  AdditiveBlending, Box3, IcosahedronGeometry, MathUtils, Vector3, WireframeGeometry,
  type Group, type Mesh, type MeshPhysicalMaterial,
} from "three";
import { SceneBoundary } from "@/components/scene-boundary";
import { nodeFragmentShader, nodeVertexShader, surfaceNoise, surfaceNormals } from "./core-shaders";

export type CoreMotion = { progress: number };

type CoreProps = {
  modelUrl: string | null;
  motion: CoreMotion;
  compact: boolean;
  active: boolean;
  onReady: (ready: boolean) => void;
  onFailure: () => void;
};

function CoreNetwork({ compact }: { compact: boolean }) {
  const dpr = useThree(({ viewport }) => viewport.dpr);
  const network = useMemo(() => {
    const shell = new IcosahedronGeometry(1.52, compact ? 0 : 1);
    const wire = new WireframeGeometry(shell);
    const points = shell.getAttribute("position");
    const vertices = new Set<string>();
    const nodes: number[] = [];

    for (let index = 0; index < points.count; index++) {
      const coordinates = [points.getX(index), points.getY(index), points.getZ(index)];
      const key = coordinates.map((coordinate) => Math.round(coordinate * 10_000)).join(",");
      if (vertices.has(key)) continue;
      vertices.add(key);
      nodes.push(...coordinates);
    }

    shell.dispose();
    return { wire, nodes: new Float32Array(nodes) };
  }, [compact]);

  useEffect(() => () => network.wire.dispose(), [network]);

  return (
    <group rotation={[0.24, 0, 0.19]}>
      <lineSegments>
        <primitive object={network.wire} attach="geometry" />
        <lineBasicMaterial color="#C8FF3D" transparent opacity={compact ? 0.36 : 0.27} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[network.nodes, 3]} />
        </bufferGeometry>
        <shaderMaterial
          uniforms={{ nodeSize: { value: (compact ? 12 : 16) * dpr } }}
          vertexShader={nodeVertexShader}
          fragmentShader={nodeFragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}

function ProceduralCore({ compact, motion }: { compact: boolean; motion: CoreMotion }) {
  const uniforms = useMemo(() => ({ coreTime: { value: 0 }, coreProgress: { value: 0 } }), []);
  const compile = useCallback<MeshPhysicalMaterial["onBeforeCompile"]>((shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${surfaceNoise}`)
      .replace("#include <beginnormal_vertex>", surfaceNormals)
      .replace("#include <begin_vertex>", "vec3 transformed = corePosition;");
  }, [uniforms]);

  useFrame((_, delta) => {
    uniforms.coreTime.value += Math.min(delta, 0.05);
    uniforms.coreProgress.value = motion.progress;
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={compact ? [1, 40, 28] : [1, 76, 52]} />
        <meshPhysicalMaterial color="#e4e4e8" metalness={1} roughness={0.15} clearcoat={0.55} envMapIntensity={1.35} onBeforeCompile={compile} />
      </mesh>
      <CoreNetwork compact={compact} />
    </>
  );
}

function ImportedCore({ url, motion }: { url: string; motion: CoreMotion }) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => {
    const object = scene.clone(true);
    const bounds = new Box3().setFromObject(object);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    const shapes: number[][] = [];
    object.traverse((node) => {
      const mesh = node as Mesh;
      if (mesh.isMesh && mesh.morphTargetInfluences?.length) shapes.push(mesh.morphTargetInfluences);
    });
    return { object, offset: center.negate(), scale: 3.04 / Math.max(size.x, size.y, size.z, 0.01), shapes };
  }, [scene]);

  useFrame(() => {
    for (const weights of model.shapes) weights[0] = motion.progress;
  });

  return (
    <group scale={model.scale}>
      <group position={model.offset}><primitive object={model.object} /></group>
    </group>
  );
}

function CoreScene({ modelUrl, compact, motion, onReady, onFailure }: Omit<CoreProps, "active">) {
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const firstFrame = useRef(true);
  const canvas = useThree(({ gl }) => gl.domElement);

  useEffect(() => {
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    }

    function reset() {
      pointer.current = { x: 0, y: 0 };
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }

    if (!compact) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerout", leave);
      window.addEventListener("blur", reset);
    } else reset();
    canvas.addEventListener("webglcontextlost", onFailure);

    return () => {
      canvas.removeEventListener("webglcontextlost", onFailure);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", reset);
    };
  }, [canvas, compact, onFailure]);

  useFrame((_, elapsed) => {
    if (!tilt.current || !spin.current) return;
    const delta = Math.min(elapsed, 0.05);
    tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, 0.11 + pointer.current.y * 0.25, 4.5, delta);
    tilt.current.rotation.y = MathUtils.damp(tilt.current.rotation.y, pointer.current.x * 0.32, 4.5, delta);
    spin.current.rotation.y += delta * 0.21;

    if (firstFrame.current) {
      firstFrame.current = false;
      onReady(true);
    }
  });

  const procedural = <ProceduralCore compact={compact} motion={motion} />;

  return (
    <>
      <Environment frames={1} resolution={compact ? 64 : 128}>
        <color attach="background" args={["#373739"]} />
        <Lightformer form="rect" position={[-3, 3, 1]} rotation={[0, Math.PI / 2, 0.3]} scale={[4, 6, 1]} intensity={3.8} />
        <Lightformer form="rect" position={[3.5, 0.8, 2]} rotation={[0, -Math.PI / 2, -0.15]} scale={[2.3, 7, 1]} intensity={2.6} />
        <Lightformer form="rect" position={[0, 4, -1]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 2, 1]} intensity={3.7} />
        <Lightformer form="rect" position={[0, -3.2, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[7, 4, 1]} intensity={0.98} />
        <Lightformer form="rect" position={[1, 1, -4]} scale={[2, 6, 1]} intensity={1.35} />
      </Environment>
      <ambientLight intensity={0.23} />
      <group ref={tilt}>
        <group ref={spin}>
          {modelUrl ? (
            <SceneBoundary fallback={procedural}>
              <Suspense fallback={procedural}><ImportedCore url={modelUrl} motion={motion} /></Suspense>
            </SceneBoundary>
          ) : procedural}
        </group>
      </group>
    </>
  );
}

export default function NeuralCoreCanvas({ active, ...props }: CoreProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.85], fov: 38 }}
      dpr={props.compact ? [1, 1.2] : [1, 1.55]}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: !props.compact, stencil: false, powerPreference: props.compact ? "low-power" : "high-performance" }}
      fallback={null}
    >
      <CoreScene {...props} />
    </Canvas>
  );
}
