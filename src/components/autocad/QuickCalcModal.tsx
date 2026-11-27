import React, { useState } from 'react';
import { X, Delete, RotateCcw, Calculator, CornerDownLeft } from 'lucide-react';

interface QuickCalcModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPasteValue?: (val: string) => void;
}

export const QuickCalcModal: React.FC<QuickCalcModalProps> = ({
  isOpen,
  onClose,
  onPasteValue,
}) => {
  const [expression, setExpression] = useState('0');
  const [history, setHistory] = useState<string[]>(['AutoCAD QuickCalc ready']);

  if (!isOpen) return null;

  const handleBtn = (val: string) => {
    if (expression === '0' || expression === 'Error') {
      setExpression(val);
    } else {
      setExpression((prev) => prev + val);
    }
  };

  const handleClear = () => {
    setExpression('0');
  };

  const handleBackspace = () => {
    if (expression.length <= 1) {
      setExpression('0');
    } else {
      setExpression(expression.slice(0, -1));
    }
  };

  const handleEvaluate = () => {
    try {
      // Safe math evaluation
      // Replace symbols
      const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      // eslint-disable-next-line no-eval
      const result = Function(`'use strict'; return (${sanitized})`)();
      const resStr = String(Math.round(result * 10000) / 10000);
      setHistory((prev) => [...prev.slice(-4), `${expression} = ${resStr}`]);
      setExpression(resStr);
      onPasteValue?.(resStr);
    } catch {
      setExpression('Error');
    }
  };

  const applyMathFunc = (func: 'sin' | 'cos' | 'tan' | 'sqrt' | 'sqr') => {
    try {
      const val = parseFloat(expression) || 0;
      let res = 0;
      if (func === 'sin') res = Math.sin((val * Math.PI) / 180);
      if (func === 'cos') res = Math.cos((val * Math.PI) / 180);
      if (func === 'tan') res = Math.tan((val * Math.PI) / 180);
      if (func === 'sqrt') res = Math.sqrt(val);
      if (func === 'sqr') res = val * val;
      const resStr = String(Math.round(res * 10000) / 10000);
      setHistory((prev) => [...prev.slice(-4), `${func}(${val}) = ${resStr}`]);
      setExpression(resStr);
      onPasteValue?.(resStr);
    } catch {
      setExpression('Error');
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-80 bg-[#212328] border border-[#3b4050] rounded-lg shadow-2xl overflow-hidden flex flex-col text-xs"
      >
        {/* AutoCAD Palette Header */}
        <div className="bg-[#1c1d22] px-3 py-2 border-b border-[#2d303a] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calculator className="w-4 h-4 text-[#38bdf8]" />
            <span className="font-bold text-white tracking-wide">AutoCAD QuickCalc</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#8c92a2] hover:text-white p-0.5 rounded hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* History Area */}
        <div className="bg-[#17181c] p-2.5 h-20 overflow-y-auto font-mono text-[11px] text-[#8c92a2] space-y-0.5 border-b border-[#282a33]">
          {history.map((h, i) => (
            <div key={i} className="truncate">
              {h}
            </div>
          ))}
        </div>

        {/* Active Expression Display */}
        <div className="bg-[#121316] px-3 py-2 border-b border-[#2d303a] flex items-center justify-between font-mono">
          <span className="text-[10px] text-[#5c6272]">EXPR:</span>
          <span className="text-base font-bold text-[#38bdf8] truncate">{expression}</span>
        </div>

        {/* Buttons Grid */}
        <div className="p-3 space-y-2">
          {/* Scientific Quick Row */}
          <div className="grid grid-cols-5 gap-1 text-[10px] font-mono">
            <button
              onClick={() => applyMathFunc('sin')}
              className="py-1.5 bg-[#2a2d36] hover:bg-[#343844] text-[#cfd3dd] rounded"
            >
              sin
            </button>
            <button
              onClick={() => applyMathFunc('cos')}
              className="py-1.5 bg-[#2a2d36] hover:bg-[#343844] text-[#cfd3dd] rounded"
            >
              cos
            </button>
            <button
              onClick={() => applyMathFunc('tan')}
              className="py-1.5 bg-[#2a2d36] hover:bg-[#343844] text-[#cfd3dd] rounded"
            >
              tan
            </button>
            <button
              onClick={() => applyMathFunc('sqrt')}
              className="py-1.5 bg-[#2a2d36] hover:bg-[#343844] text-[#cfd3dd] rounded"
            >
              √
            </button>
            <button
              onClick={() => applyMathFunc('sqr')}
              className="py-1.5 bg-[#2a2d36] hover:bg-[#343844] text-[#cfd3dd] rounded"
            >
              x²
            </button>
          </div>

          {/* Standard Keypad */}
          <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
            <button
              onClick={handleClear}
              className="py-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded border border-red-800/40 font-bold"
            >
              C
            </button>
            <button
              onClick={handleBackspace}
              className="py-2 bg-[#2a2d36] hover:bg-[#343844] text-[#cfd3dd] rounded flex items-center justify-center"
            >
              <Delete className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleBtn('/')}
              className="py-2 bg-[#2a2d36] hover:bg-[#343844] text-[#38bdf8] font-bold rounded"
            >
              /
            </button>
            <button
              onClick={() => handleBtn('*')}
              className="py-2 bg-[#2a2d36] hover:bg-[#343844] text-[#38bdf8] font-bold rounded"
            >
              *
            </button>

            {['7', '8', '9'].map((n) => (
              <button
                key={n}
                onClick={() => handleBtn(n)}
                className="py-2 bg-[#1e2026] hover:bg-[#2b2e38] text-white font-medium rounded border border-[#2e313b]"
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => handleBtn('-')}
              className="py-2 bg-[#2a2d36] hover:bg-[#343844] text-[#38bdf8] font-bold rounded"
            >
              -
            </button>

            {['4', '5', '6'].map((n) => (
              <button
                key={n}
                onClick={() => handleBtn(n)}
                className="py-2 bg-[#1e2026] hover:bg-[#2b2e38] text-white font-medium rounded border border-[#2e313b]"
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => handleBtn('+')}
              className="py-2 bg-[#2a2d36] hover:bg-[#343844] text-[#38bdf8] font-bold rounded"
            >
              +
            </button>

            {['1', '2', '3'].map((n) => (
              <button
                key={n}
                onClick={() => handleBtn(n)}
                className="py-2 bg-[#1e2026] hover:bg-[#2b2e38] text-white font-medium rounded border border-[#2e313b]"
              >
                {n}
              </button>
            ))}
            <button
              onClick={handleEvaluate}
              className="row-span-2 py-2 bg-[#007acc] hover:bg-[#0066aa] text-white font-bold rounded flex items-center justify-center shadow-md shadow-sky-950/40"
            >
              <CornerDownLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleBtn('0')}
              className="col-span-2 py-2 bg-[#1e2026] hover:bg-[#2b2e38] text-white font-medium rounded border border-[#2e313b]"
            >
              0
            </button>
            <button
              onClick={() => handleBtn('.')}
              className="py-2 bg-[#1e2026] hover:bg-[#2b2e38] text-white font-medium rounded border border-[#2e313b]"
            >
              .
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-2 bg-[#1c1d22] border-t border-[#2d303a] flex items-center justify-between text-[10px] text-[#868d9e]">
          <span>AutoCAD QuickCalc Engine</span>
          <button
            onClick={() => {
              onPasteValue?.(expression);
              onClose();
            }}
            className="text-[#38bdf8] hover:underline font-medium"
          >
            Apply to Drawing
          </button>
        </div>
      </div>
    </div>
  );
};
