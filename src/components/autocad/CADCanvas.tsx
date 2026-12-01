import React, { useState, useRef, useEffect } from 'react';
import { AutoCADTool, AutoCADVariation, LayerItem } from '../../types/cad';
import { TutorialPlayer } from './TutorialPlayer';
import { ARCHITECTURAL_FLOOR_PLAN_ELEMENTS, DEFAULT_CAD_LAYERS } from '../../data/sampleDrawing';
import {
  Maximize,
  Compass,
  Layers,
  ZoomIn,
  Hand,
  Rotate3d,
  Grid,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  FileText,
  X,
  Plus,
} from 'lucide-react';

type Point = { x: number; y: number };

function polarPoint(origin: Point | null | undefined, point: Point): { point: Point; angle: number | null } {
  if (!origin) return { point, angle: null };
  const dx = point.x - origin.x, dy = point.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 8) return { point, angle: null };
  const angle = Math.atan2(dy, dx);
  const nearest = Math.round(angle / (Math.PI / 2)) * (Math.PI / 2);
  if (Math.abs(Math.atan2(Math.sin(angle - nearest), Math.cos(angle - nearest))) > 4 * Math.PI / 180) return { point, angle: null };
  const horizontal = Math.abs(Math.cos(nearest)) > 0.5;
  return {
    point: horizontal ? { x: point.x, y: origin.y } : { x: origin.x, y: point.y },
    angle: ((Math.round(-nearest * 180 / Math.PI) % 360) + 360) % 360,
  };
}

function circumcircle(a: Point, b: Point, c: Point) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 0.001) return null;
  const aa = a.x ** 2 + a.y ** 2, bb = b.x ** 2 + b.y ** 2, cc = c.x ** 2 + c.y ** 2;
  const center = { x: (aa * (b.y - c.y) + bb * (c.y - a.y) + cc * (a.y - b.y)) / d, y: (aa * (c.x - b.x) + bb * (a.x - c.x) + cc * (b.x - a.x)) / d };
  return { center, radius: Math.hypot(a.x - center.x, a.y - center.y) };
}

interface CADCanvasProps {
  currentTool: AutoCADTool;
  currentVariation: AutoCADVariation;
  onNextVariation?: () => void;
  onPrevVariation?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
  onSelectRelatedTool?: (toolId: string) => void;
  onCoordinateHover?: (x: number, y: number) => void;
}

