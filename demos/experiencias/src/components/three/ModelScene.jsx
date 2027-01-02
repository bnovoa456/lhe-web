import { Component, Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Html } from "@react-three/drei";
import * as THREE from "three";
import ModelLoader from "./ModelLoader.jsx";
import CoinSeal from "./CoinSeal.jsx";

class ModelFallbackBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) {
    console.warn(`No se pudo cargar ${this.props.label}; se muestra un modelo procedural.`, error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function ProceduralModel({ kind }) {
  const glass = <meshPhysicalMaterial color="#a7b5c0" metalness={0.42} roughness={0.19} clearcoat={0.85} />;
  if (kind === "coffee") {
    return <group position={[0, -0.2, 0]}><mesh castShadow><cylinderGeometry args={[0.74, 0.55, 1.25, 64, 1, true]} />{glass}</mesh><mesh position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.62, 0.075, 14, 64]} /><meshStandardMaterial color="#c8a176" metalness={0.72} roughness={0.26} /></mesh><mesh position={[0.78, 0.05, 0]}><torusGeometry args={[0.35, 0.075, 16, 48, Math.PI * 1.65]} /><meshStandardMaterial color="#c8a176" metalness={0.72} roughness={0.26} /></mesh><mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.53, 0.53, 0.09, 48]} /><meshStandardMaterial color="#c8a176" metalness={0.72} roughness={0.26} /></mesh></group>;
  }
  if (kind === "technology") {
    return <group rotation={[0.05, -0.15, 0.06]}><mesh castShadow><boxGeometry args={[1.28, 2.45, 0.2, 2, 2, 2]} /><meshStandardMaterial color="#242a32" metalness={0.86} roughness={0.22} /></mesh><mesh position={[0, 0, 0.11]}><boxGeometry args={[1.17, 2.32, 0.035]} /><meshStandardMaterial color="#18212b" metalness={0.4} roughness={0.2} /></mesh><mesh position={[0, 1.03, 0.14]}><circleGeometry args={[0.09, 24]} /><meshStandardMaterial color="#050607" /></mesh></group>;
  }
  if (kind === "winery") {
    return <group position={[0, -0.1, 0]}><mesh position={[0, -0.1, 0]} castShadow><cylinderGeometry args={[0.48, 0.42, 1.65, 48]} /><meshPhysicalMaterial color="#281217" metalness={0.18} roughness={0.2} clearcoat={0.7} /></mesh><mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.19, 0.31, 0.85, 32]} /><meshPhysicalMaterial color="#281217" metalness={0.18} roughness={0.2} clearcoat={0.7} /></mesh><mesh position={[0, 1.52, 0]}><cylinderGeometry args={[0.2, 0.2, 0.13, 32]} /><meshStandardMaterial color="#b79860" metalness={0.83} roughness={0.25} /></mesh><mesh position={[0, -0.08, 0.426]}><boxGeometry args={[0.58, 0.52, 0.025]} /><meshStandardMaterial color="#171311" metalness={0.45} roughness={0.42} /></mesh></group>;
  }
  return <group position={[0, -0.05, 0]}><mesh position={[0, -0.2, 0]} castShadow><boxGeometry args={[1.45, 1.55, 0.62, 3, 3, 3]} /><meshPhysicalMaterial color="#d5bd91" metalness={0.12} roughness={0.14} transmission={0.35} thickness={0.6} clearcoat={1} /></mesh><mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.3, 0.3, 0.45, 32]} /><meshStandardMaterial color="#b49a66" metalness={0.88} roughness={0.2} /></mesh><mesh position={[0, 1.12, 0]}><boxGeometry args={[0.48, 0.34, 0.48]} /><meshStandardMaterial color="#1c1a15" metalness={0.72} roughness={0.22} /></mesh></group>;
}

