"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei/core/Environment";
import { useGLTF } from "@react-three/drei/core/Gltf";
import {
  AdditiveBlending, Box3, DataTexture, DataUtils, EquirectangularReflectionMapping, HalfFloatType, IcosahedronGeometry,
  LinearFilter, MathUtils, RGBAFormat, Vector3, WireframeGeometry,
  type Group, type Mesh, type MeshPhysicalMaterial,
} from "three";
import { SceneBoundary } from "@/components/scene-boundary";
import { nodeFragmentShader, nodeVertexShader, surfaceNoise, surfaceNormals, surfaceRim } from "./core-shaders";

export type CoreMotion = { progress: number };

type CoreProps = {
  modelUrl: string | null;
  motion: CoreMotion;
  compact: boolean;
  active: boolean;
  onReady: (ready: boolean) => void;
  onFailure: () => void;
};

function StudioEnvironment({ compact }: { compact: boolean }) {
  const map = useMemo(() => {
    const width = compact ? 128 : 256;
    const height = width / 2;
    const pixels = new Uint16Array(width * height * 4);
    const direction = new Vector3();
    const key = new Vector3(-0.6, 0.72, 0.42).normalize();
    const strip = new Vector3(0.8, 0.39, -0.45).normalize();
    const stripAcross = new Vector3(0, 1, 0).cross(strip).normalize();
    const stripAlong = new Vector3().crossVectors(strip, stripAcross);
    const fill = new Vector3(0.36, -0.61, 0.7).normalize();

    for (let y = 0; y < height; y++) {
      const latitude = ((y + 0.5) / height - 0.5) * Math.PI;
      for (let x = 0; x < width; x++) {
        const longitude = ((x + 0.5) / width - 0.5) * 2 * Math.PI;
        direction.set(Math.cos(latitude) * Math.cos(longitude), Math.sin(latitude), Math.cos(latitude) * Math.sin(longitude));
        const softbox = Math.max(0, direction.dot(strip)) ** 2
          * Math.exp(-20 * direction.dot(stripAcross) ** 2 - 3.4 * direction.dot(stripAlong) ** 2);
        const light = 0.085 + (direction.y + 1) * 0.055
          + 0.93 * Math.exp((direction.dot(key) - 1) * 5.5)
          + 0.76 * softbox
          + 0.18 * Math.exp((direction.dot(fill) - 1) * 4);
        const offset = (y * width + x) * 4;
        pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = DataUtils.toHalfFloat(light);
        pixels[offset + 3] = 0x3c00;
      }
    }

    const texture = new DataTexture(pixels, width, height, RGBAFormat, HalfFloatType);
    texture.mapping = EquirectangularReflectionMapping;
    texture.magFilter = texture.minFilter = LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }, [compact]);

  useEffect(() => () => map.dispose(), [map]);
  return <Environment map={map} />;
}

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
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", surfaceRim);
  }, [uniforms]);

  useFrame((_, delta) => {
    uniforms.coreTime.value += Math.min(delta, 0.05);
    uniforms.coreProgress.value = motion.progress;
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={compact ? [1, 40, 28] : [1, 76, 52]} />
        <meshPhysicalMaterial color="#e7e7e7" metalness={1} roughness={0.12} clearcoat={0.27} clearcoatRoughness={0.17} envMapIntensity={1.22} onBeforeCompile={compile} />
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
      <StudioEnvironment compact={compact} />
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
