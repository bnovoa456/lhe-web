import { useMemo } from "react";
import * as THREE from "three";

export default function CoinSeal({ label = "YOKO", color = "#c8a96a" }) {
  const geometry = useMemo(() => new THREE.CylinderGeometry(0.72, 0.72, 0.12, 96, 1), []);
  const sealTexture = useMemo(() => {
    const surface = document.createElement("canvas");
    surface.width = 512;
    surface.height = 512;
    const context = surface.getContext("2d");
    context.clearRect(0, 0, 512, 512);
    context.strokeStyle = "#dfc68d";
    context.lineWidth = 5;
    context.beginPath();
    context.arc(256, 256, 206, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#f2dfb1";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `600 ${label.length > 5 ? 58 : 84}px Arial`;
    context.fillText(label, 256, 250, 360);
    context.fillStyle = color;
    context.beginPath();
    context.arc(256, 365, 8, 0, Math.PI * 2);
    context.fill();
    const texture = new THREE.CanvasTexture(surface);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [label, color]);

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={color} metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.071]}>
        <circleGeometry args={[0.59, 64]} />
        <meshStandardMaterial color="#171717" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, 0.078]}>
        <circleGeometry args={[0.55, 64]} />
        <meshBasicMaterial map={sealTexture} transparent side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.079]}>
        <torusGeometry args={[0.62, 0.018, 8, 80]} />
        <meshStandardMaterial color={color} metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}
