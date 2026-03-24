"use client";

import { Suspense, useRef, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import gsap from "gsap";
import { useAudioAnalyzer } from "@/lib/hooks/useAudioAnalyzer";
import { EpaycoCheckoutClient } from "@/components/checkout/epayco_checkout_client";

export interface ScoreData {
  scoreTitle: string;
  audioUrl: string;
  previewPages: string[];
  price: number;
  themeAccent?: string;
}

// --------------------------------------------------------
// WEBGL INTERNAL COMPOENT (3D Canvas)
// --------------------------------------------------------
function FloatingScore({ 
  textureUrl, 
  index, 
  total,
  getAudioData 
}: { 
  textureUrl: string; 
  index: number; 
  total: number;
  getAudioData: () => number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // En Next.js App Router las URLs deben ser accesibles directamente via public o externas
  const texture = useTexture(textureUrl);

  const spacing = 3.5;
  const startX = -((total - 1) * spacing) / 2;
  const targetX = startX + index * spacing;
  const targetZ = index * -1; // Descuadre de profundidad

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    
    // Antigravity physics (60fps)
    const timeOffset = index * 2.5; 
    let yPos = Math.sin((t + timeOffset) * 1.5) * 0.1;
    let rotationY = Math.sin((t + timeOffset) * 0.5) * 0.05;
    let rotationZ = Math.sin((t + timeOffset) * 0.2) * 0.02;

    // Reactividad Inmersiva (Audio Sync)
    // El getAudioData() extrae la señal sin congelar React
    if (getAudioData) {
      const audioVal = getAudioData(); 
      yPos += audioVal * 0.15;
      
      const targetScale = 1 + (audioVal * 0.05);
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.15);
      
      rotationZ += audioVal * 0.05;
    }

    meshRef.current.position.set(targetX, yPos, targetZ);
    meshRef.current.rotation.set(0, rotationY, rotationZ);
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2.5, 3.5]} />
      <meshStandardMaterial map={texture} color="#ffffff" side={THREE.DoubleSide} transparent />
    </mesh>
  );
}

// Movimiento de Parallax
function CameraRig({ isCheckout }: { isCheckout: boolean }) {
  const { camera, mouse } = useThree();
  useFrame(() => {
    // Animación inmersiva: Al abrir checkout, empujamos la cámara hacia la derecha (+X) y miramos ligeramente a la izquierda
    const targetX = isCheckout ? 3 + mouse.x * 0.2 : mouse.x * 0.8;
    const targetLookAt = isCheckout ? new THREE.Vector3(2, 0, 0) : new THREE.Vector3(0, 0, 0);
    
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, mouse.y * 0.8, 0.05);
    camera.lookAt(targetLookAt);
  });
  return null;
}

// --------------------------------------------------------
// MODAL UI WRAPPER
// --------------------------------------------------------
export function AudioReactiveViewer({ 
  isOpen, 
  onClose, 
  scoreData 
}: { 
  isOpen: boolean; 
  onClose: (open: boolean) => void; 
  scoreData: ScoreData | null;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  
  const [checkoutMode, setCheckoutMode] = useState(false);

  // Poka-yoke de Extracción de Audio (Performance Seguro)
  const { getAverageFrequency } = useAudioAnalyzer(audioRef);

  useEffect(() => {
    if (isOpen && audioRef.current && containerRef.current) {
      audioRef.current.volume = 0;
      audioRef.current.play().catch(e => console.warn("Vanguard Autoplay blocked:", e));
      gsap.to(audioRef.current, { volume: 0.8, duration: 4, ease: "power2.out" });

      gsap.fromTo(containerRef.current.querySelector(".ui-overlay"), 
        { opacity: 0, y: 50 }, 
        { opacity: 1, y: 0, duration: 1, delay: 0.5, ease: "power3.out" }
      );
    } else if (!isOpen && audioRef.current) {
      gsap.to(audioRef.current, { 
          volume: 0, 
          duration: 0.8, 
          onComplete: () => {
              if(audioRef.current) {
                  audioRef.current.pause(); 
                  audioRef.current.currentTime = 0;
              }
          }
      });
      // Resetear modo al cerrar
      setTimeout(() => setCheckoutMode(false), 500);
    }
  }, [isOpen]);

  if (!scoreData) return null;

  const accentColor = scoreData.themeAccent || "#039BE5"; // Mandatory Vanguard Blue Poka-Yoke

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-[1400px] w-[95vw] h-[85vh] !bg-black backdrop-blur-3xl border border-white/10 p-0 overflow-hidden"
      >
        <DialogTitle className="sr-only">Previsualización de Partitura</DialogTitle>
        <div ref={containerRef} className="w-full h-full relative">
          
          <audio ref={audioRef} src={scoreData.audioUrl} loop crossOrigin="anonymous" />
          
          <div className="absolute inset-0 z-0 bg-transparent">
            {/* Contexto WebGL Separado y Optimizado */}
            <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 2]}>
              <ambientLight intensity={0.5} />
              <directionalLight position={[0, 5, 5]} intensity={1.5} color={accentColor} />
              <pointLight position={[0, -5, -5]} intensity={1} color="#ffffff" />
              <CameraRig isCheckout={checkoutMode} />
              
              <Suspense fallback={null}>
                {scoreData.previewPages.map((url, index) => (
                  <FloatingScore 
                    key={index}
                    textureUrl={url} 
                    index={index}
                    total={scoreData.previewPages.length}
                    getAudioData={getAverageFrequency}
                  />
                ))}
              </Suspense>
            </Canvas>
          </div>

          <div ref={wrapperRef} className="ui-overlay absolute inset-0 z-10 hidden md:flex items-center justify-end px-12 pointer-events-none">
            {checkoutMode && (
               <EpaycoCheckoutClient 
                 priceInCop={scoreData.price} 
                 productId="550e8400-e29b-41d4-a716-446655440000" 
                 onComplete={() => onClose(false)} 
                 productTitle={scoreData.scoreTitle}
               />
            )}
          </div>

          {!checkoutMode && (
             <div className="ui-overlay absolute inset-x-0 bottom-0 z-10 p-12 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col justify-end items-center pointer-events-none text-white">
                <p className="text-sm font-mono tracking-[0.2em] mb-2 uppercase text-white/50">
                  Vanguard Musical Artifact
                </p>
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tighter mb-8 drop-shadow-md">
                  {scoreData.scoreTitle}
                </h2>
                
                <button 
                  className="pointer-events-auto px-10 py-4 rounded-full text-sm font-bold tracking-widest uppercase transition-all hover:scale-105 hover:opacity-90 active:scale-95 shadow-[0_0_40px_rgba(3,155,229,0.2)]"
                  style={{ backgroundColor: accentColor, color: "#ffffff" }}
                  onClick={() => setCheckoutMode(true)}
                >
                  DESBLOQUEAR PARTITURA - ${scoreData.price}
                </button>
                <p className="text-white/30 text-xs mt-4">Previsualización Antigravity. Las páginas posteriores están codificadas vía DRM.</p>
             </div>
          )}

        </div>
      </DialogContent>
    </Dialog>
  );
}
