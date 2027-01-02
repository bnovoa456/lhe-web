import { Suspense, useMemo } from "react";
import { Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";

useGLTF.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");

/**
 * Loads the exact public/models filename passed by the demo config.
 * Clones the scene, computes its bounds, centers it and scales it to fit.
 */
function NormalizedModel({ url, targetSize = 2.25, onLoaded }) {
  const gltf = useGLTF(url, true, true);
  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
        if (node.material) node.material = Array.isArray(node.material)
          ? node.material.map((m) => m.clone())
          : node.material.clone();
      }
    });

    const bounds = new THREE.Box3().setFromObject(clone);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const largest = Math.max(size.x, size.y, size.z) || 1;
    clone.position.sub(center);
    clone.scale.setScalar(targetSize / largest);
    return clone;
  }, [gltf.scene, targetSize]);

  return <primitive object={scene} onUpdate={() => onLoaded?.(scene)} />;
}

export default function ModelLoader({ url, targetSize, onLoaded }) {
  return (
    <Suspense fallback={<Html center><span className="lhe-model-loading">Preparando visualización…</span></Html>}>
      <NormalizedModel url={url} targetSize={targetSize} onLoaded={onLoaded} />
    </Suspense>
  );
}
