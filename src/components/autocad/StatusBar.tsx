import React, { useState } from 'react';
import { formatCoordinates } from '../../utils/cadEngine';
import {
  Grid,
  Magnet,
  Maximize2,
  Compass,
  Crosshair,
  Settings2,
  Check,
  ChevronUp,
  Cpu,
  Monitor,
} from 'lucide-react';

interface StatusBarProps {
  cursorCoords: { x: number; y: number };
}

export const StatusBar: React.FC<StatusBarProps> = ({ cursorCoords }) => {
  const [activeSpace, setActiveSpace] = useState<'MODEL' | 'LAYOUT1' | 'LAYOUT2'>('MODEL');

  // Status bar toggles
  const [gridOn, setGridOn] = useState(true);
  const [snapOn, setSnapOn] = useState(false);
  const [orthoOn, setOrthoOn] = useState(true);
  const [polarOn, setPolarOn] = useState(false);
  const [isoDraftOn, setIsoDraftOn] = useState(false);
  const [osnapTrackOn, setOsnapTrackOn] = useState(true);
  const [osnapOn, setOsnapOn] = useState(true);
  const [lineweightOn, setLineweightOn] = useState(true);
  const [dynInputOn, setDynInputOn] = useState(true);
  const [quickPropsOn, setQuickPropsOn] = useState(false);
  const [annotationScale, setAnnotationScale] = useState('1:1');
  const [showOsnapMenu, setShowOsnapMenu] = useState(false);

  // Osnap modes
  const [osnapModes, setOsnapModes] = useState({
    endpoint: true,
    midpoint: true,
    center: true,
    node: false,
    quadrant: true,
    intersection: true,
    extension: false,
    perpendicular: true,
    tangent: true,
    nearest: false,
  });

  const toggleOsnapMode = (mode: keyof typeof osnapModes) => {
    setOsnapModes((prev) => ({ ...prev, [mode]: !prev[mode] }));
  };

  return (
    <div className="bg-[#1a1b1f] border-t border-[#2d3038] text-[11px] font-mono text-[#a5abbb] select-none flex items-center justify-between px-2 py-1 relative z-20">
      {/* Left: Model / Layout Tabs & Live Coordinates */}
      <div className="flex items-center space-x-2">
        {/* Model & Layout Tabs */}
        <div className="flex items-center bg-[#141518] rounded border border-[#2b2e38] overflow-hidden text-[10px]">
          {(['MODEL', 'LAYOUT1', 'LAYOUT2'] as const).map((space) => (
            <button
              key={space}
              onClick={() => setActiveSpace(space)}
              className={`px-2 py-0.5 transition font-semibold ${
                activeSpace === space
                  ? 'bg-[#007acc] text-white'
                  : 'text-[#8c92a2] hover:text-white'
              }`}
            >
              {space}
            </button>
          ))}
        </div>

        {/* Live Coordinate Display */}
        <div className="bg-[#141518] px-2 py-0.5 rounded border border-[#2b2e38] text-[10px] text-white">
          <span className="text-[#8c92a2] mr-1">XYZ:</span>
          <span>{formatCoordinates(cursorCoords.x, cursorCoords.y, 0)}</span>
        </div>
      </div>

      {/* Right: Interactive AutoCAD Status Bar Toggles */}
      <div className="flex items-center space-x-1">
        {/* Grid Display (F7) */}
        <button
          onClick={() => setGridOn(!gridOn)}
          className={`p-1 rounded transition border ${
            gridOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Grid Display (F7) [Ctrl+G]"
        >
          <Grid className="w-3.5 h-3.5" />
        </button>

        {/* Snap Mode (F9) */}
        <button
          onClick={() => setSnapOn(!snapOn)}
          className={`p-1 rounded transition border ${
            snapOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Snap Mode (F9)"
        >
          <Magnet className="w-3.5 h-3.5" />
        </button>

        {/* Dynamic Input (F12) */}
        <button
          onClick={() => setDynInputOn(!dynInputOn)}
          className={`p-1 rounded transition border ${
            dynInputOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Dynamic Input (F12)"
        >
          <span className="text-[10px] font-bold px-0.5">DYN</span>
        </button>

        {/* Ortho Mode (F8) */}
        <button
          onClick={() => {
            setOrthoOn(!orthoOn);
            if (!orthoOn) setPolarOn(false);
          }}
          className={`p-1 rounded transition border ${
            orthoOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Ortho Mode (F8) - Restricts cursor to orthogonal directions"
        >
          <span className="text-[10px] font-bold px-0.5">ORTHO</span>
        </button>

        {/* Polar Tracking (F10) */}
        <button
          onClick={() => {
            setPolarOn(!polarOn);
            if (!polarOn) setOrthoOn(false);
          }}
          className={`p-1 rounded transition border ${
            polarOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Polar Tracking (F10)"
        >
          <Compass className="w-3.5 h-3.5" />
        </button>

        {/* Object Snap Tracking (F11) */}
        <button
          onClick={() => setOsnapTrackOn(!osnapTrackOn)}
          className={`p-1 rounded transition border ${
            osnapTrackOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Object Snap Tracking (F11)"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>

        {/* 2D Object Snap (F3) + Settings Dropdown */}
        <div className="relative flex items-center">
          <button
            onClick={() => setOsnapOn(!osnapOn)}
            className={`p-1 rounded-l transition border-y border-l ${
              osnapOn
                ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
                : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
            }`}
            title="2D Object Snap (F3)"
          >
            <span className="text-[10px] font-bold px-0.5">OSNAP</span>
          </button>
          <button
            onClick={() => setShowOsnapMenu(!showOsnapMenu)}
            className="p-1 bg-[#18191d] hover:bg-[#282b35] text-[#8c92a2] hover:text-white rounded-r border border-[#2d3039]"
            title="Object Snap Settings"
          >
            <ChevronUp className="w-2.5 h-2.5" />
          </button>

          {/* Osnap Settings Popup */}
          {showOsnapMenu && (
            <div className="absolute bottom-full right-0 mb-1 w-56 bg-[#1f2128] border border-[#3b4050] rounded-lg shadow-2xl p-2 z-50 text-xs">
              <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#2e313d] text-[10px] uppercase font-bold text-[#8c92a2]">
                <span>Active 2D Osnaps (F3)</span>
                <button
                  onClick={() => setShowOsnapMenu(false)}
                  className="text-[#6c7282] hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1">
                {(Object.keys(osnapModes) as (keyof typeof osnapModes)[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => toggleOsnapMode(mode)}
                    className="w-full text-left px-2 py-1 rounded flex items-center justify-between hover:bg-[#2c303c] transition capitalize"
                  >
                    <span className="text-[#d0d4de]">{mode}</span>
                    {osnapModes[mode] && <Check className="w-3.5 h-3.5 text-[#52c41a]" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Lineweight Display */}
        <button
          onClick={() => setLineweightOn(!lineweightOn)}
          className={`p-1 rounded transition border ${
            lineweightOn
              ? 'bg-[#007acc]/30 text-[#38bdf8] border-[#007acc]/60'
              : 'bg-[#18191d] text-[#697082] border-transparent hover:text-white'
          }`}
          title="Show / Hide Lineweight"
        >
          <span className="text-[10px] font-bold px-0.5">LWT</span>
        </button>

        {/* Annotation Scale Selector */}
        <div className="bg-[#141518] px-2 py-0.5 rounded border border-[#2b2e38] text-[10px] text-white">
          <span>{annotationScale}</span>
        </div>

        {/* Hardware Acceleration Indicator */}
        <div
          className="p-1 rounded text-[#52c41a]"
          title="Hardware Graphics Acceleration ON"
        >
          <Cpu className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};
