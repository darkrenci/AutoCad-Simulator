import React, { useState, useRef, useEffect } from 'react';
import { AutoCADTool, CommandHistoryItem } from '../../types/cad';
import { parseCommandLine } from '../../utils/cadEngine';
import { Terminal, Send, ChevronUp, ChevronDown, Check } from 'lucide-react';

interface CommandLineProps {
  currentTool: AutoCADTool;
  tools: AutoCADTool[];
  onExecuteCommand: (toolId: string, variationId?: string) => void;
}

export const CommandLine: React.FC<CommandLineProps> = ({
  currentTool,
  tools,
  onExecuteCommand,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<CommandHistoryItem[]>([
    { id: '1', text: 'AutoCAD 2026 Educational Simulator initialized. All systems ready.', type: 'system', timestamp: '08:00:00' },
    { id: '2', text: `Command: _${currentTool.command}`, type: 'input', timestamp: '08:00:01' },
    { id: '3', text: `Current setting: Method = ${currentTool.variations[0]?.name}, Alias = ${currentTool.alias}`, type: 'output', timestamp: '08:00:02' },
  ]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [suggestions, setSuggestions] = useState<{ tool: AutoCADTool; label: string }[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const historyBottomRef = useRef<HTMLDivElement>(null);

  // Update command line history when current tool changes
  useEffect(() => {
    const newItem: CommandHistoryItem = {
      id: `cmd-${Date.now()}`,
      text: `Command: _${currentTool.command} (Alias: ${currentTool.alias}) - ${currentTool.shortDescription}`,
      type: 'prompt',
      timestamp: new Date().toLocaleTimeString(),
    };
    setHistory((prev) => [...prev.slice(-15), newItem]);
  }, [currentTool.id]);

  // Scroll history to bottom
  useEffect(() => {
    historyBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  // Update suggestions on input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputVal(val);

    if (!val.trim()) {
      setSuggestions([]);
      return;
    }

    const clean = val.trim().toUpperCase();
    const matched: { tool: AutoCADTool; label: string }[] = [];

    for (const t of tools) {
      if (t.alias.toUpperCase().startsWith(clean) || t.command.toUpperCase().startsWith(clean)) {
        matched.push({ tool: t, label: `${t.command} (${t.alias}) - ${t.name}` });
      }
    }
    setSuggestions(matched.slice(0, 5));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCurrentInput();
    }
  };

  const executeCurrentInput = () => {
    if (!inputVal.trim()) return;

    const res = parseCommandLine(inputVal, tools);
    const logItem: CommandHistoryItem = {
      id: `hist-${Date.now()}`,
      text: `Command: ${inputVal.toUpperCase()}`,
      type: 'input',
      timestamp: new Date().toLocaleTimeString(),
    };

    if (res.tool) {
      const responseItem: CommandHistoryItem = {
        id: `resp-${Date.now()}`,
        text: `Activated ${res.tool.name} command (${res.variation?.name || res.tool.command}).`,
        type: 'output',
        timestamp: new Date().toLocaleTimeString(),
      };
      setHistory((prev) => [...prev.slice(-15), logItem, responseItem]);
      onExecuteCommand(res.tool.id, res.variation?.id);
    } else {
      const errorItem: CommandHistoryItem = {
        id: `err-${Date.now()}`,
        text: res.message || `Unknown command "${inputVal}". Type HELP or browse ribbon.`,
        type: 'system',
        timestamp: new Date().toLocaleTimeString(),
      };
      setHistory((prev) => [...prev.slice(-15), logItem, errorItem]);
    }

    setInputVal('');
    setSuggestions([]);
  };

  const selectSuggestion = (tool: AutoCADTool) => {
    onExecuteCommand(tool.id, tool.variations[0]?.id);
    setInputVal('');
    setSuggestions([]);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="bg-[#18191d] border-t border-[#292c35] text-xs font-mono select-none relative shadow-lg">
      {/* Autocomplete Popup */}
      {suggestions.length > 0 && (
        <div className="absolute bottom-full left-4 mb-1 w-80 bg-[#1e2027] border border-[#3c4150] rounded-lg shadow-2xl z-50 overflow-hidden text-xs">
          <div className="px-3 py-1.5 bg-[#17181c] border-b border-[#2d303a] text-[10px] uppercase font-bold text-[#8c92a2] flex justify-between">
            <span>AutoCAD Command Suggestions</span>
            <span>[Tab / Click]</span>
          </div>
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => selectSuggestion(s.tool)}
              className="w-full text-left px-3 py-1.5 hover:bg-[#007acc] hover:text-white flex items-center justify-between transition border-b border-[#252831] last:border-none"
            >
              <span className="font-bold text-white">{s.tool.command}</span>
              <span className="text-[10px] text-[#38bdf8] bg-[#141518] px-1.5 py-0.5 rounded">
                Alias: {s.tool.alias}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* History Window (Expandable) */}
      <div
        className={`px-3 py-1.5 overflow-y-auto space-y-0.5 border-b border-[#24262f] bg-[#141518] transition-all duration-200 ${
          isExpanded ? 'h-36' : 'h-14'
        }`}
      >
        {history.map((item) => (
          <div
            key={item.id}
            className={`text-[11px] leading-tight ${
              item.type === 'input'
                ? 'text-white font-semibold'
                : item.type === 'prompt'
                ? 'text-[#38bdf8]'
                : item.type === 'output'
                ? 'text-[#a2a8b8]'
                : 'text-amber-400'
            }`}
          >
            <span className="text-[#595e6f] text-[10px] mr-2">[{item.timestamp}]</span>
            <span>{item.text}</span>
          </div>
        ))}
        <div ref={historyBottomRef} />
      </div>

      {/* Active Command Prompt Input Bar */}
      <div className="flex items-center px-3 py-1.5 bg-[#1a1b20]">
        <div className="flex items-center space-x-1.5 text-white shrink-0 mr-2">
          <Terminal className="w-3.5 h-3.5 text-[#38bdf8]" />
          <span className="font-bold text-white text-xs">Command:</span>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={`Type a command or alias (e.g. C, L, REC, TR, M, RO, F, DIM)...`}
          className="flex-1 bg-transparent text-white placeholder-[#5a6070] text-xs focus:outline-none font-mono"
        />

        <div className="flex items-center space-x-1 pl-2">
          <button
            onClick={executeCurrentInput}
            className="p-1 text-[#8c92a2] hover:text-white rounded hover:bg-[#282b35] transition"
            title="Execute Command"
          >
            <Send className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-[#8c92a2] hover:text-white rounded hover:bg-[#282b35] transition"
            title={isExpanded ? 'Collapse Command History' : 'Expand Command History'}
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
