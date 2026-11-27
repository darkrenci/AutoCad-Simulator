import React, { useState } from 'react';
import { X, Filter, Check } from 'lucide-react';

interface QuickSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilter?: (entityType: string, property: string, value: string) => void;
}

export const QuickSelectModal: React.FC<QuickSelectModalProps> = ({
  isOpen,
  onClose,
  onApplyFilter,
}) => {
  const [objectType, setObjectType] = useState('Multiple');
  const [property, setProperty] = useState('Layer');
  const [operator, setOperator] = useState('= Equals');
  const [value, setValue] = useState('A-WALL');

  if (!isOpen) return null;

  const handleApply = () => {
    onApplyFilter?.(objectType, property, value);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-96 bg-[#212328] border border-[#3b4050] rounded-lg shadow-2xl overflow-hidden flex flex-col text-xs"
      >
        {/* Header */}
        <div className="bg-[#1c1d22] px-3.5 py-2.5 border-b border-[#2d303a] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-[#38bdf8]" />
            <span className="font-bold text-white tracking-wide">Quick Select (QSELECT)</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#8c92a2] hover:text-white p-0.5 rounded hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 space-y-3.5 bg-[#17181c]">
          <div>
            <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Apply to:</label>
            <select
              className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
              defaultValue="Entire drawing"
            >
              <option value="Entire drawing">Entire drawing</option>
              <option value="Current selection">Current selection</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Object type:</label>
            <select
              value={objectType}
              onChange={(e) => setObjectType(e.target.value)}
              className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
            >
              <option value="Multiple">Multiple (All Object Types)</option>
              <option value="Line">Line</option>
              <option value="Polyline">Polyline</option>
              <option value="Circle">Circle</option>
              <option value="Arc">Arc</option>
              <option value="Dimension">Rotated Dimension</option>
              <option value="Text">MText</option>
              <option value="Block Reference">Block Reference</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Properties:</label>
            <select
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
            >
              <option value="Layer">Layer</option>
              <option value="Color">Color</option>
              <option value="Linetype">Linetype</option>
              <option value="Lineweight">Lineweight</option>
              <option value="Radius">Radius</option>
              <option value="Length">Length</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Operator:</label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full bg-[#121316] border border-[#3b4050] rounded px-2 py-1.5 text-white font-mono text-xs"
              >
                <option value="= Equals">= Equals</option>
                <option value="!= Not Equal">!= Not Equal</option>
                <option value="> Greater than">&gt; Greater than</option>
                <option value="< Less than">&lt; Less than</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Value:</label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#282a33] text-[11px] text-[#abb1c0]">
            <p>How to include in selection set:</p>
            <div className="flex items-center space-x-4 mt-1.5">
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input type="radio" name="how" defaultChecked className="accent-[#007acc]" />
                <span>Include in new selection set</span>
              </label>
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input type="radio" name="how" className="accent-[#007acc]" />
                <span>Exclude from new selection set</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#1c1d22] px-4 py-2.5 border-t border-[#2d303a] flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#2b2e38] hover:bg-[#383d4c] text-white rounded font-medium transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-4 py-1 bg-[#007acc] hover:bg-[#0066aa] text-white rounded font-semibold transition shadow-md shadow-sky-950/40"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
