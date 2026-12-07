"use client";

import { useCallback, useEffect, useRef } from "react";

interface ScratchSurfaceProps {
  /** Kazıma ilerlemesi (0-1) */
  onProgress?: (progress: number) => void;
  /** Kazma devre dışı mı (açıldıktan sonra) */
  disabled?: boolean;
  /** Kart yenilendiğinde değişen anahtar */
  resetKey: string;
}

/**
 * Folyo katmanı: parmak/fare ile kazınır, altındaki içeriği açığa çıkarır.
 * %55 kazılınca tamamen açılır.
 */
export function ScratchSurface({ onProgress, disabled, resetKey }: ScratchSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const moveCountRef = useRef(0);
  const doneRef = useRef(false);

  const paintFoil = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    // Folyo zemini: gümüş gradyan
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#e4e4e7");
    grad.addColorStop(0.35, "#c8c8cd");
    grad.addColorStop(0.5, "#e8e8ea");
    grad.addColorStop(0.65, "#bfbfc6");
    grad.addColorStop(1, "#dcdce1");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Pırıltı noktaları
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 70; i++) {
      const r = rand() * 2.2 + 0.6;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Çerçeve şeritleri
    ctx.strokeStyle = "rgba(120,120,130,0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.setLineDash([]);

    // Yazılar
    ctx.textAlign = "center";
    ctx.fillStyle = "#52525b";
    ctx.font = `700 ${Math.max(16, w * 0.075)}px var(--font-geist-sans), system-ui, sans-serif`;
    ctx.fillText("KAZI KAZI", w / 2, h / 2 - 14);
    ctx.font = `400 ${Math.max(11, w * 0.038)}px var(--font-geist-sans), system-ui, sans-serif`;
    ctx.fillStyle = "#6b6b74";
    ctx.fillText("Sürpriz date önerin folyonun altında", w / 2, h / 2 + 14);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    doneRef.current = false;
    moveCountRef.current = 0;
    paintFoil(canvas);
  }, [paintFoil, resetKey]);

  const checkProgress = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width;
      const h = canvas.height;
      try {
        const data = ctx.getImageData(0, 0, w, h).data;
        const step = Math.max(1, Math.floor(14 * dpr));
        let clear = 0;
        let total = 0;
        for (let py = 0; py < h; py += step) {
          for (let px = 0; px < w; px += step) {
            const idx = (py * w + px) * 4 + 3;
            total++;
            if (data[idx] === 0) clear++;
          }
        }
        const progress = total > 0 ? clear / total : 0;
        onProgress?.(progress);
        if (progress > 0.55 && !doneRef.current) {
          doneRef.current = true;
        }
      } catch {
        // görüntü verisi okunamazsa sessiz geç
      }
    },
    [onProgress]
  );

  function scratchAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.globalCompositeOperation = "destination-out";
    const radius = Math.max(18, rect.width * 0.07);
    const last = lastPosRef.current;
    if (last) {
      ctx.beginPath();
      ctx.lineWidth = radius * 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    lastPosRef.current = { x, y };

    moveCountRef.current++;
    if (moveCountRef.current % 6 === 0) {
      checkProgress(canvas);
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled || doneRef.current) return;
    drawingRef.current = true;
    lastPosRef.current = null;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || disabled) return;
    e.preventDefault();
    scratchAt(e.clientX, e.clientY);
  }

  function handlePointerUp() {
    drawingRef.current = false;
    lastPosRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) checkProgress(canvas);
  }

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 h-full w-full cursor-crosshair rounded-[inherit] transition-opacity duration-700 ${
        disabled ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ touchAction: "none" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label="Kazı kazı kartı yüzeyi"
    />
  );
}
