import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AutoCADTool } from '../../types/cad';
import { calculateCourseProgress } from '../../utils/cadEngine';
import {
  Play,
  CheckCircle2,
  BookOpen,
  Award,
  Layers,
  ArrowRight,
  Search,
  Clock,
  Sparkles,
  LogOut,
  ChevronRight,
  Bookmark,
  Compass,
  RotateCw,
  FolderTree,
  Ruler,
  Maximize2,
  Flame,
} from 'lucide-react';

interface UserDashboardProps {
  tools: AutoCADTool[];
  onLaunchSimulator: (toolId?: string, variationId?: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  tools,
  onLaunchSimulator,
}) => {
  const { currentUser, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('All');

  if (!currentUser) return null;

  // Flatten all variations for total count
  const allVariations = tools.flatMap((t) => t.variations.map((v) => ({ ...v, tool: t })));
  const totalTutorials = allVariations.length;
  const completedCount = currentUser.completedTutorials.length;
  const progressPercent = calculateCourseProgress(currentUser.completedTutorials, totalTutorials);

  // Identify last visited or next recommended tool
  const lastVisitedVariation = allVariations.find(
    (v) => v.id === currentUser.lastVisitedVariationId
  ) || allVariations[0];

  const filteredTools = tools.filter((tool) => {
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.alias.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedModuleFilter === 'All' || tool.category === selectedModuleFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#16171a] text-[#e1e3e8] flex flex-col">
      {/* Top Navigation Bar */}
      <nav className="border-b border-[#292c35] bg-[#1d1f25] px-6 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-[#da291c] flex items-center justify-center font-bold text-white shadow">
              <span className="text-lg">A</span>
            </div>
            <div>
              <span className="font-semibold text-white tracking-wide text-base">AutoCAD Learning</span>
              <span className="ml-2 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#007acc]/20 text-[#38bdf8] border border-[#007acc]/40">
                Dashboard
              </span>
            </div>
          </div>
        </div>

        {/* User profile & actions */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onLaunchSimulator(lastVisitedVariation.tool.id, lastVisitedVariation.id)}
            className="hidden sm:inline-flex items-center space-x-2 bg-[#007acc] hover:bg-[#0062a3] text-white px-4 py-1.5 rounded-lg text-xs font-medium transition shadow-md shadow-sky-950/40"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch AutoCAD Simulator</span>
          </button>

          <div className="flex items-center space-x-3 pl-3 border-l border-[#2e323e]">
            <img
              src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.firstName}`}
              alt={currentUser.firstName}
              className="w-8 h-8 rounded-full border border-[#3e4453] bg-[#292c35]"
            />
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">
                {currentUser.firstName} {currentUser.lastName}
              </p>
              <p className="text-[11px] text-[#8c92a2] leading-tight">{currentUser.email}</p>
            </div>
            <button
              onClick={logout}
              title="Log Out"
              className="p-1.5 text-[#8c92a2] hover:text-white rounded hover:bg-[#2c303a] transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Welcome Hero Banner */}
        <div className="relative rounded-2xl bg-gradient-to-r from-[#1c2230] via-[#202738] to-[#181d28] border border-[#2d3648] p-6 sm:p-8 overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-cad-grid opacity-20 pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-[#007acc]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#007acc]/20 border border-[#007acc]/40 text-[#40a9ff] text-xs font-medium">
              <Flame className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span>AutoCAD 2026 Interactive Training</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {currentUser.firstName}!
            </h1>

            <p className="text-sm text-[#9aa0ae] leading-relaxed">
              Step into the AutoCAD desktop simulator. Explore every ribbon tool, learn command shortcuts, discover precision methods, and master architectural drafting through structured video walkthroughs.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => onLaunchSimulator(lastVisitedVariation.tool.id, lastVisitedVariation.id)}
                className="bg-[#007acc] hover:bg-[#0062a3] text-white px-6 py-2.5 rounded-lg font-medium text-sm flex items-center space-x-2 transition shadow-lg shadow-sky-950/50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Learning</span>
              </button>

              <button
                onClick={() => onLaunchSimulator('circle', 'circle-radius')}
                className="bg-[#242732] hover:bg-[#2d313e] text-[#c7cbd6] px-5 py-2.5 rounded-lg font-medium text-sm border border-[#393e4f] flex items-center space-x-2 transition"
              >
                <Compass className="w-4 h-4 text-[#38bdf8]" />
                <span>Jump to Circle Tutorial (C)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Course Progress */}
          <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-[#8c92a2]">
              <span className="font-medium uppercase tracking-wider">Course Progress</span>
              <Award className="w-4 h-4 text-[#007acc]" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-white font-mono">{progressPercent}%</span>
              <span className="text-xs text-[#8c92a2]">completed</span>
            </div>
            <div className="w-full bg-[#292c36] h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#007acc] to-[#38bdf8] h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Card 2: Completed Tutorials */}
          <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-[#8c92a2]">
              <span className="font-medium uppercase tracking-wider">Completed Tutorials</span>
              <CheckCircle2 className="w-4 h-4 text-[#52c41a]" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-white font-mono">{completedCount}</span>
              <span className="text-xs text-[#8c92a2]">of {totalTutorials} lessons</span>
            </div>
            <p className="text-xs text-[#8c92a2]">
              {totalTutorials - completedCount} tutorials remaining in curriculum
            </p>
          </div>

          {/* Card 3: Total Available Tools */}
          <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-[#8c92a2]">
              <span className="font-medium uppercase tracking-wider">Total CAD Tools</span>
              <Layers className="w-4 h-4 text-[#faad14]" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-white font-mono">{tools.length}</span>
              <span className="text-xs text-[#8c92a2]">master tools</span>
            </div>
            <p className="text-xs text-[#8c92a2]">
              Covers Draw, Modify, Layers, Dimensions & Inquiry
            </p>
          </div>

          {/* Card 4: Current Level */}
          <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs text-[#8c92a2]">
              <span className="font-medium uppercase tracking-wider">Student Level</span>
              <BookOpen className="w-4 h-4 text-[#a855f7]" />
            </div>
            <div>
              <p className="text-xl font-bold text-white">
                {progressPercent > 70
                  ? 'AutoCAD Specialist'
                  : progressPercent > 30
                  ? 'CAD Draftsman'
                  : 'AutoCAD Beginner'}
              </p>
              <p className="text-xs text-[#8c92a2] mt-1">
                Beginner Certification Track
              </p>
            </div>
          </div>
        </div>

        {/* Continue Learning Section */}
        <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <RotateCw className="w-4 h-4 text-[#007acc]" />
              <h2 className="text-base font-semibold text-white">Continue Learning</h2>
            </div>
            <span className="text-xs text-[#8c92a2]">Resume where you left off</span>
          </div>

          <div className="bg-[#17181c] border border-[#292c35] rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-lg bg-[#007acc]/20 border border-[#007acc]/40 flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6 text-[#38bdf8]" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#282b35] text-[#9aa0ae] border border-[#3b404e]">
                    {lastVisitedVariation.tool.category}
                  </span>
                  <span className="text-xs font-mono text-[#38bdf8]">
                    Alias: {lastVisitedVariation.commandAlias}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">
                  {lastVisitedVariation.tool.name} – {lastVisitedVariation.name}
                </h3>
                <p className="text-xs text-[#9aa0ae] line-clamp-1 max-w-xl">
                  {lastVisitedVariation.description}
                </p>
              </div>
            </div>

            <button
              onClick={() => onLaunchSimulator(lastVisitedVariation.tool.id, lastVisitedVariation.id)}
              className="w-full md:w-auto bg-[#007acc] hover:bg-[#0062a3] text-white px-5 py-2 rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition shrink-0"
            >
              <span>Resume Tutorial</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* AutoCAD Beginner Course Modules & Curriculum */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">AutoCAD Beginner Course Curriculum</h2>
              <p className="text-xs text-[#8c92a2]">
                Explore tools organized by real AutoCAD software ribbons and workflows.
              </p>
            </div>

            {/* Filter pills and search */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#697082] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tool or alias (C, L, TR)..."
                  className="bg-[#1e2027] border border-[#313642] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#606675] focus:outline-none focus:border-[#007acc] w-48 sm:w-60"
                />
              </div>

              <div className="hidden lg:flex items-center space-x-1 bg-[#1e2027] border border-[#313642] p-1 rounded-lg text-xs overflow-x-auto max-w-xl">
                {['All', 'Draw', 'Modify', 'Annotation', 'Layers', 'Blocks', 'Properties', 'Utilities'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedModuleFilter(cat)}
                    className={`px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                      selectedModuleFilter === cat
                        ? 'bg-[#007acc] text-white font-medium'
                        : 'text-[#8c92a2] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTools.map((tool) => {
              const toolVariations = tool.variations;
              const completedVariationsCount = toolVariations.filter((v) =>
                currentUser.completedTutorials.includes(v.id)
              ).length;
              const isAllDone = completedVariationsCount === toolVariations.length;

              return (
                <div
                  key={tool.id}
                  className="bg-[#1e2027] border border-[#2d313c] hover:border-[#007acc]/60 rounded-xl p-5 flex flex-col justify-between transition group shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#282b35] text-[#9aa0ae] border border-[#3b404e]">
                          {tool.category}
                        </span>
                        <span className="text-xs font-mono font-semibold text-[#38bdf8] bg-[#007acc]/10 px-1.5 py-0.5 rounded">
                          Alias: {tool.alias}
                        </span>
                      </div>
                      {isAllDone ? (
                        <span className="flex items-center space-x-1 text-[11px] text-[#52c41a] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Complete</span>
                        </span>
                      ) : completedVariationsCount > 0 ? (
                        <span className="text-[11px] text-[#faad14] font-medium">
                          {completedVariationsCount}/{toolVariations.length} Done
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#8c92a2]">
                          {toolVariations.length} Methods
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-[#38bdf8] transition">
                        {tool.name}
                      </h3>
                      <p className="text-xs text-[#9aa0ae] mt-1 line-clamp-2 leading-relaxed">
                        {tool.shortDescription}
                      </p>
                    </div>

                    {/* Variations Preview */}
                    <div className="space-y-1.5 pt-2 border-t border-[#292c36]">
                      <span className="text-[10px] uppercase font-semibold text-[#73798a] tracking-wider block">
                        Included Methods:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {tool.variations.map((v) => (
                          <span
                            key={v.id}
                            className={`text-[11px] px-2 py-0.5 rounded font-mono ${
                              currentUser.completedTutorials.includes(v.id)
                                ? 'bg-emerald-950/60 border border-emerald-700/50 text-emerald-300'
                                : 'bg-[#18191d] border border-[#2d303a] text-[#a0a5b5]'
                            }`}
                          >
                            {v.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#292c36] flex items-center justify-between">
                    <span className="text-xs text-[#73798a] flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{tool.estimatedTime}</span>
                    </span>

                    <button
                      onClick={() => onLaunchSimulator(tool.id, tool.variations[0]?.id)}
                      className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#007acc] hover:text-[#40a9ff] transition"
                    >
                      <span>Explore in CAD</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
