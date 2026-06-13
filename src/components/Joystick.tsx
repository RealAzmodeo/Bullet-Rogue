import React, { useState, useEffect, useRef } from 'react';

interface JoystickProps {
  onMovement: (dx: number, dy: number) => void;
}

export default function Joystick({ onMovement }: JoystickProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [touchState, setTouchState] = useState<{
    isActive: boolean;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  }>({
    isActive: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  });

  const maxRadius = 45; // Maximum travel distance in pixels

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      // Look for first touch point
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        
        // We only start joystick if touching left side of screen or near joystick zone
        const screenWidth = window.innerWidth;
        if (touch.clientX < screenWidth * 0.6) {
          setTouchState({
            isActive: true,
            startX: touch.clientX,
            startY: touch.clientY,
            currentX: touch.clientX,
            currentY: touch.clientY,
          });
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchState.isActive) return;
      
      // Find active touch
      const touch = Array.from(e.touches).find(t => true); 
      if (touch) {
        let dx = touch.clientX - touchState.startX;
        let dy = touch.clientY - touchState.startY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Clamp to maxRadius
        if (distance > maxRadius) {
          dx = (dx / distance) * maxRadius;
          dy = (dy / distance) * maxRadius;
        }

        setTouchState(prev => ({
          ...prev,
          currentX: prev.startX + dx,
          currentY: prev.startY + dy,
        }));

        // Send normal vector to parent
        onMovement(dx / maxRadius, dy / maxRadius);
      }
    };

    const handleTouchEnd = () => {
      if (!touchState.isActive) return;
      setTouchState({
        isActive: false,
        startX: 0,
        startY: 0,
        currentX: 0,
        currentY: 0,
      });
      onMovement(0, 0); // Stop movement
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [touchState.isActive, touchState.startX, touchState.startY, onMovement]);

  if (!touchState.isActive) {
    return (
      <div 
        id="touch-guide"
        className="absolute bottom-6 left-6 pointer-events-none select-none border border-dashed border-gray-600/40 bg-slate-900/40 backdrop-blur-xs rounded-xl p-3 text-xs text-gray-500 font-mono flex items-center gap-2"
      >
        <span className="inline-block w-2.5 h-2.5 bg-sky-500 rounded-full animate-ping"></span>
        Arrastra en la pantalla izquierda para moverte
      </div>
    );
  }

  const dx = touchState.currentX - touchState.startX;
  const dy = touchState.currentY - touchState.startY;

  return (
    <div 
      id="joystick"
      className="absolute pointer-events-none select-none z-40 transition-opacity duration-200"
      style={{
        left: touchState.startX - 60,
        top: touchState.startY - 60,
        width: 120,
        height: 120,
      }}
    >
      {/* Outer Circle */}
      <div 
        id="joystick-base"
        className="w-full h-full rounded-full border border-sky-400/40 bg-sky-950/25 backdrop-blur-md flex items-center justify-center relative shadow-lg"
      >
        {/* Helper direction tick marks */}
        <div className="absolute w-1.5 h-1.5 rounded-full bg-sky-300/20 top-2 left-1/2 -translate-x-1/2"></div>
        <div className="absolute w-1.5 h-1.5 rounded-full bg-sky-300/20 bottom-2 left-1/2 -translate-x-1/2"></div>
        <div className="absolute w-1.5 h-1.5 rounded-full bg-sky-300/20 left-2 top-1/2 -translate-y-1/2"></div>
        <div className="absolute w-1.5 h-1.5 rounded-full bg-sky-300/20 right-2 top-1/2 -translate-y-1/2"></div>

        {/* Joystick Stick / Knob */}
        <div
          id="joystick-knob"
          className="w-12 h-12 rounded-full bg-radial from-sky-400 to-sky-600 border border-sky-300 shadow-md flex items-center justify-center glow-primary absolute"
          style={{
            transform: `translate(${dx}px, ${dy}px)`,
          }}
        >
          <div className="w-5 h-5 rounded-full bg-white/20 border border-white/10"></div>
        </div>
      </div>
    </div>
  );
}
