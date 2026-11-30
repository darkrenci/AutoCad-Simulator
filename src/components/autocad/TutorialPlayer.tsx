import React, { useState, useRef, useEffect } from 'react';
import { AutoCADTool, AutoCADVariation } from '../../types/cad';
import { useAuth } from '../../context/AuthContext';
import { getTutorialVideo } from '../../utils/mediaStorage';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Info,
  Terminal,
  Bookmark,
  Layers,
  Sparkles,
  ExternalLink,
  FastForward,
} from 'lucide-react';

interface TutorialPlayerProps {
  tool: AutoCADTool;
  variation: AutoCADVariation;
  onNext?: () => void;
  onPrev?: () => void;
  hasNext?: boolean;
  hasPrev?: boolean;
  onSelectRelatedTool?: (toolId: string) => void;
  onLaunchPractice?: () => void;
}

export const TutorialPlayer: React.FC<TutorialPlayerProps> = ({
  tool,
  variation,
  onNext,
  onPrev,
  hasNext,
  hasPrev,
  onSelectRelatedTool,
  onLaunchPractice,
}) => {
  const { currentUser, markTutorialComplete, toggleBookmark } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerFrameRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [simStep, setSimStep] = useState(0);
  const [useAnimatedSim, setUseAnimatedSim] = useState(!variation.videoUrl);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const activeVideoUrl = uploadedVideoUrl || variation.videoUrl;

  const isCompleted = currentUser?.completedTutorials.includes(variation.id) || false;
  const isBookmarked = currentUser?.bookmarkedTutorials.includes(variation.id) || false;

  // Resolve locally-uploaded videos from IndexedDB into a playable object URL.
  useEffect(() => {
    let objectUrl: string | null = null;
    let isActive = true;
    setUploadedVideoUrl(null);

    if (variation.videoStorageKey) {
      getTutorialVideo(variation.videoStorageKey)
        .then((video) => {
          if (!video || !isActive) return;
          objectUrl = URL.createObjectURL(video);
          setUploadedVideoUrl(objectUrl);
        })
        .catch(() => setUploadedVideoUrl(null));
    }

    return () => {
      isActive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [variation.videoStorageKey]);

  // Reset states when variation or its available video changes.
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setSimStep(0);
    setUseAnimatedSim(!activeVideoUrl);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [variation.id, activeVideoUrl]);

  // Handle video play/pause
  const togglePlay = () => {
    if (useAnimatedSim) {
      setIsPlaying(!isPlaying);
      return;
    }

    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleReplay = () => {
    if (useAnimatedSim) {
      setSimStep(0);
      setIsPlaying(true);
      return;
    }
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const changePlaybackRate = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const enterTheaterMode = async () => {
    if (!playerFrameRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await playerFrameRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable in an embedded browser preview.
    }
  };

  // Animated simulation timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (useAnimatedSim && isPlaying) {
      timer = setInterval(() => {
        setSimStep((prev) => {
          if (prev >= 4) {
            setIsPlaying(false);
            return 4;
          }
          return prev + 1;
        });
      }, 1500);
    }
    return () => clearInterval(timer);
  }, [useAnimatedSim, isPlaying]);

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="flex flex-col h-full bg-[#1b1c20] text-[#cfd3dd] overflow-y-auto">
      {/* Top Tutorial Bar */}
      <div className="p-4 bg-[#212329] border-b border-[#2e313c] flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#282b35] text-[#38bdf8] border border-[#3b4050] font-semibold">
              {tool.category} COMMAND
            </span>
            <span className="text-xs font-mono font-bold text-white bg-[#007acc]/20 px-2 py-0.5 rounded border border-[#007acc]/40">
              {variation.commandAlias}
            </span>
            <span className="text-xs text-[#8c92a2]">
              Est. {variation.videoDuration || tool.estimatedTime}
            </span>
          </div>

          <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center space-x-2">
            <span>
              {tool.name.toUpperCase()} – {variation.name.toUpperCase()}
            </span>
          </h1>
        </div>

        {/* Quick Actions & Completion Button */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => markTutorialComplete(variation.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition shadow-xs ${
              isCompleted
                ? 'bg-[#52c41a] text-white hover:bg-[#389e0d]'
                : 'bg-[#2a2d38] hover:bg-[#343846] text-[#cfd3dd] border border-[#3e4455]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 fill-current" />
            <span>{isCompleted ? 'Completed ✓' : 'Mark as Completed'}</span>
          </button>

          <button
            onClick={() => toggleBookmark(variation.id)}
            className={`p-2 rounded-lg border transition ${
              isBookmarked
                ? 'bg-amber-950/40 border-amber-600/60 text-amber-400'
                : 'bg-[#2a2d38] border-[#3e4455] text-[#8c92a2] hover:text-white'
            }`}
            title="Bookmark tutorial"
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>

          {onLaunchPractice && (
            <button
              onClick={onLaunchPractice}
              className="px-3 py-1.5 rounded-lg bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-medium flex items-center space-x-1.5 transition shadow-md shadow-sky-950/40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Practice Simulator</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Video & CAD Workspace Container */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* Video Player Box inside the AutoCAD Workspace */}
        <div ref={playerFrameRef} className="bg-[#151619] border border-[#2e313c] rounded-xl overflow-hidden shadow-2xl relative">
          {/* Top Video Header Tabs */}
          <div className="bg-[#1e2026] px-4 py-2 border-b border-[#2d303a] flex items-center justify-between text-xs">
            <div className="flex items-center space-x-3">
              <span className="font-semibold text-white flex items-center space-x-1.5">
                <Play className="w-3.5 h-3.5 text-[#38bdf8] fill-current" />
                <span>Tutorial: {variation.name}</span>
              </span>
              <span className="text-[11px] text-[#73798a] font-mono">
                AutoCAD Interactive Viewport
              </span>
            </div>

            {/* Video vs CAD Simulation Mode Toggle */}
            <div className="flex items-center space-x-1 bg-[#151619] p-0.5 rounded border border-[#2b2e38] text-[11px]">
              <button
                onClick={() => setUseAnimatedSim(false)}
                className={`px-2 py-0.5 rounded transition ${
                  !useAnimatedSim ? 'bg-[#007acc] text-white font-medium' : 'text-[#8c92a2] hover:text-white'
                }`}
              >
                Video Tutorial
              </button>
              <button
                onClick={() => setUseAnimatedSim(true)}
                className={`px-2 py-0.5 rounded transition ${
                  useAnimatedSim ? 'bg-[#007acc] text-white font-medium' : 'text-[#8c92a2] hover:text-white'
                }`}
              >
                CAD Screen Simulation
              </button>
            </div>
          </div>

          {/* Player Display Area */}
          <div className="relative aspect-video max-h-[680px] w-full bg-[#17181c] flex items-center justify-center overflow-hidden">
            {useAnimatedSim ? (
              /* Interactive Animated CAD Simulation Canvas */
              <div className="w-full h-full relative bg-cad-grid p-6 flex flex-col justify-between select-none">
                {/* WCS Coordinate & Compass in Corner */}
                <div className="absolute top-4 right-4 flex items-center space-x-2 bg-[#1b1d24]/90 border border-[#323642] px-2 py-1 rounded text-[10px] font-mono text-[#8c92a2]">
                  <span>WCS TOP</span>
                </div>

                {/* Simulated AutoCAD Drawing Geometry Animation */}
                <div className="flex-1 flex items-center justify-center relative w-full h-full">
                  <svg className="w-full h-full max-h-[320px]" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid meet">
                    {/* Background Subtle Grid Lines */}
                    <defs>
                      <pattern id="simGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#simGrid)" />

                    {/* Step 1: Center Point & Crosshair */}
                    {simStep >= 1 && (
                      <g className="animate-fadeIn">
                        {/* Center Snap Marker (Yellow Circle with Plus) */}
                        <circle cx="300" cy="165" r="5" fill="none" stroke="#ffff00" strokeWidth="2" />
                        <line x1="290" y1="165" x2="310" y2="165" stroke="#ffff00" strokeWidth="1.5" />
                        <line x1="300" y1="155" x2="300" y2="175" stroke="#ffff00" strokeWidth="1.5" />
                        <text x="315" y="160" fill="#ffff00" fontSize="11" fontFamily="JetBrains Mono">
                          Center [300, 165]
                        </text>
                      </g>
                    )}

                    {/* Step 2: Dynamic Input & Radius Rubber-band Line */}
                    {simStep >= 2 && (
                      <g className="animate-fadeIn">
                        {/* Radius line */}
                        <line x1="300" y1="165" x2="390" y2="165" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" />
                        {/* Expanding Circle Preview (Cyan) */}
                        <circle cx="300" cy="165" r={simStep >= 3 ? 90 : 55} fill="none" stroke="#00ffff" strokeWidth="2" />
                        {/* Dynamic Input Coordinate Tag */}
                        <rect x="325" y="135" width="105" height="22" rx="3" fill="#1b1c21" stroke="#38bdf8" strokeWidth="1" />
                        <text x="333" y="150" fill="#ffffff" fontSize="11" fontFamily="JetBrains Mono">
                          Radius: {simStep >= 3 ? '65.0000' : '38.4521'}
                        </text>
                      </g>
                    )}

                    {/* Step 3: Finished Geometry with Dimension Callout */}
                    {simStep >= 3 && (
                      <g className="animate-fadeIn">
                        {/* Dimension Line & Arrow */}
                        <line x1="300" y1="165" x2="390" y2="165" stroke="#ff3b30" strokeWidth="1.5" />
                        <polygon points="390,162 396,165 390,168" fill="#ff3b30" />
                        <text x="330" y="180" fill="#ff3b30" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">
                          R 65.00
                        </text>
                      </g>
                    )}

                    {/* Step 4: Completed Status Badge */}
                    {simStep >= 4 && (
                      <g className="animate-fadeIn">
                        <rect x="210" y="275" width="180" height="28" rx="6" fill="#152818" stroke="#52c41a" strokeWidth="1.5" />
                        <text x="300" y="293" fill="#52c41a" fontSize="12" fontFamily="Inter" fontWeight="bold" textAnchor="middle">
                          ✓ Command Complete
                        </text>
                      </g>
                    )}

                    {/* Animated Crosshair Cursor */}
                    <g
                      transform={`translate(${
                        simStep === 0
                          ? '120, 80'
                          : simStep === 1
                          ? '300, 165'
                          : simStep === 2
                          ? '350, 165'
                          : '390, 165'
                      })`}
                      className="transition-all duration-700 ease-out"
                    >
                      <line x1="-15" y1="0" x2="15" y2="0" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
                      <line x1="0" y1="-15" x2="0" y2="15" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
                      <rect x="-3" y="-3" width="6" height="6" fill="none" stroke="#ffffff" strokeWidth="1" />
                    </g>
                  </svg>
                </div>

                {/* Prompt sequence console at bottom of simulator */}
                <div className="bg-[#111215]/90 border border-[#2b2e38] rounded p-2 text-xs font-mono text-[#a5abbb]">
                  <div className="text-[10px] text-[#73798a] uppercase font-bold mb-0.5">
                    Live AutoCAD Prompt Sequence:
                  </div>
                  <p className="text-[#38bdf8]">
                    {variation.simulationConfig?.promptSequence[simStep] ||
                      `Command: _${tool.command} > Method: ${variation.name}`}
                  </p>
                </div>
              </div>
            ) : activeVideoUrl ? (
              /* Real HTML5 Video Player */
              <video
                ref={videoRef}
                src={activeVideoUrl}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => {
                  setIsPlaying(false);
                  markTutorialComplete(variation.id);
                }}
                className="w-full h-full object-contain"
                muted={isMuted}
                playsInline
              />
            ) : (
              /* Professional Placeholder when no video */
              <div className="flex flex-col items-center justify-center p-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#242630] border border-[#3b4050] flex items-center justify-center text-[#8c92a2]">
                  <Play className="w-8 h-8 ml-1" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Tutorial coming soon</h3>
                  <p className="text-xs text-[#8c92a2] max-w-sm mt-1">
                    The video tutorial for <span className="text-[#38bdf8] font-semibold">{variation.name}</span> is currently being produced. Use the step-by-step instructions below or switch to CAD Screen Simulation.
                  </p>
                </div>
                <button
                  onClick={() => setUseAnimatedSim(true)}
                  className="px-4 py-1.5 bg-[#007acc] text-white rounded text-xs font-medium hover:bg-[#0062a3] transition"
                >
                  View CAD Screen Simulation Instead
                </button>
              </div>
            )}
          </div>

          {/* Custom Video Controls Bar */}
          <div className="bg-[#1a1b20] border-t border-[#292c35] p-3 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-3">
              <button
                onClick={togglePlay}
                className="w-8 h-8 rounded-full bg-[#007acc] hover:bg-[#0062a3] text-white flex items-center justify-center shadow transition"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
              </button>

              <button
                onClick={handleReplay}
                className="p-1.5 text-[#8c92a2] hover:text-white rounded hover:bg-[#282b35] transition"
                title="Replay from start"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <span className="font-mono text-[11px] text-[#abb1c0]">
                {useAnimatedSim
                  ? `Step ${simStep + 1} of 5`
                  : `${formatSeconds(currentTime)} / ${formatSeconds(duration || 225)}`}
              </span>
            </div>

            {/* Scrubber Bar */}
            {!useAnimatedSim && (
              <div className="flex-1 mx-4">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full accent-[#007acc] h-1.5 bg-[#2d303a] rounded-lg cursor-pointer"
                />
              </div>
            )}

            <div className="flex items-center space-x-3">
              {/* Speed Switcher */}
              <div className="flex items-center space-x-1">
                {[1, 1.25, 1.5].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => changePlaybackRate(spd)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition ${
                      playbackRate === spd
                        ? 'bg-[#007acc] text-white'
                        : 'text-[#8c92a2] hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {/* Mute Toggle */}
              {!useAnimatedSim && (
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-1.5 text-[#8c92a2] hover:text-white rounded hover:bg-[#282b35] transition"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}
              <button
                onClick={enterTheaterMode}
                className="p-1.5 text-[#8c92a2] hover:text-white rounded hover:bg-[#282b35] transition"
                title="Open video in theater mode"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Structured Tutorial Curriculum Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Description, Instructions, Examples */}
          <div className="lg:col-span-8 space-y-6">
            {/* Overview & Purpose */}
            <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Info className="w-4 h-4 text-[#007acc]" />
                <span>Description & Purpose</span>
              </h2>

              <p className="text-sm text-[#cbd1de] leading-relaxed">
                {variation.description}
              </p>

              <div className="p-3 bg-[#17181c] border border-[#292c35] rounded-lg text-xs space-y-1">
                <span className="font-semibold text-white block">What this tool is used for:</span>
                <p className="text-[#9aa0ae]">{variation.purpose}</p>
              </div>
            </div>

            {/* Step-by-Step Instructions */}
            <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-[#52c41a]" />
                <span>Step-by-Step Instructions</span>
              </h2>

              {variation.instructionImageUrl ? (
                <figure className="pt-2 space-y-2">
                  <div className="w-full max-w-md mx-auto overflow-hidden rounded-lg border border-[#38404d] bg-[#141518]">
                    <img
                      src={variation.instructionImageUrl}
                      alt={variation.instructionImageAlt || `Instruction visual for ${variation.name}`}
                      className="w-full h-auto block"
                    />
                  </div>
                  <figcaption className="max-w-md mx-auto text-xs text-[#8c92a2]">
                    Instruction visual for {variation.name}
                  </figcaption>
                </figure>
              ) : (
                <div className="space-y-3">
                  {variation.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start space-x-3 p-3 bg-[#17181c] border border-[#2a2d36] rounded-lg text-xs"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#007acc]/20 border border-[#007acc]/50 text-[#38bdf8] flex items-center justify-center font-bold shrink-0 text-[11px]">
                        {idx + 1}
                      </span>
                      <span className="text-[#d8dce6] leading-relaxed pt-0.5">{step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Practical Architectural & Engineering Examples */}
            <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#f59e0b]" />
                <span>Practical Application</span>
              </h2>

              <p className="text-xs text-[#a0a6b7] leading-relaxed">
                {variation.practicalExample}
              </p>
            </div>
          </div>

          {/* Right Column: Command Syntax, Related Tools & Navigation */}
          <div className="lg:col-span-4 space-y-5">
            {/* Command Syntax Box */}
            <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Command Specification
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#292c36]">
                  <span className="text-[#8c92a2]">Command Name:</span>
                  <span className="font-mono text-white font-semibold">{tool.command}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#292c36]">
                  <span className="text-[#8c92a2]">Command Shortcut:</span>
                  <span className="font-mono text-[#38bdf8] font-bold bg-[#007acc]/20 px-1.5 py-0.5 rounded">
                    {variation.commandAlias}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#292c36]">
                  <span className="text-[#8c92a2]">Ribbon Category:</span>
                  <span className="text-white">{tool.category}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#8c92a2]">Level:</span>
                  <span className="text-emerald-400 font-medium">{tool.difficulty}</span>
                </div>
              </div>
            </div>

            {/* Related Tools */}
            {tool.relatedTools && tool.relatedTools.length > 0 && (
              <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Related AutoCAD Tools
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tool.relatedTools.map((relId) => (
                    <button
                      key={relId}
                      onClick={() => onSelectRelatedTool?.(relId)}
                      className="px-2.5 py-1 bg-[#17181c] hover:bg-[#007acc] text-[#cfd3dd] hover:text-white rounded border border-[#2d313c] text-xs font-mono uppercase transition"
                    >
                      {relId}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation (Previous & Next Tutorial) */}
            <div className="bg-[#1e2027] border border-[#2d313c] rounded-xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Tutorial Navigation
              </h3>

              <div className="flex items-center space-x-2">
                <button
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center space-x-1.5 border transition ${
                    hasPrev
                      ? 'bg-[#252831] border-[#393e4f] text-white hover:bg-[#323642]'
                      : 'bg-[#18191d] border-[#25272e] text-[#555a68] cursor-not-allowed'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <button
                  onClick={onNext}
                  disabled={!hasNext}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center space-x-1.5 border transition ${
                    hasNext
                      ? 'bg-[#007acc] border-[#007acc] text-white hover:bg-[#0062a3] shadow-md shadow-sky-950/40'
                      : 'bg-[#18191d] border-[#25272e] text-[#555a68] cursor-not-allowed'
                  }`}
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