function SceneContent({ model, coin, progressRef, reducedMotion }) {
  const object = useRef(null);
  const camera = useRef(null);
  const accentLight = useRef(null);
  const coinGroup = useRef(null);
  const { accent, kind, targetSize, url } = model;
  const accentColor = useMemo(() => new THREE.Color(accent), [accent]);

  useFrame((_, delta) => {
    if (!object.current || !camera.current) return;
    const p = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const smooth = p * p * (3 - 2 * p);
    const heroToDetail = THREE.MathUtils.smoothstep(p, 0.04, 0.72);
    const x = THREE.MathUtils.lerp(0.82, -0.95, heroToDetail);
    const y = Math.sin(smooth * Math.PI * 2) * 0.14;
    const scale = THREE.MathUtils.lerp(1.08, 0.62, smooth) + Math.sin(smooth * Math.PI) * 0.1;
    const rotation = reducedMotion ? 0 : smooth * Math.PI * 2.15;
    object.current.position.x = THREE.MathUtils.damp(object.current.position.x, x, 4.3, delta);
    object.current.position.y = THREE.MathUtils.damp(object.current.position.y, y, 4.3, delta);
    object.current.rotation.set(0.08 + Math.sin(rotation) * 0.16, rotation, Math.sin(rotation * 0.46) * 0.06);
    object.current.scale.setScalar(THREE.MathUtils.damp(object.current.scale.x, scale, 4, delta));
    const cameraZ = THREE.MathUtils.lerp(6.5, 7.5, smooth);
    camera.current.position.x = THREE.MathUtils.damp(camera.current.position.x, THREE.MathUtils.lerp(0, -0.2, smooth), 3.2, delta);
    camera.current.position.z = THREE.MathUtils.damp(camera.current.position.z, cameraZ, 3.2, delta);
    camera.current.lookAt(0, 0, 0);
    if (accentLight.current) accentLight.current.intensity = 4 + (1 - smooth) * 2;
    if (coinGroup.current) {
      const coinProgress = THREE.MathUtils.smoothstep(p, 0.78, 0.96);
      coinGroup.current.scale.setScalar(coinProgress * 0.72);
      coinGroup.current.rotation.y = reducedMotion ? 0 : coinProgress * Math.PI * 1.5;
    }
  });

  return <>
    <perspectiveCamera ref={camera} makeDefault position={[0, 0, 6.5]} fov={35} />
    <ambientLight intensity={0.9} color="#dce6ff" />
    <directionalLight position={[-3, 4, 5]} intensity={2.5} color="#fff5e9" />
    <directionalLight position={[2, -2, -3]} intensity={1.1} color="#839dff" />
    <pointLight ref={accentLight} position={[3, 1.1, -1.5]} intensity={5} color={accentColor} distance={10} />
    <group ref={object}>
      <ModelFallbackBoundary label={url} fallback={<group><ProceduralModel kind={kind} /><Html center position={[0, -1.9, 0]}><span className="lhe-model-fallback-label">VISTA 3D PROCEDURAL</span></Html></group>}>
        <Suspense fallback={<Html center><span className="lhe-model-loading">Cargando modelo 3D…</span></Html>}>
          <ModelLoader url={url} targetSize={targetSize || 2.4} />
        </Suspense>
      </ModelFallbackBoundary>
    </group>
    <group ref={coinGroup} position={[0, -0.45, 0.5]} scale={0.001}>
      <CoinSeal label={coin.label} color={coin.color} />
    </group>
    <ContactShadows position={[0, -1.75, 0]} opacity={0.24} scale={6} blur={2.5} far={4} />
    <Environment preset="studio" />
  </>;
}

export default function ModelScene({ model, coin, progressRef, reducedMotion }) {
  return <Canvas
    camera={{ position: [0, 0, 6.5], fov: 35 }}
    dpr={reducedMotion ? 1 : [1, 1.5]}
    frameloop={reducedMotion ? "demand" : "always"}
    gl={{ antialias: !window.matchMedia("(max-width: 700px)").matches, alpha: true, powerPreference: "high-performance" }}
    fallback={<div className="lhe-webgl-fallback">Vista 3D no disponible en este navegador</div>}
  >
    <color attach="background" args={["#08090b"]} />
    <SceneContent model={model} coin={coin} progressRef={progressRef} reducedMotion={reducedMotion} />
  </Canvas>;
}
