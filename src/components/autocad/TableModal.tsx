import React, { useState } from 'react';
import { X, Table, Check } from 'lucide-react';

interface TableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertTable?: (rows: number, cols: number, title: string) => void;
}

export const TableModal: React.FC<TableModalProps> = ({
  isOpen,
  onClose,
  onInsertTable,
}) => {
  const [rows, setRows] = useState(6);
  const [cols, setCols] = useState(4);
  const [tableName, setTableName] = useState('DOOR & WINDOW SCHEDULE');

  if (!isOpen) return null;

  const handleInsert = () => {
    onInsertTable?.(rows, cols, tableName);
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
        <div className="bg-[#1c1d22] px-3.5 py-2.5 border-b border-[#2d303a] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Table className="w-4 h-4 text-[#38bdf8]" />
            <span className="font-bold text-white tracking-wide">Insert Table (TABLE)</span>
          </div>
          <button onClick={onClose} className="text-[#8c92a2] hover:text-white p-0.5 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 bg-[#17181c]">
          <div>
            <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">
              Table Title:
            </label>
            <input
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Columns:</label>
              <input
                type="number"
                min={1}
                max={20}
                value={cols}
                onChange={(e) => setCols(parseInt(e.target.value) || 1)}
                className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#8c92a2] mb-1">Data Rows:</label>
              <input
                type="number"
                min={1}
                max={50}
                value={rows}
                onChange={(e) => setRows(parseInt(e.target.value) || 1)}
                className="w-full bg-[#121316] border border-[#3b4050] rounded px-2.5 py-1.5 text-white font-mono text-xs"
              />
            </div>
          </div>

          {/* Table Preview Grid */}
          <div className="mt-2 p-2 bg-[#121316] border border-[#2d303a] rounded">
            <p className="text-[10px] text-[#868d9e] mb-1 uppercase font-semibold">Preview:</p>
            <div className="border border-[#383d4c] bg-[#1a1b22] text-center font-mono text-[10px]">
              <div className="p-1 bg-[#282b36] border-b border-[#383d4c] font-bold text-white truncate">
                {tableName}
              </div>
              <div className="grid grid-cols-4 border-b border-[#383d4c] bg-[#21232c] text-[#abb1c0]">
                {['MARK', 'WIDTH', 'HEIGHT', 'TYPE'].slice(0, cols).map((h, i) => (
                  <div key={i} className="p-1 border-r border-[#383d4c] truncate">
                    {h}
                  </div>
                ))}
              </div>
              <div className="p-1 text-[#5c6272] italic">... {rows} rows of schedule data ...</div>
            </div>
          </div>
        </div>

        <div className="bg-[#1c1d22] px-4 py-2.5 border-t border-[#2d303a] flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[#2b2e38] hover:bg-[#383d4c] text-white rounded font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            className="px-4 py-1 bg-[#007acc] hover:bg-[#0066aa] text-white rounded font-semibold"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  );
};
