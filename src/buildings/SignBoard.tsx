import { useMemo } from 'react';
import * as THREE from 'three';

interface SignBoardProps {
  title: string;
  subtitle?: string;
  accent?: string;
  bgColor?: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}

export function SignBoard({
  title,
  subtitle,
  accent = '#f59e0b',
  bgColor = '#0f172a',
  position,
  rotation = [0, 0, 0],
  width = 4.6,
  height = 1.5,
}: SignBoardProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 512, 192);

      // Subtle border & accent bar
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 496, 176);

      ctx.fillStyle = accent;
      ctx.fillRect(24, 28, 10, subtitle ? 136 : 136);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 52px "Outfit", system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 54, subtitle ? 76 : 96);

      if (subtitle) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(subtitle, 54, 132);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [title, subtitle, accent, bgColor]);

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[width + 0.22, height + 0.22, 0.18]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0.28}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}
