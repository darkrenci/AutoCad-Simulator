import React, { useState } from 'react';
import { AutoCADTool, AutoCADVariation, ToolCategory } from '../../types/cad';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  CheckCircle2,
  Play,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Compass,
  Layers,
  Sparkles,
  Info,
  Terminal,
} from 'lucide-react';

interface ToolExplorerProps {
  currentTool: AutoCADTool;
  currentVariation: AutoCADVariation;
  allTools: AutoCADTool[];
  onSelectTool: (toolId: string, variationId?: string) => void;
  onSelectVariation: (variation: AutoCADVariation) => void;
}

export const ToolExplorer: React.FC<ToolExplorerProps> = ({
  currentTool,
  currentVariation,
  allTools,
  onSelectTool,
  onSelectVariation,
}) => {
  const { currentUser, toggleBookmark } = useAuth();
  const [filterQuery, setFilterQuery] = useState('');
  const [showAllToolsList, setShowAllToolsList] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');

  // Filter variations of current tool
  const filteredVariations = currentTool.variations.filter((v) =>
    v.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    v.code.toLowerCase().includes(filterQuery.toLowerCase()) ||
    v.description.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const completedTutorials = currentUser?.completedTutorials || [];
  const bookmarkedTutorials = currentUser?.bookmarkedTutorials || [];

  return (
    <div className="w-72 sm:w-80 bg-[#212328] border-r border-[#1a1b1f] flex flex-col h-full select-none text-xs">
      {/* Panel Header */}
      <div className="p-3 bg-[#1c1d22] border-b border-[#2d3039] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-5 h-5 rounded bg-[#007acc] flex items-center justify-center text-white">
            <Compass className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="font-bold text-white text-xs tracking-wide">TOOL EXPLORER</h2>
            <p className="text-[10px] text-[#868d9e]">Dynamic Command & Variation Selector</p>
          </div>
        </div>

        {/* Switch Tool Quick Button */}
        <button
          onClick={() => setShowAllToolsList(!showAllToolsList)}
          className="text-[11px] text-[#38bdf8] hover:underline flex items-center space-x-0.5"
          title="Browse all available tools"
        >
          <span>{showAllToolsList ? 'Close' : 'All Tools'}</span>
          <ChevronDown className={`w-3 h-3 transition ${showAllToolsList ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Switcher: All Tools Drawer vs Active Tool Explorer */}
      {showAllToolsList ? (
        /* All Tools List Drawer */
        <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-[#1a1b20]">
          <div className="p-2 border-b border-[#2d303a] mb-2">
            <p className="text-[11px] font-semibold text-white">Select Any AutoCAD Tool:</p>
            <p className="text-[10px] text-[#868d9e]">Click a tool to explore its variations & tutorials</p>
          </div>
          {allTools.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onSelectTool(t.id, t.variations[0]?.id);
                setShowAllToolsList(false);
              }}
              className={`w-full text-left p-2 rounded flex items-center justify-between transition ${
                currentTool.id === t.id
                  ? 'bg-[#007acc] text-white font-medium'
                  : 'hover:bg-[#282b34] text-[#cfd3dd]'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="font-mono text-[10px] bg-[#17181c] px-1 py-0.5 rounded text-[#38bdf8]">
                  {t.alias}
                </span>
                <span>{t.name}</span>
              </div>
              <span className="text-[10px] text-[#868d9e]">{t.variations.length} methods</span>
            </button>
          ))}
        </div>
      ) : (
        /* Dynamic Active Tool Variations Explorer */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Active Tool Banner */}
          <div className="p-3 bg-gradient-to-r from-[#252830] to-[#202227] border-b border-[#2c303a]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono uppercase bg-[#18191d] px-1.5 py-0.5 rounded text-[#9aa0ae] border border-[#2d303a]">
                {currentTool.category}
              </span>
              <span className="text-[10px] font-mono text-[#38bdf8] bg-[#007acc]/20 px-1.5 py-0.5 rounded border border-[#007acc]/40 font-semibold">
                COMMAND: {currentTool.command} ({currentTool.alias})
              </span>
            </div>

            <h3 className="text-sm font-bold text-white tracking-tight flex items-center space-x-1.5">
              <span>{currentTool.name.toUpperCase()} COMMAND</span>
            </h3>

            <p className="text-[11px] text-[#989fab] mt-1 line-clamp-2 leading-relaxed">
              {currentTool.shortDescription}
            </p>
          </div>

          {/* Search input for variations */}
          <div className="p-2 border-b border-[#2a2d36] bg-[#1c1d22]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#697082] absolute left-2.5 top-2" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder={`Search ${currentTool.name} variations...`}
                className="w-full bg-[#151619] border border-[#313540] rounded px-2 pl-7 py-1 text-xs text-white placeholder-[#5d6373] focus:outline-none focus:border-[#007acc]"
              />
            </div>
          </div>

          {/* Variations List Header */}
          <div className="px-3 py-1.5 bg-[#1e2025] border-b border-[#292c35] flex items-center justify-between text-[10px] text-[#8c92a2] uppercase tracking-wider font-semibold">
            <span>Available Methods ({filteredVariations.length})</span>
            <span>Select to Learn</span>
          </div>

          {/* List of Variations */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {filteredVariations.map((variation, index) => {
              const isSelected = currentVariation.id === variation.id;
              const isCompleted = completedTutorials.includes(variation.id);
              const isBookmarked = bookmarkedTutorials.includes(variation.id);

              return (
                <div
                  key={variation.id}
                  onClick={() => onSelectVariation(variation)}
                  className={`p-2.5 rounded-lg border transition cursor-pointer group relative ${
                    isSelected
                      ? 'bg-[#007acc]/20 border-[#007acc] text-white shadow-xs'
                      : 'bg-[#1b1c21] border-[#292c36] hover:bg-[#252831] hover:border-[#383d4c] text-[#cfd3dd]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`w-5 h-5 rounded flex items-center justify-center font-mono text-[10px] font-bold ${
                          isSelected
                            ? 'bg-[#007acc] text-white'
                            : 'bg-[#282b34] text-[#9aa0ae]'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <h4
                        className={`font-semibold text-xs transition ${
                          isSelected ? 'text-[#38bdf8]' : 'text-white group-hover:text-[#38bdf8]'
                        }`}
                      >
                        {variation.name}
                      </h4>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      {isCompleted && (
                        <span title="Tutorial Completed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#52c41a]" />
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(variation.id);
                        }}
                        className={`p-0.5 rounded transition ${
                          isBookmarked ? 'text-amber-400' : 'text-[#5d6373] hover:text-white'
                        }`}
                        title="Bookmark tutorial"
                      >
                        <Bookmark className="w-3 h-3 fill-current" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#9399a8] line-clamp-2 leading-relaxed ml-7">
                    {variation.description}
                  </p>

                  <div className="mt-2 pt-2 border-t border-[#292c36]/60 flex items-center justify-between text-[10px] ml-7">
                    <span className="font-mono text-[#38bdf8] bg-[#141518] px-1.5 py-0.5 rounded border border-[#2a2d36]">
                      {variation.commandAlias}
                    </span>

                    <span className="text-[#8c92a2] flex items-center space-x-1 group-hover:text-white transition">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>{isSelected ? 'Currently Viewing' : 'Watch Tutorial'}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Syntax Tip at Bottom */}
          <div className="p-2.5 bg-[#17181c] border-t border-[#2a2d35] text-[10px] text-[#868d9e]">
            <div className="flex items-center space-x-1 font-semibold text-white mb-1">
              <Terminal className="w-3 h-3 text-[#38bdf8]" />
              <span>Prompt Syntax:</span>
            </div>
            <p className="font-mono text-[#a5abbc] truncate bg-[#111214] p-1.5 rounded border border-[#22242a]">
              {currentVariation.commandSyntax}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
