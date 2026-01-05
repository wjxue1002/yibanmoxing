
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ModelType } from '../types';

interface GeometryCanvasProps {
  type: ModelType;
}

interface ParallelogramState {
  cx: number;
  cy: number;
  w: number;
  h: number;
  skew: number;
}

const GeometryCanvas: React.FC<GeometryCanvasProps> = ({ type }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const animRef = useRef<number | null>(null);

  const [transform, setTransform] = useState<ParallelogramState>({
    cx: 300,
    cy: 200,
    w: 300,
    h: 160,
    skew: 40,
  });

  const [normPos, setNormPos] = useState({ u: 0.5, v: 0.5 });
  const [dragMode, setDragMode] = useState<'none' | 'point' | 'scale'>('none');

  const getModelDefaults = (modelType: ModelType) => {
    switch (modelType) {
      case ModelType.STANDARD_TRIANGLE:
        return { transform: { cx: 300, cy: 200, w: 320, h: 180, skew: 40 }, normPos: { u: 0.4, v: 0 } }; // v=0 puts P on top edge
      case ModelType.INTERNAL_POINT:
        return { transform: { cx: 300, cy: 200, w: 340, h: 200, skew: 60 }, normPos: { u: 0.5, v: 0.5 } };
      case ModelType.DIAGONAL_SPLIT:
        return { transform: { cx: 300, cy: 200, w: 360, h: 160, skew: 0 }, normPos: { u: 1, v: 1 } };
      default:
        return { transform: { cx: 300, cy: 200, w: 300, h: 160, skew: 40 }, normPos: { u: 0.5, v: 0.5 } };
    }
  };

  useEffect(() => {
    const target = getModelDefaults(type);
    const startT = { ...transform };
    const startN = { ...normPos };
    const startTime = performance.now();
    const duration = 600;

    const animate = (time: number) => {
      const p = Math.min((time - startTime) / duration, 1);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // easeInOutQuad

      setTransform({
        cx: startT.cx + (target.transform.cx - startT.cx) * ease,
        cy: startT.cy + (target.transform.cy - startT.cy) * ease,
        w: startT.w + (target.transform.w - startT.w) * ease,
        h: startT.h + (target.transform.h - startT.h) * ease,
        skew: startT.skew + (target.transform.skew - startT.skew) * ease,
      });
      setNormPos({
        u: startN.u + (target.normPos.u - startN.u) * ease,
        v: startN.v + (target.normPos.v - startN.v) * ease,
      });

      if (p < 1) animRef.current = requestAnimationFrame(animate);
    };

    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [type]);

  const getPoints = useCallback(() => {
    const { cx, cy, w, h, skew } = transform;

    const localPoints = [
      { x: -w / 2 + skew / 2, y: -h / 2 }, // A (0)
      { x: w / 2 + skew / 2, y: -h / 2 },  // B (1)
      { x: w / 2 - skew / 2, y: h / 2 },   // C (2)
      { x: -w / 2 - skew / 2, y: h / 2 },  // D (3)
    ];

    return localPoints.map(p => ({
      x: cx + p.x,
      y: cy + p.y
    }));
  }, [transform]);

  const getInteractivePoint = useCallback(() => {
    const pts = getPoints();
    const { u, v } = normPos;
    const topX = pts[0].x + (pts[1].x - pts[0].x) * u;
    const topY = pts[0].y + (pts[1].y - pts[0].y) * u;
    const botX = pts[3].x + (pts[2].x - pts[3].x) * u;
    const botY = pts[3].y + (pts[2].y - pts[3].y) * u;
    return {
      x: topX + (botX - topX) * v,
      y: topY + (botY - topY) * v
    };
  }, [getPoints, normPos]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragMode === 'none' || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (dragMode === 'point') {
      const { cx, cy, w, h, skew } = transform;
      const lx = x - cx;
      const ly = y - cy;
      
      const v = (ly + h / 2) / h;
      const currentSkewLineOffset = (v - 0.5) * -skew;
      const u = (lx - currentSkewLineOffset + w / 2) / w;
      
      // Constraint for STANDARD_TRIANGLE: P stays on top edge (v=0)
      const finalV = type === ModelType.STANDARD_TRIANGLE ? 0 : Math.max(0, Math.min(1, v));
      setNormPos({ u: Math.max(0, Math.min(1, u)), v: finalV });
    } else if (dragMode === 'scale') {
      const dx = x - transform.cx;
      const dy = y - transform.cy;
      const dist = Math.sqrt(dx * dx + dy * dy) * 2;
      setTransform(prev => ({ ...prev, w: Math.max(120, dist), h: Math.max(80, dist * 0.55) }));
    }
  };

  const calcTriangleArea = (p1: {x:number, y:number}, p2: {x:number, y:number}, p3: {x:number, y:number}) => {
    return Math.abs(p1.x*(p2.y - p3.y) + p2.x*(p3.y - p1.y) + p3.x*(p1.y - p2.y)) / 2;
  };

  const pts = getPoints();
  const iP = getInteractivePoint();
  const polyStr = pts.map(p => `${p.x},${p.y}`).join(' ');

  // Calculate areas for real-time display
  const parallelogramArea = transform.w * transform.h;
  const triangleTop = calcTriangleArea(pts[0], pts[1], iP);
  const triangleBottom = calcTriangleArea(pts[3], pts[2], iP);
  const triangleLeft = calcTriangleArea(pts[0], pts[3], iP);
  const triangleRight = calcTriangleArea(pts[1], pts[2], iP);

  const getCentroid = (...points: {x:number, y:number}[]) => {
    const x = points.reduce((s, p) => s + p.x, 0) / points.length;
    const y = points.reduce((s, p) => s + p.y, 0) / points.length;
    return { x, y };
  };

  return (
    <div className="w-full h-full relative select-none touch-none bg-grid-slate-100/50">
      <svg
        ref={svgRef}
        viewBox={`0 0 600 400`}
        className="w-full h-full pointer-events-auto"
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDragMode('none')}
        onPointerLeave={() => setDragMode('none')}
      >
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
          <feOffset dx="0" dy="4" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.1" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <defs>
          <linearGradient id="mainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#f8fafc', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#f1f5f9', stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        {/* Shadow Overlay */}
        <polygon points={polyStr} fill="#000" fillOpacity="0.03" transform="translate(0, 8)" />

        {/* Base Parallelogram */}
        <polygon 
          points={polyStr} 
          fill="url(#mainGrad)" 
          stroke="#3b82f6" 
          strokeWidth="3" 
          strokeLinejoin="round" 
          filter="url(#shadow)"
        />
        
        {/* Connection Lines (Dash) */}
        <line x1={pts[0].x} y1={pts[0].y} x2={pts[2].x} y2={pts[2].y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4,4" />
        <line x1={pts[1].x} y1={pts[1].y} x2={pts[3].x} y2={pts[3].y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4,4" />

        {/* Model Shapes and Area Labels */}
        {type === ModelType.STANDARD_TRIANGLE && (
          <>
            <polygon points={`${pts[3].x},${pts[3].y} ${pts[2].x},${pts[2].y} ${iP.x},${iP.y}`} fill="#3b82f6" fillOpacity="0.25" stroke="#2563eb" strokeWidth="2.5" />
            <g className="pointer-events-none">
              <rect x={transform.cx - 60} y={transform.cy - 10} width="120" height="20" rx="10" fill="white" fillOpacity="0.7" />
              <text x={transform.cx} y={transform.cy + 4} textAnchor="middle" className="text-[10px] font-black fill-slate-500">
                总面积: {Math.round(parallelogramArea)}
              </text>
              {(() => {
                const c = getCentroid(pts[3], pts[2], iP);
                return (
                  <g transform={`translate(${c.x}, ${c.y})`}>
                    <text textAnchor="middle" className="text-[11px] font-black fill-blue-700">
                      面积: {Math.round(triangleBottom)}
                    </text>
                  </g>
                );
              })()}
            </g>
          </>
        )}
        
        {type === ModelType.INTERNAL_POINT && (
          <>
            <polygon points={`${pts[0].x},${pts[0].y} ${pts[1].x},${pts[1].y} ${iP.x},${iP.y}`} fill="#f43f5e" fillOpacity="0.2" stroke="#f43f5e" strokeWidth="1.5" />
            <polygon points={`${pts[3].x},${pts[3].y} ${pts[2].x},${pts[2].y} ${iP.x},${iP.y}`} fill="#f43f5e" fillOpacity="0.2" stroke="#f43f5e" strokeWidth="1.5" />
            <polygon points={`${pts[0].x},${pts[0].y} ${pts[3].x},${pts[3].y} ${iP.x},${iP.y}`} fill="#10b981" fillOpacity="0.05" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
            <polygon points={`${pts[1].x},${pts[1].y} ${pts[2].x},${pts[2].y} ${iP.x},${iP.y}`} fill="#10b981" fillOpacity="0.05" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
            
            <g className="pointer-events-none font-bold">
              {[
                { p: [pts[0], pts[1], iP], a: triangleTop, color: 'fill-rose-600' },
                { p: [pts[3], pts[2], iP], a: triangleBottom, color: 'fill-rose-600' },
                { p: [pts[0], pts[3], iP], a: triangleLeft, color: 'fill-emerald-600' },
                { p: [pts[1], pts[2], iP], a: triangleRight, color: 'fill-emerald-600' }
              ].map((item, idx) => {
                const c = getCentroid(...item.p);
                return (
                  <text key={idx} x={c.x} y={c.y} textAnchor="middle" className={`text-[10px] ${item.color}`}>
                    {Math.round(item.a)}
                  </text>
                );
              })}
              <g transform={`translate(${transform.cx}, ${pts[3].y + 35})`}>
                <text textAnchor="middle" className="text-[10px] fill-slate-400">
                  红和: {Math.round(triangleTop + triangleBottom)} | 绿和: {Math.round(triangleLeft + triangleRight)}
                </text>
              </g>
            </g>
          </>
        )}

        {/* Interactive Handles with Large Hit Areas */}
        
        {/* SCALE */}
        <g 
          className="cursor-nwse-resize"
          onPointerDown={(e) => { e.stopPropagation(); setDragMode('scale'); }}
        >
          <circle cx={pts[2].x} cy={pts[2].y} r="25" fill="transparent" />
          <rect x={pts[2].x - 10} y={pts[2].y - 10} width="20" height="20" rx="6" fill="#10b981" stroke="white" strokeWidth="2" className={`transition-all ${dragMode === 'scale' ? 'scale-150' : 'hover:scale-125'}`} />
        </g>

        {/* MAIN POINT P */}
        <g 
          className="cursor-move"
          onPointerDown={(e) => { e.stopPropagation(); setDragMode('point'); }}
        >
          <circle cx={iP.x} cy={iP.y} r="40" fill="transparent" />
          
          {/* Subtle Outer Ring during active drag */}
          {dragMode === 'point' && (
            <circle 
              cx={iP.x} cy={iP.y} r="24" 
              fill="#f43f5e" 
              fillOpacity="0.15"
              className="animate-pulse"
            />
          )}

          <circle 
            cx={iP.x} cy={iP.y} r="14" 
            fill="#f43f5e" 
            stroke="white" 
            strokeWidth="3"
            style={{
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform: dragMode === 'point' ? 'scale(1.6)' : 'scale(1)',
              transformOrigin: 'center',
              transformBox: 'fill-box',
              filter: dragMode === 'point' 
                ? 'drop-shadow(0 0 20px rgba(244, 63, 94, 0.7))' 
                : 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))'
            }}
          />
          <circle 
            cx={iP.x} cy={iP.y} r="6" 
            fill="white" 
            pointerEvents="none" 
            opacity={dragMode === 'point' ? 0.8 : 0.5} 
            style={{ transition: 'opacity 0.3s' }}
          />
        </g>

        {/* Refined Labels */}
        <g className="math-font text-xs font-black fill-slate-400 pointer-events-none" style={{ textShadow: '0 1px 2px white' }}>
          <text x={pts[0].x - 12} y={pts[0].y - 12}>A</text>
          <text x={pts[1].x + 12} y={pts[1].y - 12}>B</text>
          <text x={pts[2].x + 12} y={pts[2].y + 24}>C</text>
          <text x={pts[3].x - 12} y={pts[3].y + 24}>D</text>
        </g>
        
        {/* Point P Label - Adjusted positioning during drag */}
        <g 
          style={{ 
            transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transform: `translate(${iP.x}px, ${dragMode === 'point' ? iP.y - 40 : iP.y - 25}px)` 
          }}
        >
          <rect x="-12" y="-14" width="24" height="20" rx="6" fill="white" fillOpacity="0.8" />
          <text textAnchor="middle" className="math-font font-black fill-rose-600 text-sm">P</text>
        </g>
      </svg>
    </div>
  );
};

export default GeometryCanvas;
