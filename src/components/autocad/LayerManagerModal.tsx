import React, { useState } from 'react';
import { LayerItem } from '../../types/cad';
import {
  X,
  Plus,
  Check,
  Eye,
  EyeOff,
  Sun,
  Lock,
  Unlock,
  Trash2,
  Layers,
  Palette,
} from 'lucide-react';

interface LayerManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  layers: LayerItem[];
  activeLayerName: string;
  onSetActiveLayer: (name: string, color: string) => void;
  onToggleLayerProp: (layerId: string, prop: 'on' | 'frozen' | 'locked') => void;
  onAddLayer: (newLayer: LayerItem) => void;
}

export const LayerManagerModal: React.FC<LayerManagerModalProps> = ({
  isOpen,
  onClose,
  layers,
  activeLayerName,
  onSetActiveLayer,
  onToggleLayerProp,
  onAddLayer,
}) => {
  const [newLayerName, setNewLayerName] = useState('');
  const [newLayerColor, setNewLayerColor] = useState('#00ff00');
  const [showAddForm, setShowAddForm] = useState(false);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLayerName.trim()) return;
    const newL: LayerItem = {
      id: `layer-${Date.now()}`,
      name: newLayerName.trim().toUpperCase(),
      color: newLayerColor,
      on: true,
      frozen: false,
      locked: false,
      lineweight: '0.25mm',
      linetype: 'Continuous',
    };
    onAddLayer(newL);
    setNewLayerName('');
    setShowAddForm(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#212328] border border-[#3b4050] rounded-lg shadow-2xl overflow-hidden flex flex-col text-xs max-h-[85vh]"
      >
        {/* Header */}
        <div className="bg-[#1c1d22] px-4 py-3 border-b border-[#2d303a] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Layers className="w-4 h-4 text-[#38bdf8]" />
            <span className="font-bold text-white text-sm tracking-wide">
              Layer Properties Manager (LA)
            </span>
            <span className="text-[10px] text-[#868d9e] bg-[#141518] px-2 py-0.5 rounded border border-[#2d303a]">
              Current Layer: <span className="text-white font-mono">{activeLayerName}</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-[#8c92a2] hover:text-white p-1 rounded hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar Bar */}
        <div className="bg-[#191a1f] px-4 py-2 border-b border-[#282a33] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-2.5 py-1 bg-[#007acc] hover:bg-[#0066aa] text-white rounded flex items-center space-x-1.5 font-medium transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Layer (Alt+N)</span>
            </button>
          </div>
          <span className="text-[11px] text-[#8c92a2]">
            Total Layers: <span className="text-white font-mono">{layers.length}</span>
          </span>
        </div>

        {/* Add Layer Inline Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreate}
            className="bg-[#16171b] p-3 border-b border-[#2d303a] flex items-center space-x-3"
          >
            <input
              type="text"
              placeholder="e.g. A-WALL-NEW"
              value={newLayerName}
              onChange={(e) => setNewLayerName(e.target.value)}
              className="bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1 text-white text-xs font-mono uppercase"
              autoFocus
            />
            <input
              type="color"
              value={newLayerColor}
              onChange={(e) => setNewLayerColor(e.target.value)}
              className="w-7 h-7 bg-transparent cursor-pointer rounded"
            />
            <button
              type="submit"
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium"
            >
              Add Layer
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-2 py-1 text-[#8c92a2] hover:text-white"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Layers Table */}
        <div className="flex-1 overflow-auto bg-[#17181c]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#1e2026] text-[#8c92a2] text-[10px] uppercase font-semibold border-b border-[#2d303a] sticky top-0">
                <th className="py-2 px-3 w-10">Status</th>
                <th className="py-2 px-3">Name</th>
                <th className="py-2 px-3 w-16 text-center">On</th>
                <th className="py-2 px-3 w-16 text-center">Freeze</th>
                <th className="py-2 px-3 w-16 text-center">Lock</th>
                <th className="py-2 px-3 w-20">Color</th>
                <th className="py-2 px-3 w-28">Linetype</th>
                <th className="py-2 px-3 w-24">Lineweight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242630] font-mono text-[11px]">
              {layers.map((l) => {
                const isCurrent = l.name === activeLayerName;
                return (
                  <tr
                    key={l.id}
                    onClick={() => onSetActiveLayer(l.name, l.color)}
                    className={`hover:bg-[#252833] cursor-pointer transition ${
                      isCurrent ? 'bg-[#007acc]/15 text-white' : 'text-[#cfd3dd]'
                    }`}
                  >
                    <td className="py-2 px-3 text-center">
                      {isCurrent && (
                        <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-black mx-auto">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3 font-semibold">
                      <span>{l.name}</span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLayerProp(l.id, 'on');
                        }}
                        className={`p-1 rounded hover:bg-white/10 ${
                          l.on ? 'text-amber-400' : 'text-[#555964]'
                        }`}
                        title={l.on ? 'Turn Off' : 'Turn On'}
                      >
                        {l.on ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLayerProp(l.id, 'frozen');
                        }}
                        className={`p-1 rounded hover:bg-white/10 ${
                          l.frozen ? 'text-sky-400' : 'text-amber-400'
                        }`}
                        title={l.frozen ? 'Thaw Layer' : 'Freeze Layer'}
                      >
                        <Sun className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLayerProp(l.id, 'locked');
                        }}
                        className={`p-1 rounded hover:bg-white/10 ${
                          l.locked ? 'text-amber-400' : 'text-[#555964]'
                        }`}
                        title={l.locked ? 'Unlock Layer' : 'Lock Layer'}
                      >
                        {l.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center space-x-1.5">
                        <span
                          className="w-3 h-3 rounded-xs border border-white/20 inline-block"
                          style={{ backgroundColor: l.color }}
                        />
                        <span className="text-[10px] text-[#8c92a2]">{l.color}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-[#abb1c0]">{l.linetype || 'Continuous'}</td>
                    <td className="py-2 px-3 text-[#abb1c0]">{l.lineweight || '0.25mm'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="bg-[#1c1d22] px-4 py-2.5 border-t border-[#2d303a] flex items-center justify-between text-[11px] text-[#868d9e]">
          <span>Double-click or click any row to set it as Current Layer</span>
          <button
            onClick={onClose}
            className="px-4 py-1 bg-[#2b2e38] hover:bg-[#383d4c] text-white rounded font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
