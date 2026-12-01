import React, { useState } from 'react';
import { AutoCADTool, AutoCADVariation } from '../../types/cad';
import { useAuth } from '../../context/AuthContext';
import {
  SlidersHorizontal,
  Layers,
  CheckCircle2,
  Bookmark,
  Copy,
  Terminal,
  Compass,
  Info,
  ChevronDown,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface PropertiesPanelProps {
  tool: AutoCADTool;
  variation: AutoCADVariation;
  activeLayerName?: string;
  activeLayerColor?: string;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  tool,
  variation,
  activeLayerName = 'A-WALL',
  activeLayerColor = '#00ffff',
}) => {
  const { currentUser, markTutorialComplete, toggleBookmark } = useAuth();
  const [copied, setCopied] = useState(false);
  const [generalCollapsed, setGeneralCollapsed] = useState(false);
  const [geometryCollapsed, setGeometryCollapsed] = useState(false);
  const [instructionsCollapsed, setInstructionsCollapsed] = useState(false);

  const isCompleted = currentUser?.completedTutorials.includes(variation.id) || false;
  const isBookmarked = currentUser?.bookmarkedTutorials.includes(variation.id) || false;

  const copyAliasToClipboard = () => {
    navigator.clipboard.writeText(variation.commandAlias);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-64 sm:w-72 bg-[#202227] border-l border-[#1a1b1f] flex flex-col h-full text-xs select-none">
      {/* Header */}
      <div className="p-3 bg-[#1c1d22] border-b border-[#2d3039] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <SlidersHorizontal className="w-4 h-4 text-[#007acc]" />
          <div>
            <h2 className="font-bold text-white text-xs tracking-wide">PROPERTIES</h2>
            <p className="text-[10px] text-[#868d9e]">AutoCAD Inspector (Ctrl+1)</p>
          </div>
        </div>

        <span className="text-[10px] font-mono bg-[#282b35] px-1.5 py-0.5 rounded text-[#9aa0ae] border border-[#3b4050]">
          Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Selected Tool Header Box */}
        <div className="p-3 bg-[#18191d] border border-[#2d3039] rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-[#868d9e]">Selected Tool</span>
            <span className="text-[10px] font-mono text-[#38bdf8] font-bold bg-[#007acc]/20 px-1.5 py-0.5 rounded">
              {tool.alias}
            </span>
          </div>
          <h3 className="text-sm font-bold text-white">{tool.name}</h3>
          <p className="text-[11px] text-[#38bdf8] font-semibold">{variation.name}</p>
        </div>

        <section className="space-y-1">
          <button type="button" aria-expanded={!instructionsCollapsed} onClick={() => setInstructionsCollapsed(!instructionsCollapsed)} className="w-full flex items-center justify-between px-2 py-1.5 bg-[#252830] rounded text-left text-white font-semibold text-[11px]">
            <span>Step-by-Step Instructions</span>
            {instructionsCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {!instructionsCollapsed && (
            <ol className="p-2 space-y-2 bg-[#1b1c20] rounded border border-[#282b34]">
              {variation.steps.some((step) => step.trim()) ? variation.steps.filter((step) => step.trim()).map((step, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[#d8dce6] leading-relaxed">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-[#007acc]/20 border border-[#007acc]/50 text-[#38bdf8] flex items-center justify-center text-[10px] font-bold">{idx + 1}</span>
                  <span>{step.replace(/^\s*\d+[.)]\s*/, '')}</span>
                </li>
              )) : <li className="text-[#8c92a2] text-xs">No instructions added yet.</li>}
            </ol>
          )}
        </section>

        {/* Section 1: Tool Specifications */}
        <div className="space-y-1">
          <div
            onClick={() => setGeometryCollapsed(!geometryCollapsed)}
            className="flex items-center justify-between px-2 py-1.5 bg-[#252830] rounded cursor-pointer text-white font-semibold text-[11px]"
          >
            <span>Tool Specifications</span>
            {geometryCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </div>

          {!geometryCollapsed && (
            <div className="p-2 space-y-2 bg-[#1b1c20] rounded border border-[#282b34] text-[11px]">
              <div className="flex justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Command:</span>
                <span className="font-mono text-white font-semibold">{tool.command}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Shortcut Alias:</span>
                <button
                  onClick={copyAliasToClipboard}
                  className="font-mono text-[#38bdf8] font-bold hover:underline flex items-center space-x-1"
                  title="Click to copy shortcut alias"
                >
                  <span>{variation.commandAlias}</span>
                  <Copy className="w-3 h-3 ml-1 text-[#6b7280]" />
                </button>
              </div>

              <div className="flex justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Category:</span>
                <span className="text-white">{tool.category}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Available Methods:</span>
                <span className="font-mono text-white font-semibold">{tool.variations.length}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Skill Level:</span>
                <span className="text-emerald-400 font-medium">{tool.difficulty}</span>
              </div>

              <div className="py-1">
                <span className="text-[#8c92a2] block mb-1">Primary Function:</span>
                <p className="text-[#b5bbc9] leading-relaxed text-[10px]">
                  {tool.purpose}
                </p>
              </div>

              {tool.applicableOsnaps.length > 0 && (
                <div className="py-1 border-t border-[#262831]">
                  <span className="text-[#8c92a2] block mb-1">Recommended Osnaps:</span>
                  <div className="flex flex-wrap gap-1">
                    {tool.applicableOsnaps.map((osnap) => (
                      <span
                        key={osnap}
                        className="text-[9px] bg-[#141518] px-1.5 py-0.5 rounded text-[#a0a6b7] border border-[#2b2e38]"
                      >
                        {osnap}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 2: General Drawing Properties (Layer, Color, Linetype) */}
        <div className="space-y-1">
          <div
            onClick={() => setGeneralCollapsed(!generalCollapsed)}
            className="flex items-center justify-between px-2 py-1.5 bg-[#252830] rounded cursor-pointer text-white font-semibold text-[11px]"
          >
            <span>General CAD Properties</span>
            {generalCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </div>

          {!generalCollapsed && (
            <div className="p-2 space-y-2 bg-[#1b1c20] rounded border border-[#282b34] text-[11px]">
              <div className="flex items-center justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Color:</span>
                <div className="flex items-center space-x-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: activeLayerColor }}
                  />
                  <span className="text-white font-mono">ByLayer</span>
                </div>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Layer:</span>
                <span className="text-white font-mono">{activeLayerName}</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Linetype:</span>
                <span className="text-white font-mono">ByLayer</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Linetype Scale:</span>
                <span className="text-white font-mono">1.0000</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-[#262831]">
                <span className="text-[#8c92a2]">Lineweight:</span>
                <span className="text-white font-mono">ByLayer</span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-[#8c92a2]">Plot Style:</span>
                <span className="text-white font-mono">ByColor</span>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Quick Action Buttons */}
        <div className="p-3 bg-[#18191d] border border-[#2d3039] rounded-lg space-y-2">
          <span className="text-[10px] uppercase font-bold text-[#868d9e] block">Quick Actions</span>

          <button
            onClick={() => markTutorialComplete(variation.id)}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition ${
              isCompleted
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-[#007acc] hover:bg-[#0062a3] text-white shadow-md shadow-sky-950/40'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 fill-current" />
            <span>{isCompleted ? 'Marked as Complete ✓' : 'Mark as Complete'}</span>
          </button>

          <button
            onClick={() => toggleBookmark(variation.id)}
            className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center space-x-2 border transition ${
              isBookmarked
                ? 'bg-amber-950/40 border-amber-600/50 text-amber-300'
                : 'bg-[#22242c] border-[#313644] text-[#cfd3dd] hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 fill-current" />
            <span>{isBookmarked ? 'Bookmarked' : 'Add to Bookmarks'}</span>
          </button>
        </div>

        {copied && (
          <div className="p-2 bg-emerald-950/70 border border-emerald-600/50 rounded text-center text-[10px] text-emerald-300 animate-fadeIn">
            Copied shortcut alias "{variation.commandAlias}" to clipboard!
          </div>
        )}
      </div>
    </div>
  );
};
