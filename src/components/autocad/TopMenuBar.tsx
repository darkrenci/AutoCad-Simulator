import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  FolderOpen,
  Save,
  Printer,
  Undo2,
  Redo2,
  Search,
  HelpCircle,
  LayoutDashboard,
  Database,
  ChevronDown,
  Maximize2,
  Minimize2,
  Settings,
  User,
  Compass,
} from 'lucide-react';

interface TopMenuBarProps {
  onSelectTool: (toolId: string, variationId?: string) => void;
  onReturnToDashboard: () => void;
  onOpenAdminManager: () => void;
  isAdmin: boolean;
  currentDrawingName?: string;
}

export const TopMenuBar: React.FC<TopMenuBarProps> = ({
  onSelectTool,
  onReturnToDashboard,
  onOpenAdminManager,
  isAdmin,
  currentDrawingName = 'Drawing1.dwg',
}) => {
  const { currentUser } = useAuth();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isAppMenuOpen, setIsAppMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setIsAppMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const MENUS = [
    {
      name: 'File',
      items: [
        { label: 'New...', shortcut: 'Ctrl+N', action: () => alert('Educational Simulation: New Drawing template (.dwt) created.') },
        { label: 'Open...', shortcut: 'Ctrl+O', action: () => alert('Educational Simulation: Open .dwg file dialog.') },
        { label: 'Save', shortcut: 'Ctrl+S', action: () => alert('Drawing1.dwg saved successfully.') },
        { label: 'Save As...', shortcut: 'Ctrl+Shift+S', action: () => alert('Educational Simulation: Save As dialog.') },
        { divider: true },
        { label: 'Plot / Print', shortcut: 'Ctrl+P', action: () => window.print() },
        { divider: true },
        { label: 'Return to Dashboard', shortcut: 'Esc', action: onReturnToDashboard },
      ],
    },
    {
      name: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', action: () => {} },
        { label: 'Redo', shortcut: 'Ctrl+Y', action: () => {} },
        { divider: true },
        { label: 'Cut', shortcut: 'Ctrl+X', action: () => {} },
        { label: 'Copy with Base Point', shortcut: 'Ctrl+Shift+C', action: () => onSelectTool('copy') },
        { label: 'Paste', shortcut: 'Ctrl+V', action: () => {} },
      ],
    },
    {
      name: 'View',
      items: [
        { label: 'Zoom Window', shortcut: 'Z, W', action: () => {} },
        { label: 'Zoom Extents', shortcut: 'Z, E', action: () => {} },
        { label: 'Pan Realtime', shortcut: 'P', action: () => {} },
        { divider: true },
        { label: 'ViewCube', shortcut: 'NAVVCUBE', action: () => {} },
        { label: 'Clean Screen', shortcut: 'Ctrl+0', action: toggleFullscreen },
      ],
    },
    {
      name: 'Insert',
      items: [
        { label: 'Block...', shortcut: 'INSERT', action: () => {} },
        { label: 'External Reference...', shortcut: 'XREF', action: () => {} },
        { label: 'Layout Viewport', shortcut: 'MVIEW', action: () => {} },
      ],
    },
    {
      name: 'Format',
      items: [
        { label: 'Layer...', shortcut: 'LAYER', action: () => onSelectTool('layers', 'layer-manager') },
        { label: 'Text Style...', shortcut: 'STYLE', action: () => onSelectTool('text', 'text-mtext') },
        { label: 'Dimension Style...', shortcut: 'DIMSTYLE', action: () => onSelectTool('dimension', 'dim-linear') },
      ],
    },
    {
      name: 'Tools',
      items: [
        { label: 'Inquiry / Distance', shortcut: 'DIST', action: () => onSelectTool('measure', 'measure-distance') },
        { label: 'Inquiry / Area', shortcut: 'AREA', action: () => onSelectTool('measure', 'measure-area') },
        ...(isAdmin ? [{ divider: true }, { label: 'Manage Tools Database (Admin)', shortcut: 'Ctrl+M', action: onOpenAdminManager }] : []),
      ],
    },
    {
      name: 'Draw',
      items: [
        { label: 'Line', shortcut: 'L', action: () => onSelectTool('line', 'line-standard') },
        { label: 'Polyline (PLINE)', shortcut: 'PL', action: () => onSelectTool('pline', 'pline-standard') },
        { label: 'Construction Line (XLINE)', shortcut: 'XL', action: () => onSelectTool('line', 'line-xline') },
        { label: 'Ray', shortcut: 'RAY', action: () => onSelectTool('line', 'line-ray') },
        { divider: true },
        { label: 'Circle (Center, Radius)', shortcut: 'C', action: () => onSelectTool('circle', 'circle-radius') },
        { label: 'Circle (Center, Diameter)', shortcut: 'C (D)', action: () => onSelectTool('circle', 'circle-diameter') },
        { label: 'Circle (2 Points)', shortcut: '2P', action: () => onSelectTool('circle', 'circle-2p') },
        { label: 'Circle (3 Points)', shortcut: '3P', action: () => onSelectTool('circle', 'circle-3p') },
        { label: 'Circle (Tan, Tan, Radius)', shortcut: 'TTR', action: () => onSelectTool('circle', 'circle-ttr') },
        { label: 'Circle (Tan, Tan, Tan)', shortcut: 'TTT', action: () => onSelectTool('circle', 'circle-ttt') },
        { divider: true },
        { label: 'Arc (3 Points)', shortcut: 'A', action: () => onSelectTool('arc', 'arc-3point') },
        { label: 'Rectangle', shortcut: 'REC', action: () => onSelectTool('rectangle', 'rect-standard') },
        { label: 'Polygon', shortcut: 'POL', action: () => onSelectTool('rectangle', 'rect-polygon') },
        { label: 'Ellipse (Center)', shortcut: 'EL', action: () => onSelectTool('ellipse', 'ellipse-center') },
        { label: 'Hatch', shortcut: 'H', action: () => onSelectTool('hatch', 'hatch-pattern') },
      ],
    },
    {
      name: 'Dimension',
      items: [
        { label: 'Quick Dimension', shortcut: 'DIM', action: () => onSelectTool('dimension', 'dim-linear') },
        { label: 'Linear Dimension', shortcut: 'DLI', action: () => onSelectTool('dimlinear', 'dimlinear-standard') },
        { label: 'Aligned Dimension', shortcut: 'DAL', action: () => onSelectTool('dim-aligned', 'dimaligned-standard') },
        { label: 'Angular Dimension', shortcut: 'DAN', action: () => onSelectTool('dim-angular', 'dimangular-standard') },
        { label: 'Radius Dimension', shortcut: 'DRA', action: () => onSelectTool('dim-radius', 'dimradius-standard') },
        { label: 'Multileader', shortcut: 'MLD', action: () => onSelectTool('leader', 'leader-standard') },
        { label: 'Table Schedule', shortcut: 'TABLE', action: () => onSelectTool('table', 'table-insert') },
      ],
    },
    {
      name: 'Modify',
      items: [
        { label: 'Trim', shortcut: 'TR', action: () => onSelectTool('trim', 'trim-quick') },
        { label: 'Extend', shortcut: 'EX', action: () => onSelectTool('trim', 'extend-quick') },
        { label: 'Move', shortcut: 'M', action: () => onSelectTool('move', 'move-basepoint') },
        { label: 'Copy', shortcut: 'CO', action: () => onSelectTool('copy', 'copy-multiple') },
        { label: 'Stretch', shortcut: 'S', action: () => onSelectTool('stretch', 'stretch-window') },
        { label: 'Rotate', shortcut: 'RO', action: () => onSelectTool('rotate', 'rotate-angle') },
        { label: 'Mirror', shortcut: 'MI', action: () => onSelectTool('mirror', 'mirror-retain') },
        { label: 'Scale', shortcut: 'SC', action: () => onSelectTool('scale', 'scale-factor') },
        { label: 'Fillet', shortcut: 'F', action: () => onSelectTool('fillet', 'fillet-radius') },
        { label: 'Array (Rectangular)', shortcut: 'AR', action: () => onSelectTool('array', 'array-rect') },
        { label: 'Explode', shortcut: 'X', action: () => onSelectTool('explode', 'explode-standard') },
        { label: 'Offset', shortcut: 'O', action: () => onSelectTool('offset', 'offset-distance') },
        { label: 'Erase', shortcut: 'E', action: () => onSelectTool('erase', 'erase-standard') },
      ],
    },
    {
      name: 'Window',
      items: [
        { label: 'Close Active Drawing', shortcut: 'Ctrl+W', action: () => {} },
        { label: 'Tile Horizontally', shortcut: 'TILEHORZ', action: () => {} },
        { label: 'Drawing1.dwg *', shortcut: '1', action: () => {} },
      ],
    },
    {
      name: 'Help',
      items: [
        { label: 'AutoCAD Help', shortcut: 'F1', action: () => alert('AutoCAD Educational Platform: Click any tool in the ribbon or left panel to view its step-by-step video tutorial.') },
        { label: 'Command Aliases Reference', shortcut: '', action: () => {} },
        { divider: true },
        { label: 'About AutoCAD Learning Simulator', shortcut: '', action: () => alert('AutoCAD Interactive Learning Platform 2026. Built for students and CAD apprentices.') },
      ],
    },
  ];

  return (
    <div ref={menuRef} className="bg-[#25272c] text-[#d6d9e0] select-none text-xs border-b border-[#1c1d22]">
      {/* Upper Title and Quick Access Bar */}
      <div className="flex items-center justify-between px-2 py-1 bg-[#1e2025] border-b border-[#2d3037]">
        {/* Left: Red A Application Menu + Quick Access Tools */}
        <div className="flex items-center space-x-1.5">
          {/* Autodesk Red "A" Button */}
          <div className="relative">
            <button
              onClick={() => setIsAppMenuOpen(!isAppMenuOpen)}
              className="w-6 h-6 rounded bg-[#da291c] hover:bg-[#b52014] text-white font-bold flex items-center justify-center shadow-xs transition"
              title="AutoCAD Application Menu"
            >
              <span className="text-sm font-sans tracking-tight">A</span>
            </button>

            {/* Application Menu Dropdown */}
            {isAppMenuOpen && (
              <div className="absolute top-7 left-0 w-64 bg-[#23252b] border border-[#3b404d] rounded shadow-2xl z-50 py-1 text-xs text-[#cfd3dd]">
                <div className="px-3 py-2 bg-[#1b1c20] border-b border-[#323642] flex items-center justify-between">
                  <span className="font-semibold text-white">AutoCAD 2026</span>
                  <span className="text-[10px] text-[#8c92a2]">Educational</span>
                </div>
                <button
                  onClick={() => {
                    setIsAppMenuOpen(false);
                    onSelectTool('line', 'line-standard');
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#007acc] hover:text-white flex items-center space-x-2"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>New Drawing...</span>
                </button>
                {isAdmin && <button
                  onClick={() => {
                    setIsAppMenuOpen(false);
                    onOpenAdminManager();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#007acc] hover:text-white flex items-center space-x-2"
                >
                  <Database className="w-3.5 h-3.5 text-[#38bdf8]" />
                  <span>Manage Tools Database (Admin)</span>
                </button>}
                <div className="border-t border-[#313540] my-1" />
                <button
                  onClick={() => {
                    setIsAppMenuOpen(false);
                    onReturnToDashboard();
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[#007acc] hover:text-white flex items-center space-x-2 text-amber-300"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Exit to Learning Dashboard</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Access Icons */}
          <div className="flex items-center space-x-0.5 border-r border-[#383c48] pr-2">
            <button
              onClick={() => alert('New Drawing created')}
              className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
              title="New (Ctrl+N)"
            >
              <FileText className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => alert('Open Drawing dialog')}
              className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
              title="Open (Ctrl+O)"
            >
              <FolderOpen className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => alert('Drawing saved')}
              className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
              title="Save (Ctrl+S)"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.print()}
              className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
              title="Plot / Print (Ctrl+P)"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {}}
              className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {}}
              className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Workspace Switcher */}
          <div className="flex items-center space-x-1 pl-1">
            <span className="text-[11px] text-[#9399a8]">Workspace:</span>
            <span className="font-semibold text-white bg-[#292c35] px-1.5 py-0.5 rounded text-[11px] border border-[#3b4050]">
              Drafting & Annotation
            </span>
          </div>
        </div>

        {/* Center: Drawing Title & Product Name */}
        <div className="hidden md:flex items-center space-x-2 text-xs font-mono">
          <span className="text-white font-medium">{currentDrawingName}</span>
          <span className="text-[#6c7282]">- Autodesk AutoCAD 2026 Educational Simulator</span>
        </div>

        {/* Right: Quick Controls & Dashboard Link */}
        <div className="flex items-center space-x-2">
          {/* Admin Database Button */}
          {isAdmin && <button
            onClick={onOpenAdminManager}
            className="flex items-center space-x-1 px-2 py-0.5 rounded bg-[#2b2f3a] hover:bg-[#363a47] text-[#9fb3d0] hover:text-white border border-[#3b4050] text-[11px] transition"
            title="Edit tools, descriptions, and video links"
          >
            <Database className="w-3 h-3 text-[#38bdf8]" />
            <span className="hidden sm:inline">Admin Tools DB</span>
          </button>}

          {/* Return to Dashboard CTA */}
          <button
            onClick={onReturnToDashboard}
            className="flex items-center space-x-1 px-2.5 py-0.5 rounded bg-[#007acc] hover:bg-[#0062a3] text-white text-[11px] font-medium transition shadow-xs"
          >
            <LayoutDashboard className="w-3 h-3" />
            <span>Dashboard</span>
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-1 hover:bg-[#323642] rounded text-[#abb1c0] hover:text-white"
            title="Fullscreen Clean Screen (Ctrl+0)"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Dropdown Menu Bar (File, Edit, View, Insert, Format, Tools, Draw, Dimension, Modify, Window, Help) */}
      <div className="flex items-center px-1 py-0.5 space-x-0.5 overflow-x-auto text-[11px]">
        {MENUS.map((menu) => (
          <div key={menu.name} className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === menu.name ? null : menu.name)}
              onMouseEnter={() => {
                if (activeMenu !== null) setActiveMenu(menu.name);
              }}
              className={`px-2 py-0.5 rounded transition ${
                activeMenu === menu.name
                  ? 'bg-[#007acc] text-white font-medium'
                  : 'text-[#c6cad5] hover:bg-[#323642] hover:text-white'
              }`}
            >
              {menu.name}
            </button>

            {/* Menu Dropdown Popup */}
            {activeMenu === menu.name && (
              <div className="absolute top-full left-0 mt-0.5 w-60 bg-[#252830] border border-[#3c4150] rounded shadow-2xl z-50 py-1 text-xs">
                {menu.items.map((item, idx) => {
                  if (item.divider) {
                    return <div key={idx} className="border-t border-[#353946] my-1" />;
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveMenu(null);
                        item.action?.();
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-[#007acc] hover:text-white flex items-center justify-between text-[#d6d9e2] transition"
                    >
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <span className="text-[10px] text-[#868d9e] font-mono group-hover:text-white">
                          {item.shortcut}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
