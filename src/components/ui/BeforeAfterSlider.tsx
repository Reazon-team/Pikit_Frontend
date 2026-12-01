'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface Props {
  beforeImageUrl: string;
  afterImageUrl: string;
  initialPosition?: number;
  className?: string;
}

export const BeforeAfterSlider: React.FC<Props> = ({
  beforeImageUrl,
  afterImageUrl,
  initialPosition = 50,
  className = '',
}) => {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const newPosition = (x / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, newPosition));
    setPosition(clamped);
  }, []);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    },
    [isDragging, handleMove],
  );

  const onPointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    } else {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, onPointerMove, onPointerUp]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleMove(e.clientX);
  };

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none touch-pan-y bg-bg-300 ${className}`}
      onPointerDown={handlePointerDown}
      style={{ cursor: isDragging ? 'ew-resize' : 'default' }}
    >
      {/* After Image (Background) */}
      <img
        src={afterImageUrl}
        alt="변환 후"
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />

      {/* Before Image (Clipped) */}
      <div
        className="absolute inset-0 h-full w-full overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeImageUrl}
          alt="변환 전"
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>

      {/* Labels */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-caption font-medium text-white backdrop-blur">
        변환 전
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-caption font-medium text-white backdrop-blur">
        변환 후
      </div>

      {/* Handle Line */}
      <div
        className="absolute bottom-0 top-0 z-30 w-[2px] bg-white/80 pointer-events-none"
        style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
      >
        {/* Handle Circle */}
        <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-lg active:scale-110 transition-transform pointer-events-auto cursor-ew-resize">
          <MoveHorizontal size={18} />
        </div>
      </div>

      {/* Invisible overlay */}
      {isDragging && <div className="absolute inset-0 z-50 cursor-ew-resize" />}
    </div>
  );
};