export const CADCanvas: React.FC<CADCanvasProps> = ({
  currentTool,
  currentVariation,
  onNextVariation,
  onPrevVariation,
  hasNext,
  hasPrev,
  onSelectRelatedTool,
  onCoordinateHover,
}) => {
  const [activeTab, setActiveTab] = useState<'tutorial' | 'interactive' | 'blueprint'>('tutorial');
  const [layers, setLayers] = useState<LayerItem[]>(DEFAULT_CAD_LAYERS);
  const [showLayerManager, setShowLayerManager] = useState(false);

  // Practice Simulator states
  const [practiceStep, setPracticeStep] = useState(0);
  const [practiceCenter, setPracticeCenter] = useState<{ x: number; y: number } | null>(null);
  const [practiceCurrentPos, setPracticeCurrentPos] = useState<{ x: number; y: number }>({ x: 250, y: 150 });
  const [practiceSuccess, setPracticeSuccess] = useState(false);
  const [radiusInput, setRadiusInput] = useState('50');
  const [drawnLines, setDrawnLines] = useState<Array<{ id: string; start: { x: number; y: number }; end: { x: number; y: number } }>>([]);
  const [lineStart, setLineStart] = useState<{ x: number; y: number } | null>(null);
  const [shapes, setShapes] = useState<Array<{ kind: 'circle' | 'diameter' | 'circle2p' | 'rectangle' | 'ray' | 'xline' | 'ellipse'; start: { x: number; y: number }; end: { x: number; y: number } }>>([]);
  const [threePointShapes, setThreePointShapes] = useState<Array<{ kind: 'circle3p' | 'arc3p'; points: [Point, Point, Point] }>>([]);
  const [pendingPoints, setPendingPoints] = useState<Point[]>([]);
  const [drawingMessage, setDrawingMessage] = useState('');
  const [selectedObject, setSelectedObject] = useState<{ group: 'line' | 'shape' | 'three'; index: number } | null>(null);
  const [moveBase, setMoveBase] = useState<Point | null>(null);
  const modifyCommand = ['erase', 'move', 'copy'].includes(currentTool.id) ? currentTool.id : null;
  const drawingKind = currentVariation.id === 'circle-3p' ? 'circle3p' : currentVariation.id === 'arc-3point' ? 'arc3p' : currentVariation.id === 'line-ray' ? 'ray' : ['line-xline', 'draw-xline'].includes(currentVariation.id) ? 'xline' : currentVariation.id === 'circle-radius' ? 'circle' : currentVariation.id === 'circle-diameter' ? 'diameter' : currentVariation.id === 'circle-2p' ? 'circle2p' : currentVariation.id === 'ellipse-center' ? 'ellipse' : currentTool.id === 'rectangle' && currentVariation.id === 'rect-standard' ? 'rectangle' : (currentTool.id === 'line' && ['line-standard', 'line-pline'].includes(currentVariation.id)) || currentTool.id === 'pline' ? 'line' : 'unsupported';

  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<Point | null>(null);
  const skipClickRef = useRef(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [polarAngle, setPolarAngle] = useState<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    // Convert to architectural CAD coordinate space (e.g. 0-800 X, 0-600 Y)
    const cadX = Math.round((rawX / rect.width) * 800 * 100) / 100;
    const cadY = Math.round(((rect.height - rawY) / rect.height) * 600 * 100) / 100;

    onCoordinateHover?.(cadX, cadY);
    setPracticeCurrentPos({ x: rawX, y: rawY });
  };

  const handlePracticeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTab !== 'interactive') return;
    if (skipClickRef.current) { skipClickRef.current = false; return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const rawPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const anchor = !modifyCommand ? lineStart || pendingPoints[pendingPoints.length - 1] : null;
    const { point: clickedPoint } = polarPoint(anchor, rawPoint);
    const clickX = clickedPoint.x;
    const clickY = clickedPoint.y;

    if (modifyCommand) {
      if (!selectedObject || modifyCommand === 'erase') return;
      if (!moveBase) { setMoveBase({ x: clickX, y: clickY }); return; }
      const dx = clickX - moveBase.x, dy = clickY - moveBase.y;
      const translate = (point: Point) => ({ x: point.x + dx, y: point.y + dy });
      const { group, index } = selectedObject;
      if (group === 'line') setDrawnLines((items) => {
        const source = items[index];
        if (!source) return items;
        const updated = { ...source, id: modifyCommand === 'copy' ? `line-${Date.now()}-${Math.random()}` : source.id, start: translate(source.start), end: translate(source.end) };
        return modifyCommand === 'copy' ? [...items, updated] : items.map((item, i) => i === index ? updated : item);
      });
      if (group === 'shape') setShapes((items) => {
        const source = items[index];
        if (!source) return items;
        const updated = { ...source, start: translate(source.start), end: translate(source.end) };
        return modifyCommand === 'copy' ? [...items, updated] : items.map((item, i) => i === index ? updated : item);
      });
      if (group === 'three') setThreePointShapes((items) => {
        const source = items[index];
        if (!source) return items;
        const updated = { ...source, points: source.points.map(translate) as [Point, Point, Point] };
        return modifyCommand === 'copy' ? [...items, updated] : items.map((item, i) => i === index ? updated : item);
      });
      setSelectedObject(null);
      setMoveBase(null);
      return;
    }
    if (drawingKind === 'unsupported') return;

    if (drawingKind === 'circle3p' || drawingKind === 'arc3p') {
      const next = [...pendingPoints, { x: clickX, y: clickY }];
      if (next.length < 3) { setPendingPoints(next); return; }
      if (!circumcircle(next[0], next[1], next[2])) {
        setDrawingMessage('Choose three distinct points that are not on the same straight line.');
        return;
      }
      setThreePointShapes((items) => [...items, { kind: drawingKind, points: [next[0], next[1], next[2]] }]);
      setPendingPoints([]);
      setDrawingMessage('');
      return;
    }

    if (!lineStart) {
      setLineStart({ x: clickX, y: clickY });
      return;
    }

    const end = { x: clickX, y: clickY };
    if (drawingKind !== 'line') {
      if (Math.hypot(end.x - lineStart.x, end.y - lineStart.y) < 1) return;
      setShapes((items) => [...items, { kind: drawingKind, start: lineStart, end }]);
      setLineStart(null);
      return;
    }
    setDrawnLines((lines) => [...lines, { id: `line-${Date.now()}-${lines.length}`, start: lineStart, end }]);
    setLineStart(end);
  };

  const selectObject = (event: React.MouseEvent<SVGElement>, group: 'line' | 'shape' | 'three', index: number) => {
    if (!modifyCommand) return;
    event.stopPropagation();
    if (modifyCommand === 'erase') {
      if (group === 'line') setDrawnLines((items) => items.filter((_, i) => i !== index));
      if (group === 'shape') setShapes((items) => items.filter((_, i) => i !== index));
      if (group === 'three') setThreePointShapes((items) => items.filter((_, i) => i !== index));
      return;
    }
    setSelectedObject({ group, index });
    setMoveBase(null);
  };

  const resetPractice = () => {
    setPracticeStep(0);
    setPracticeCenter(null);
    setPracticeSuccess(false);
    setDrawnLines([]);
    setShapes([]);
    setThreePointShapes([]);
    setPendingPoints([]);
    setDrawingMessage('');
    setLineStart(null);
    setSelectedObject(null);
    setMoveBase(null);
  };

  const finishLine = () => { setLineStart(null); setPendingPoints([]); setDrawingMessage(''); setSelectedObject(null); setMoveBase(null); setPolarAngle(null); };
  const undoLastLine = () => {
    if (threePointShapes.length) setThreePointShapes((items) => items.slice(0, -1));
    else if (shapes.length) setShapes((items) => items.slice(0, -1));
    else setDrawnLines((lines) => lines.slice(0, -1));
    setLineStart(null);
  };

  useEffect(() => {
    setLineStart(null);
    setPendingPoints([]);
    setDrawingMessage('');
    setSelectedObject(null);
    setMoveBase(null);
    setPolarAngle(null);
  }, [currentTool.id, currentVariation.id]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (activeTab === 'interactive' && event.key === 'Escape') finishLine();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab]);

  const toggleLayerVisibility = (layerId: string) => {
    setLayers(
      layers.map((l) => (l.id === layerId ? { ...l, on: !l.on } : l))
    );
  };

  return (
    <div
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      className="flex-1 flex flex-col bg-[#212226] text-[#e1e3e8] relative overflow-hidden select-none"
    >
      {/* AutoCAD Workspace Viewport Controls Header */}
      <div className="bg-[#1c1d22] border-b border-[#2b2e37] flex items-center justify-between px-3 py-1 text-xs">
        <div className="flex items-center space-x-2 text-[11px] font-mono text-[#8c92a2]">
          <span className="w-2 h-2 rounded-full bg-[#00ffff] animate-pulse" />
          <span className="text-[#d8dce6] font-medium">AutoCAD Model Space Viewport</span>
          <span className="text-[#5b6170]">•</span>
          <span>[2D Wireframe]</span>
        </div>

        {/* Mode Switcher inside Workspace */}
        <div className="flex items-center space-x-1">
          <div className="bg-[#141518] p-0.5 rounded-lg border border-[#2e313b] flex text-[11px]">
            <button
              onClick={() => setActiveTab('tutorial')}
              className={`px-3 py-1 rounded-md transition flex items-center space-x-1.5 ${
                activeTab === 'tutorial'
                  ? 'bg-[#007acc] text-white font-medium shadow-xs'
                  : 'text-[#8c92a2] hover:text-white'
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Tutorial & Video</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('interactive');
                resetPractice();
              }}
              className={`px-3 py-1 rounded-md transition flex items-center space-x-1.5 ${
                activeTab === 'interactive'
                  ? 'bg-[#007acc] text-white font-medium shadow-xs'
                  : 'text-[#8c92a2] hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-[#38bdf8]" />
              <span>Try CAD Simulator</span>
            </button>

          </div>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 relative overflow-hidden">
        {/* MODE 1: Tutorial Video & Step-by-Step Instructions */}
        {activeTab === 'tutorial' && (
          <TutorialPlayer
            tool={currentTool}
            variation={currentVariation}
            onNext={onNextVariation}
            onPrev={onPrevVariation}
            hasNext={hasNext}
            hasPrev={hasPrev}
            onSelectRelatedTool={onSelectRelatedTool}
            onLaunchPractice={() => {
              setActiveTab('interactive');
              resetPractice();
            }}
          />
        )}

        {/* MODE 2: Interactive CAD Practice Simulator */}
        {activeTab === 'interactive' && (
          <div
            onClick={handlePracticeClick}
            onMouseEnter={() => setPointerInside(true)}
            onMouseLeave={() => { setPointerInside(false); dragStartRef.current = null; setPolarAngle(null); }}
            onMouseDown={(e) => {
              if (e.button !== 0 || modifyCommand || lineStart || pendingPoints.length || drawingKind === 'unsupported' || (e.target as HTMLElement).closest('button')) return;
              const rect = e.currentTarget.getBoundingClientRect();
              dragStartRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            }}
            onMouseUp={(e) => {
              const start = dragStartRef.current;
              dragStartRef.current = null;
              if (!start || modifyCommand || lineStart) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const end = polarPoint(start, { x: e.clientX - rect.left, y: e.clientY - rect.top }).point;
              if (Math.hypot(end.x - start.x, end.y - start.y) < 5) return;
              if (drawingKind === 'circle3p' || drawingKind === 'arc3p') {
                setPendingPoints([start, end]);
              } else if (drawingKind === 'line') {
                setDrawnLines((items) => [...items, { id: `line-${Date.now()}-${Math.random()}`, start, end }]);
                setLineStart(end);
              } else if (drawingKind !== 'unsupported') {
                setShapes((items) => [...items, { kind: drawingKind, start, end }]);
              }
              skipClickRef.current = true;
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const rawPoint = { x: e.clientX - rect.left, y: e.clientY - rect.top };
              const anchor = !modifyCommand ? lineStart || dragStartRef.current || pendingPoints[pendingPoints.length - 1] : null;
              const { point, angle } = polarPoint(anchor, rawPoint);
              setPolarAngle(angle);
              setPracticeCurrentPos(point);
              onCoordinateHover?.(Math.round(point.x * 100) / 100, Math.round((rect.height - point.y) * 100) / 100);
              e.stopPropagation();
            }}
            className="w-full h-full bg-cad-grid relative cursor-cad-crosshair p-6 flex flex-col justify-between"
          >
            {/* Guidance HUD Banner at top */}
            <div onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} className="bg-[#1a1b20]/95 border border-[#353945] rounded-xl p-4 max-w-xl mx-auto shadow-2xl backdrop-blur-xs space-y-2 select-none z-20">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#38bdf8] uppercase">
                  SIMULATOR: {currentTool.name.toUpperCase()} – {currentVariation.name.toUpperCase()}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); resetPractice(); }}
                  className="text-xs text-[#8c92a2] hover:text-white flex items-center space-x-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="flex items-center gap-3 border-t border-[#353945] pt-2 text-xs">
                <button onClick={(e) => { e.stopPropagation(); finishLine(); }} className="text-[#38bdf8] hover:text-white">Finish line (Esc)</button>
                <button onClick={(e) => { e.stopPropagation(); undoLastLine(); }} disabled={!drawnLines.length && !shapes.length && !threePointShapes.length} className="text-[#8c92a2] hover:text-white disabled:opacity-40">Undo last</button>
                <button onClick={(e) => { e.stopPropagation(); resetPractice(); }} className="text-[#8c92a2] hover:text-white">Clear drawing</button>
              </div>

              {/* Dynamic Step Guidance based on Active Tool */}
              <p className="text-sm text-white">{modifyCommand ? (!selectedObject ? `Click an object to ${modifyCommand}.` : !moveBase ? 'Click a base point for the displacement.' : 'Click the destination point.') : drawingMessage || (drawingKind === 'unsupported' ? 'This tool variation is not yet available in the simulator.' : drawingKind === 'circle3p' || drawingKind === 'arc3p' ? `Click point ${pendingPoints.length + 1} of 3${drawingKind === 'arc3p' ? ' (start, through point, end)' : ''}.` : !lineStart ? `Click to place the ${['circle', 'diameter', 'ellipse'].includes(drawingKind) ? 'center' : 'first point'}.` : drawingKind === 'circle' ? 'Click to set the radius.' : drawingKind === 'diameter' ? 'Click to set the diameter.' : drawingKind === 'circle2p' ? 'Click the opposite end of the diameter.' : drawingKind === 'ellipse' ? 'Click to set the horizontal and vertical radii.' : drawingKind === 'rectangle' ? 'Click the opposite corner.' : drawingKind === 'ray' || drawingKind === 'xline' ? 'Click a second point to set the direction.' : 'Click to add a connected segment. Press Esc to finish.')}</p>
              {false && practiceStep === 0 && (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">
                    {currentTool.id === 'circle'
                      ? 'Step 1: Click anywhere on the drawing grid to specify center point.'
                      : currentTool.id === 'line' || currentTool.id === 'pline'
                      ? 'Step 1: Click anywhere on the drawing grid to specify start point.'
                      : currentTool.id === 'rectangle'
                      ? 'Step 1: Click on the grid to specify the first corner.'
                      : currentTool.id === 'arc'
                      ? 'Step 1: Click first point of the arc.'
                      : currentTool.id === 'dimension' || currentTool.id === 'dimlinear'
                      ? 'Step 1: Snap to first extension line origin.'
                      : currentTool.category === 'Modify'
                      ? 'Step 1: Click object to select for modification.'
                      : `Step 1: Click in workspace to activate ${currentTool.name}.`}
                  </p>
                  <p className="text-xs text-[#9aa0ae]">
                    Notice the AutoCAD crosshair tracking your cursor with live WCS coordinate readouts.
                  </p>
                </div>
              )}

              {practiceStep === 1 && (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#38bdf8]">
                    {currentTool.id === 'circle'
                      ? 'Step 2: Move cursor or enter a radius value, then click to finish.'
                      : currentTool.id === 'line' || currentTool.id === 'pline'
                      ? 'Step 2: Move cursor and click to specify endpoint.'
                      : currentTool.id === 'rectangle'
                      ? 'Step 2: Drag and click to specify opposite corner.'
                      : currentTool.id === 'arc'
                      ? 'Step 2: Move cursor and click to define arc curvature.'
                      : currentTool.id === 'dimension' || currentTool.id === 'dimlinear'
                      ? 'Step 2: Click second origin to pull dimension string.'
                      : 'Step 2: Specify destination displacement point.'}
                  </p>
                  <div className="flex items-center space-x-3 pt-1">
                    <span className="text-xs text-white">
                      {currentTool.id === 'circle' ? 'Radius:' : 'Dimension / Length:'}
                    </span>
                    <input
                      type="number"
                      value={radiusInput}
                      onChange={(e) => setRadiusInput(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-20 bg-[#121316] border border-[#3b4050] rounded px-2 py-1 text-xs font-mono text-white"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPracticeStep(2);
                        setPracticeSuccess(true);
                      }}
                      className="px-3 py-1 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-medium rounded"
                    >
                      Enter
                    </button>
                  </div>
                </div>
              )}

              {practiceStep === 2 && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-700/60 rounded-lg flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs text-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-[#52c41a]" />
                    <span className="font-semibold">
                      Excellent! {currentTool.name} completed successfully at ({Math.round(practiceCenter?.x || 0)}, {Math.round(practiceCenter?.y || 0)}).
                    </span>
                  </div>
                  <button
                    onClick={resetPractice}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs rounded font-medium"
                  >
                    Draw Another
                  </button>
                </div>
              )}
            </div>

            {/* Interactive SVG Geometry Drawing Surface */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {threePointShapes.map(({ kind, points }, index) => {
                const circle = circumcircle(...points);
                if (!circle) return null;
                if (kind === 'circle3p') return <circle key={`three-${index}`} cx={circle.center.x} cy={circle.center.y} r={circle.radius} fill="none" stroke={selectedObject?.group === 'three' && selectedObject.index === index ? '#fbbf24' : '#00ffff'} strokeWidth="2.5" style={{ pointerEvents: modifyCommand ? 'stroke' : 'none', cursor: 'pointer' }} onClick={(e) => selectObject(e, 'three', index)} />;
                const angle = (point: Point) => (Math.atan2(point.y - circle.center.y, point.x - circle.center.x) + Math.PI * 2) % (Math.PI * 2);
                const start = angle(points[0]), middle = angle(points[1]), end = angle(points[2]);
                const clockwiseSweep = (end - start + Math.PI * 2) % (Math.PI * 2);
                const clockwise = (middle - start + Math.PI * 2) % (Math.PI * 2) <= clockwiseSweep;
                const sweep = clockwise ? clockwiseSweep : Math.PI * 2 - clockwiseSweep;
                return <path key={`three-${index}`} d={`M ${points[0].x} ${points[0].y} A ${circle.radius} ${circle.radius} 0 ${sweep > Math.PI ? 1 : 0} ${clockwise ? 1 : 0} ${points[2].x} ${points[2].y}`} fill="none" stroke={selectedObject?.group === 'three' && selectedObject.index === index ? '#fbbf24' : '#00ffff'} strokeWidth="2.5" style={{ pointerEvents: modifyCommand ? 'stroke' : 'none', cursor: 'pointer' }} onClick={(e) => selectObject(e, 'three', index)} />;
              })}
              {pendingPoints.map((point, index) => <circle key={`pending-${index}`} cx={point.x} cy={point.y} r="4" fill="#38bdf8" />)}
              {polarAngle !== null && pointerInside && (() => {
                const anchor = lineStart || dragStartRef.current || pendingPoints[pendingPoints.length - 1];
                if (!anchor) return null;
                const horizontal = polarAngle === 0 || polarAngle === 180;
                return <g>
                  <line x1={horizontal ? anchor.x - 10000 : anchor.x} y1={horizontal ? anchor.y : anchor.y - 10000} x2={horizontal ? anchor.x + 10000 : anchor.x} y2={horizontal ? anchor.y : anchor.y + 10000} stroke="#29e34d" strokeWidth="1" strokeDasharray="5 4" />
                  <path d={`M ${practiceCurrentPos.x - 5} ${practiceCurrentPos.y - 5} l 10 10 M ${practiceCurrentPos.x + 5} ${practiceCurrentPos.y - 5} l -10 10`} stroke="#29e34d" strokeWidth="1.5" />
                </g>;
              })()}
              {drawingKind === 'arc3p' && pendingPoints.length === 1 && pointerInside && (() => {
                const start = pendingPoints[0];
                const end = practiceCurrentPos;
                const dx = end.x - start.x, dy = end.y - start.y;
                const distance = Math.hypot(dx, dy);
                if (distance < 1) return null;
                const offset = 42;
                const nx = -dy / distance * offset, ny = dx / distance * offset;
                const angle = Math.atan2(dy, dx);
                const radius = Math.min(115, Math.max(35, distance * 0.55));
                const angleEnd = { x: start.x + radius * Math.cos(angle), y: start.y + radius * Math.sin(angle) };
                return <g>
                  <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#e6a700" strokeWidth="1.5" strokeDasharray="15 10" />
                  <path d={`M ${start.x} ${start.y} L ${start.x + nx} ${start.y + ny} L ${end.x + nx} ${end.y + ny} L ${end.x} ${end.y}`} fill="none" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 3" />
                  <line x1={start.x} y1={start.y} x2={start.x + radius} y2={start.y} stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 3" />
                  <path d={`M ${start.x + radius} ${start.y} A ${radius} ${radius} 0 ${Math.abs(angle) > Math.PI ? 1 : 0} ${angle >= 0 ? 1 : 0} ${angleEnd.x} ${angleEnd.y}`} fill="none" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 3" />
                </g>;
              })()}
              {shapes.map((shape, index) => {
                const { start, end, kind } = shape;
                const common = { fill: 'none', stroke: selectedObject?.group === 'shape' && selectedObject.index === index ? '#fbbf24' : '#00ffff', strokeWidth: 2.5, style: { pointerEvents: modifyCommand ? 'stroke' as const : 'none' as const, cursor: 'pointer' }, onClick: (e: React.MouseEvent<SVGElement>) => selectObject(e, 'shape', index) };
                if (kind === 'circle' || kind === 'diameter' || kind === 'circle2p') return <circle key={index} cx={kind === 'circle2p' ? (start.x + end.x) / 2 : start.x} cy={kind === 'circle2p' ? (start.y + end.y) / 2 : start.y} r={Math.hypot(end.x - start.x, end.y - start.y) / (kind === 'circle' ? 1 : 2)} {...common} />;
                if (kind === 'ellipse') return <ellipse key={index} cx={start.x} cy={start.y} rx={Math.abs(end.x - start.x)} ry={Math.abs(end.y - start.y)} {...common} />;
                if (kind === 'rectangle') return <rect key={index} x={Math.min(start.x, end.x)} y={Math.min(start.y, end.y)} width={Math.abs(end.x - start.x)} height={Math.abs(end.y - start.y)} {...common} />;
                const length = Math.hypot(end.x - start.x, end.y - start.y);
                const dx = (end.x - start.x) / length * 10000;
                const dy = (end.y - start.y) / length * 10000;
                return <line key={index} x1={kind === 'xline' ? start.x - dx : start.x} y1={kind === 'xline' ? start.y - dy : start.y} x2={start.x + dx} y2={start.y + dy} {...common} />;
              })}
              {drawnLines.map((line, index) => (
                <line
                  key={line.id}
                  x1={line.start.x}
                  y1={line.start.y}
                  x2={line.end.x}
                  y2={line.end.y}
                  stroke={selectedObject?.group === 'line' && selectedObject.index === index ? '#fbbf24' : '#00ffff'}
                  strokeWidth="2.5"
                  style={{ pointerEvents: modifyCommand ? 'stroke' : 'none', cursor: 'pointer' }}
                  onClick={(e) => selectObject(e, 'line', index)}
                />
              ))}
              {(() => {
                const start = lineStart || dragStartRef.current;
                const end = practiceCurrentPos;
                if (!start || modifyCommand || drawingKind === 'unsupported') return null;
                const dx = end.x - start.x, dy = end.y - start.y;
                const distance = Math.hypot(dx, dy);
                const style = { fill: 'none', stroke: '#e1e8f0', strokeWidth: 1.5 };
                return <g>
                  {drawingKind === 'circle' && <circle cx={start.x} cy={start.y} r={distance} {...style} />}
                  {drawingKind === 'diameter' && <circle cx={start.x} cy={start.y} r={distance / 2} {...style} />}
                  {drawingKind === 'circle2p' && <circle cx={(start.x + end.x) / 2} cy={(start.y + end.y) / 2} r={distance / 2} {...style} />}
                  {drawingKind === 'ellipse' && <ellipse cx={start.x} cy={start.y} rx={Math.abs(dx)} ry={Math.abs(dy)} {...style} />}
                  {drawingKind === 'rectangle' && <rect x={Math.min(start.x, end.x)} y={Math.min(start.y, end.y)} width={Math.abs(dx)} height={Math.abs(dy)} fill="#1d4e89" fillOpacity="0.35" stroke="#e1e8f0" strokeWidth="1.5" />}
                  {['line', 'ray', 'xline'].includes(drawingKind) && <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} {...style} />}
                  <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#fbbf24" strokeWidth="1" strokeDasharray="6 5" />
                  <rect x={start.x - 3} y={start.y - 3} width="6" height="6" fill="#1b1c20" stroke="#fff" />
                </g>;
              })()}
              {pendingPoints.length === 2 && drawingKind === 'arc3p' && (() => {
                const points: [Point, Point, Point] = [pendingPoints[0], pendingPoints[1], practiceCurrentPos];
                const circle = circumcircle(...points);
                if (!circle) return null;
                const angle = (point: Point) => (Math.atan2(point.y - circle.center.y, point.x - circle.center.x) + Math.PI * 2) % (Math.PI * 2);
                const start = angle(points[0]), middle = angle(points[1]), end = angle(points[2]);
                const clockwiseSweep = (end - start + Math.PI * 2) % (Math.PI * 2);
                const clockwise = (middle - start + Math.PI * 2) % (Math.PI * 2) <= clockwiseSweep;
                const sweep = clockwise ? clockwiseSweep : Math.PI * 2 - clockwiseSweep;
                const dx = points[2].x - points[1].x, dy = points[2].y - points[1].y;
                const length = Math.hypot(dx, dy);
                const nx = length ? -dy / length * 38 : 0, ny = length ? dx / length * 38 : 0;
                const guideRadius = Math.min(180, Math.max(45, length * 0.7));
                const guideAngle = Math.atan2(dy, dx);
                const guideEnd = { x: points[1].x + guideRadius * Math.cos(guideAngle), y: points[1].y + guideRadius * Math.sin(guideAngle) };
                return <g>
                  <path d={`M ${points[0].x} ${points[0].y} A ${circle.radius} ${circle.radius} 0 ${sweep > Math.PI ? 1 : 0} ${clockwise ? 1 : 0} ${points[2].x} ${points[2].y}`} fill="none" stroke="#e1e8f0" strokeWidth="1.5" />
                  <line x1={points[1].x} y1={points[1].y} x2={points[2].x} y2={points[2].y} stroke="#e6a700" strokeWidth="1.5" strokeDasharray="15 10" />
                  <path d={`M ${points[1].x} ${points[1].y} L ${points[1].x + nx} ${points[1].y + ny} L ${points[2].x + nx} ${points[2].y + ny} L ${points[2].x} ${points[2].y}`} fill="none" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 3" />
                  <line x1={points[1].x} y1={points[1].y} x2={points[1].x + guideRadius} y2={points[1].y} stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 3" />
                  <path d={`M ${points[1].x + guideRadius} ${points[1].y} A ${guideRadius} ${guideRadius} 0 0 ${guideAngle >= 0 ? 1 : 0} ${guideEnd.x} ${guideEnd.y}`} fill="none" stroke="#9ca3af" strokeWidth="1" strokeDasharray="2 3" />
                </g>;
              })()}
              {pendingPoints.length === 2 && drawingKind === 'circle3p' && (() => {
                const circle = circumcircle(pendingPoints[0], pendingPoints[1], practiceCurrentPos);
                return circle && <circle cx={circle.center.x} cy={circle.center.y} r={circle.radius} fill="none" stroke="#e1e8f0" strokeWidth="1.5" />;
              })()}
              {/* Practice Anchor / Center Point */}
              {practiceCenter && (
                <g>
                  {/* Yellow Center / Endpoint Osnap Marker */}
                  <circle cx={practiceCenter.x} cy={practiceCenter.y} r="5" fill="none" stroke="#ffff00" strokeWidth="2" />
                  <line x1={practiceCenter.x - 12} y1={practiceCenter.y} x2={practiceCenter.x + 12} y2={practiceCenter.y} stroke="#ffff00" strokeWidth="1.5" />
                  <line x1={practiceCenter.x} y1={practiceCenter.y - 12} x2={practiceCenter.x} y2={practiceCenter.y + 12} stroke="#ffff00" strokeWidth="1.5" />
                  <text x={practiceCenter.x + 14} y={practiceCenter.y - 8} fill="#ffff00" fontSize="11" fontFamily="JetBrains Mono">
                    Pt 1 ({Math.round(practiceCenter.x)}, {Math.round(practiceCenter.y)})
                  </text>
                </g>
              )}

              {/* Rubberband during cursor movement (Step 1) */}
              {practiceStep === 1 && practiceCenter && (
                <g>
                  {/* Circle Mode */}
                  {currentTool.id === 'circle' && (
                    <>
                      <line
                        x1={practiceCenter.x}
                        y1={practiceCenter.y}
                        x2={practiceCurrentPos.x}
                        y2={practiceCurrentPos.y}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                        strokeDasharray="4,4"
                      />
                      <circle
                        cx={practiceCenter.x}
                        cy={practiceCenter.y}
                        r={Math.hypot(practiceCurrentPos.x - practiceCenter.x, practiceCurrentPos.y - practiceCenter.y)}
                        fill="none"
                        stroke="#00ffff"
                        strokeWidth="2"
                      />
                    </>
                  )}

                  {/* Line / Polyline Mode */}
                  {(currentTool.id === 'line' || currentTool.id === 'pline' || currentTool.category === 'Modify') && (
                    <line
                      x1={practiceCenter.x}
                      y1={practiceCenter.y}
                      x2={practiceCurrentPos.x}
                      y2={practiceCurrentPos.y}
                      stroke="#00ffff"
                      strokeWidth="2.5"
                    />
                  )}

                  {/* Rectangle Mode */}
                  {currentTool.id === 'rectangle' && (
                    <rect
                      x={Math.min(practiceCenter.x, practiceCurrentPos.x)}
                      y={Math.min(practiceCenter.y, practiceCurrentPos.y)}
                      width={Math.abs(practiceCurrentPos.x - practiceCenter.x)}
                      height={Math.abs(practiceCurrentPos.y - practiceCenter.y)}
                      fill="none"
                      stroke="#00ffff"
                      strokeWidth="2"
                    />
                  )}

                  {/* Dimension Mode */}
                  {(currentTool.id === 'dimension' || currentTool.id === 'dimlinear' || currentTool.id === 'dim-aligned') && (
                    <>
                      <line
                        x1={practiceCenter.x}
                        y1={practiceCenter.y}
                        x2={practiceCurrentPos.x}
                        y2={practiceCenter.y}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={practiceCenter.x}
                        y1={practiceCenter.y - 15}
                        x2={practiceCenter.x}
                        y2={practiceCenter.y + 15}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={practiceCurrentPos.x}
                        y1={practiceCenter.y - 15}
                        x2={practiceCurrentPos.x}
                        y2={practiceCenter.y + 15}
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                      />
                    </>
                  )}

                  {/* Dynamic Input Tag */}
                  <rect
                    x={practiceCurrentPos.x + 15}
                    y={practiceCurrentPos.y - 12}
                    width="120"
                    height="24"
                    rx="4"
                    fill="#15171d"
                    stroke="#38bdf8"
                    strokeWidth="1"
                  />
                  <text
                    x={practiceCurrentPos.x + 22}
                    y={practiceCurrentPos.y + 4}
                    fill="#ffffff"
                    fontSize="11"
                    fontFamily="JetBrains Mono"
                  >
                    Dist: {Math.round(Math.hypot(practiceCurrentPos.x - practiceCenter.x, practiceCurrentPos.y - practiceCenter.y))}
                  </text>
                </g>
              )}

              {/* Final Finished Geometry (Step 2) */}
              {practiceStep === 2 && practiceCenter && (
                <g>
                  {currentTool.id === 'circle' ? (
                    <>
                      <circle
                        cx={practiceCenter.x}
                        cy={practiceCenter.y}
                        r={parseFloat(radiusInput) || 60}
                        fill="none"
                        stroke="#00ffff"
                        strokeWidth="2.5"
                      />
                      <line
                        x1={practiceCenter.x}
                        y1={practiceCenter.y}
                        x2={practiceCenter.x + (parseFloat(radiusInput) || 60)}
                        y2={practiceCenter.y}
                        stroke="#ff3b30"
                        strokeWidth="1.5"
                      />
                      <text
                        x={practiceCenter.x + (parseFloat(radiusInput) || 60) / 2}
                        y={practiceCenter.y - 6}
                        fill="#ff3b30"
                        fontSize="11"
                        fontFamily="JetBrains Mono"
                        fontWeight="bold"
                      >
                        R {radiusInput}
                      </text>
                    </>
                  ) : currentTool.id === 'rectangle' ? (
                    <rect
                      x={practiceCenter.x}
                      y={practiceCenter.y}
                      width={parseFloat(radiusInput) * 2 || 140}
                      height={parseFloat(radiusInput) || 80}
                      fill="none"
                      stroke="#00ffff"
                      strokeWidth="2.5"
                    />
                  ) : (
                    <>
                      <line
                        x1={practiceCenter.x}
                        y1={practiceCenter.y}
                        x2={practiceCenter.x + (parseFloat(radiusInput) * 2 || 160)}
                        y2={practiceCenter.y}
                        stroke="#00ffff"
                        strokeWidth="2.5"
                      />
                      <circle cx={practiceCenter.x + (parseFloat(radiusInput) * 2 || 160)} cy={practiceCenter.y} r="4" fill="#00ffff" />
                    </>
                  )}
                </g>
              )}
            </svg>
            {pointerInside && !modifyCommand && drawingKind !== 'unsupported' && (() => {
              const start = lineStart || dragStartRef.current || pendingPoints[pendingPoints.length - 1];
              const dx = start ? practiceCurrentPos.x - start.x : 0;
              const dy = start ? practiceCurrentPos.y - start.y : 0;
              const distance = Math.hypot(dx, dy);
              const angle = (Math.atan2(-dy, dx) * 180 / Math.PI + 360) % 360;
              const measurements = !start ? [`X ${practiceCurrentPos.x.toFixed(2)}`, `Y ${practiceCurrentPos.y.toFixed(2)}`]
                : drawingKind === 'rectangle' ? [`Width ${Math.abs(dx).toFixed(2)}`, `Height ${Math.abs(dy).toFixed(2)}`]
                : drawingKind === 'ellipse' ? [`X radius ${Math.abs(dx).toFixed(2)}`, `Y radius ${Math.abs(dy).toFixed(2)}`]
                : drawingKind === 'circle' ? [`Radius ${distance.toFixed(2)}`]
                : drawingKind === 'diameter' || drawingKind === 'circle2p' ? [`Diameter ${distance.toFixed(2)}`]
                : [`Distance ${distance.toFixed(2)}`, `Angle ${angle.toFixed(1)}°`];
              const isArcGuide = drawingKind === 'arc3p' && pendingPoints.length > 0;
              return <div className="absolute pointer-events-none z-10" style={{ left: practiceCurrentPos.x, top: practiceCurrentPos.y }}>
                <div className="absolute -left-6 top-0 w-12 border-t border-white/80" />
                <div className="absolute left-0 -top-6 h-12 border-l border-white/80" />
                <div className="absolute -left-1 -top-1 w-2 h-2 border border-white bg-[#1b1c20]" />
                {polarAngle !== null && <div className="absolute left-4 -top-8 whitespace-nowrap bg-[#c8c8c8] border border-black px-2 py-0.5 text-xs text-black shadow">Polar: {distance.toFixed(2)} &lt; {polarAngle}°</div>}
                {isArcGuide ? <>
                  <div className="absolute whitespace-nowrap bg-[#c8c8c8] border border-black px-1.5 py-0.5 text-xs text-black shadow" style={{ left: -Math.max(30, Math.abs(dx) / 2), top: -Math.max(25, Math.abs(dy) / 2) }}>
                    {Math.min(angle, 360 - angle).toFixed(0)}°
                  </div>
                  <div className="absolute whitespace-nowrap bg-white border border-black px-1 text-xs text-black shadow" style={{ left: -dx / 2 - 18, top: -dy / 2 + 18 }}>
                    <span className="bg-[#0078d7] text-white">{distance.toFixed(4)}</span>
                  </div>
                  <div className="absolute left-4 top-4 whitespace-nowrap bg-[#c8c8c8] border border-black px-2 py-1 text-xs text-black shadow">
                    {pendingPoints.length === 1 ? 'Specify second point of arc' : 'Specify end point of arc'}
                  </div>
                </> : <div className="absolute left-4 top-4 flex flex-wrap gap-1 whitespace-nowrap font-mono text-xs">
                  {measurements.map((value) => <span key={value} className="border border-[#8793a2] bg-[#1d2733] px-1.5 py-1 text-white shadow">{value}</span>)}
                </div>}
              </div>;
            })()}
          </div>
        )}

        {/* MODE 3: Sample Architectural Floor Plan View */}
        {activeTab === 'blueprint' && (
          <div className="w-full h-full bg-cad-grid relative p-4 flex flex-col justify-between">
            {/* Layer Control Bar */}
            <div className="absolute top-4 left-4 z-20 bg-[#1a1b20]/95 border border-[#343845] rounded-lg p-2.5 shadow-xl text-xs space-y-2 backdrop-blur-xs">
              <div className="flex items-center justify-between space-x-4">
                <span className="font-semibold text-white flex items-center space-x-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>Architectural CAD Layers</span>
                </span>
                <span className="text-[10px] text-[#868d9e]">Click color to toggle</span>
              </div>

              <div className="flex flex-wrap gap-1.5 max-w-md">
                {layers.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => toggleLayerVisibility(l.id)}
                    className={`px-2 py-1 rounded text-[11px] font-mono flex items-center space-x-1.5 border transition ${
                      l.on
                        ? 'bg-[#252831] border-[#3e4453] text-white'
                        : 'bg-[#151619] border-[#22242a] text-[#555964] line-through'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: l.on ? l.color : '#444' }}
                    />
                    <span>{l.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Architectural Drawing SVG Canvas */}
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-full h-full max-w-4xl max-h-[520px]" viewBox="0 0 600 480">
                {ARCHITECTURAL_FLOOR_PLAN_ELEMENTS.map((elem) => {
                  const layerConfig = layers.find((l) => l.id === elem.layer);
                  if (layerConfig && !layerConfig.on) return null;
                  const strokeColor = layerConfig?.color || '#ffffff';

                  if (elem.type === 'line') {
                    return (
                      <line
                        key={elem.id}
                        x1={elem.x1}
                        y1={elem.y1}
                        x2={elem.x2}
                        y2={elem.y2}
                        stroke={strokeColor}
                        strokeWidth={elem.layer === 'a-wall' ? 2 : 1}
                        strokeDasharray={elem.dash}
                      />
                    );
                  }

                  if (elem.type === 'rect') {
                    return (
                      <rect
                        key={elem.id}
                        x={elem.x1}
                        y={elem.y1}
                        width={elem.width}
                        height={elem.height}
                        fill={elem.layer === 'a-wall' ? strokeColor : 'none'}
                        stroke={strokeColor}
                        strokeWidth="1.5"
                      />
                    );
                  }

                  if (elem.type === 'circle') {
                    return (
                      <circle
                        key={elem.id}
                        cx={elem.cx}
                        cy={elem.cy}
                        r={elem.r}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="1.5"
                      />
                    );
                  }

                  if (elem.type === 'arc') {
                    // Draw door swing arc
                    return (
                      <path
                        key={elem.id}
                        d={`M ${elem.cx} ${elem.cy} A ${elem.r} ${elem.r} 0 0 1 ${elem.cx! - elem.r!} ${elem.cy}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="1.2"
                        strokeDasharray="2,2"
                      />
                    );
                  }

                  if (elem.type === 'text') {
                    return (
                      <text
                        key={elem.id}
                        x={elem.x1}
                        y={elem.y1}
                        fill={strokeColor}
                        fontSize="9"
                        fontFamily="JetBrains Mono"
                        fontWeight="600"
                      >
                        {elem.text}
                      </text>
                    );
                  }

                  return null;
                })}
              </svg>
            </div>
          </div>
        )}

        {/* ================= HUD CONTROLS ================= */}

        {/* 1. Autodesk ViewCube in Top-Right */}
        <div className="absolute top-4 right-4 z-20 flex flex-col items-center select-none pointer-events-auto">
          <div className="w-20 h-20 bg-[#292c35]/90 border border-[#414757] rounded-lg shadow-2xl relative flex items-center justify-center p-1 backdrop-blur-xs hover:border-[#007acc] transition group">
            {/* Compass labels around ViewCube */}
            <span className="absolute top-0.5 text-[9px] font-bold text-[#868d9e]">N</span>
            <span className="absolute bottom-0.5 text-[9px] font-bold text-[#868d9e]">S</span>
            <span className="absolute left-1 text-[9px] font-bold text-[#868d9e]">W</span>
            <span className="absolute right-1 text-[9px] font-bold text-[#868d9e]">E</span>

            {/* Central 3D Cube face */}
            <div className="w-12 h-12 bg-[#363a46] group-hover:bg-[#007acc]/40 border border-[#52596d] rounded flex flex-col items-center justify-center shadow-inner cursor-pointer">
              <span className="text-[10px] font-bold text-white tracking-wider font-mono">
                TOP
              </span>
              <span className="text-[8px] text-[#9aa0ae] font-mono">WCS</span>
            </div>
          </div>
        </div>

        {/* 2. Navigation Bar (Right vertical bar: Pan, Zoom, Orbit) */}
        <div className="absolute top-28 right-4 z-20 bg-[#1e2025]/90 border border-[#3b4050] rounded-md p-1 flex flex-col space-y-1 shadow-lg text-[#8c92a2]">
          <button
            onClick={() => alert('Pan Realtime: Click and drag to pan.')}
            className="p-1.5 hover:bg-[#2d313c] hover:text-white rounded"
            title="Pan (P)"
          >
            <Hand className="w-4 h-4" />
          </button>
          <button
            onClick={() => alert('Zoom Extents: Fit all objects into viewport.')}
            className="p-1.5 hover:bg-[#2d313c] hover:text-white rounded"
            title="Zoom Extents (Z, E)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => alert('3D Orbit: Free orbit around model.')}
            className="p-1.5 hover:bg-[#2d313c] hover:text-white rounded"
            title="3D Orbit"
          >
            <Rotate3d className="w-4 h-4" />
          </button>
        </div>

        {/* 3. UCS Coordinate Icon in Bottom-Left Corner */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none select-none">
          <svg className="w-16 h-16" viewBox="0 0 60 60">
            {/* Origin Box */}
            <rect x="10" y="42" width="6" height="6" fill="none" stroke="#ffffff" strokeWidth="1.2" />
            {/* X-axis (Red Arrow) */}
            <line x1="16" y1="45" x2="48" y2="45" stroke="#ef4444" strokeWidth="2" />
            <polygon points="48,42 54,45 48,48" fill="#ef4444" />
            <text x="50" y="55" fill="#ef4444" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">
              X
            </text>
            {/* Y-axis (Green Arrow) */}
            <line x1="13" y1="42" x2="13" y2="10" stroke="#22c55e" strokeWidth="2" />
            <polygon points="10,10 13,4 16,10" fill="#22c55e" />
            <text x="18" y="14" fill="#22c55e" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">
              Y
            </text>
            {/* WCS Label */}
            <text x="24" y="36" fill="#8c92a2" fontSize="9" fontFamily="JetBrains Mono">
              WCS
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
