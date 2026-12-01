import React, { useState, useEffect } from 'react';
import { AutoCADTool, AutoCADVariation } from '../../types/cad';
import { useAuth } from '../../context/AuthContext';
import { getNextAndPrevTool } from '../../utils/cadEngine';
import { TopMenuBar } from './TopMenuBar';
import { RibbonToolbar } from './RibbonToolbar';
import { ToolExplorer } from './ToolExplorer';
import { CADCanvas } from './CADCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import { CommandLine } from './CommandLine';
import { StatusBar } from './StatusBar';
import { AdminToolManager } from './AdminToolManager';

interface AutoCADSimulatorProps {
  tools: AutoCADTool[];
  onSaveTools: (updatedTools: AutoCADTool[]) => void;
  onResetTools: () => void;
  initialToolId?: string;
  initialVariationId?: string;
  onReturnToDashboard: () => void;
}

export const AutoCADSimulator: React.FC<AutoCADSimulatorProps> = ({
  tools,
  onSaveTools,
  onResetTools,
  initialToolId = 'circle',
  initialVariationId = 'circle-radius',
  onReturnToDashboard,
}) => {
  const { setLastVisited, currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';

  const [selectedToolId, setSelectedToolId] = useState<string>(initialToolId);
  const [selectedVariationId, setSelectedVariationId] = useState<string>(initialVariationId);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number }>({ x: 250, y: 180 });
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [activeLayerName, setActiveLayerName] = useState('A-WALL');
  const [activeLayerColor, setActiveLayerColor] = useState('#00ffff');

  // Synchronize when initial props change
  useEffect(() => {
    if (initialToolId) setSelectedToolId(initialToolId);
    if (initialVariationId) setSelectedVariationId(initialVariationId);
  }, [initialToolId, initialVariationId]);

  // Find active tool and variation
  const selectedTool = tools.find((t) => t.id === selectedToolId);
  const currentTool = selectedTool?.variations.some((v) => v.id === selectedVariationId)
    ? selectedTool
    : tools.find((t) => t.variations.some((v) => v.id === selectedVariationId)) || selectedTool || tools[0];
  const currentVariation =
    currentTool.variations.find((v) => v.id === selectedVariationId) ||
    currentTool.variations[0];

  // Record last visited in user account
  useEffect(() => {
    if (currentTool && currentVariation) {
      setLastVisited(currentTool.id, currentVariation.id);
    }
  }, [currentTool.id, currentVariation.id]);

  // Handlers
  const handleSelectTool = (toolId: string, variationId?: string) => {
    const requestedTool = tools.find((t) => t.id === toolId);
    const targetTool = variationId && !requestedTool?.variations.some((v) => v.id === variationId)
      ? tools.find((t) => t.variations.some((v) => v.id === variationId)) || requestedTool
      : requestedTool;
    if (!targetTool) return;
    setSelectedToolId(targetTool.id);
    if (variationId) {
      setSelectedVariationId(variationId);
    } else {
      setSelectedVariationId(targetTool.variations[0]?.id || '');
    }
  };

  const handleSelectVariation = (variation: AutoCADVariation) => {
    setSelectedVariationId(variation.id);
  };

  // Next / Previous Tutorial navigation
  const nav = getNextAndPrevTool(currentTool.id, currentVariation.id, tools);

  const handleNext = () => {
    if (nav.next) {
      setSelectedToolId(nav.next.tool.id);
      setSelectedVariationId(nav.next.variation.id);
    }
  };

  const handlePrev = () => {
    if (nav.prev) {
      setSelectedToolId(nav.prev.tool.id);
      setSelectedVariationId(nav.prev.variation.id);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#1e1f23] text-[#e1e3e8] overflow-hidden select-none">
      {/* 1. Top Menu Bar */}
      <TopMenuBar
        onSelectTool={handleSelectTool}
        onReturnToDashboard={onReturnToDashboard}
        onOpenAdminManager={() => isAdmin && setIsAdminOpen(true)}
        isAdmin={isAdmin}
        currentDrawingName="Drawing1.dwg"
      />

      {/* 2. Ribbon Toolbar */}
      <RibbonToolbar
        tools={tools}
        selectedToolId={currentTool.id}
        selectedVariationId={currentVariation.id}
        onSelectTool={handleSelectTool}
        activeLayerName={activeLayerName}
        activeLayerColor={activeLayerColor}
        onSetActiveLayer={(name, color) => {
          setActiveLayerName(name);
          setActiveLayerColor(color);
        }}
        onReturnToDashboard={onReturnToDashboard}
      />

      {/* 3. Middle Area: Left Tool Explorer + Main CAD Drawing Workspace + Right Properties */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Tool Explorer Panel */}
        <ToolExplorer
          currentTool={currentTool}
          currentVariation={currentVariation}
          allTools={tools}
          onSelectTool={handleSelectTool}
          onSelectVariation={handleSelectVariation}
        />

        {/* Center Main Drawing & Tutorial Workspace */}
        <CADCanvas
          currentTool={currentTool}
          currentVariation={currentVariation}
          onNextVariation={handleNext}
          onPrevVariation={handlePrev}
          hasNext={!!nav.next}
          hasPrev={!!nav.prev}
          onSelectRelatedTool={(relId) => handleSelectTool(relId)}
          onCoordinateHover={(x, y) => setCursorCoords({ x, y })}
        />

        {/* Right Properties Panel */}
        <PropertiesPanel
          tool={currentTool}
          variation={currentVariation}
          activeLayerName={activeLayerName}
          activeLayerColor={activeLayerColor}
        />
      </div>

      {/* 4. Bottom Command Line Panel */}
      <CommandLine
        currentTool={currentTool}
        tools={tools}
        onExecuteCommand={handleSelectTool}
      />

      {/* 5. Bottom Status Bar */}
      <StatusBar cursorCoords={cursorCoords} />

      {/* Admin Tool Database Manager Modal */}
      {isAdmin && <AdminToolManager
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        tools={tools}
        onSaveTools={onSaveTools}
        onResetTools={onResetTools}
      />}
    </div>
  );
};
