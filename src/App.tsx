/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './components/auth/AuthPage';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { AutoCADSimulator } from './components/autocad/AutoCADSimulator';
import { INITIAL_AUTOCAD_TOOLS, organizeDrawCommands } from './data/autocadTools';
import { AutoCADTool } from './types/cad';

const TOOLS_STORAGE_KEY = 'autocad_tools_custom_db_v3';

function AppContent() {
  const { currentUser, isLoading } = useAuth();

  // Load custom tools if modified by admin or fallback to initial
  const [tools, setTools] = useState<AutoCADTool[]>(() => {
    try {
      const saved = localStorage.getItem(TOOLS_STORAGE_KEY);
      if (saved) {
        const parsed: AutoCADTool[] = organizeDrawCommands(JSON.parse(saved));
        const existingIds = new Set(parsed.map((t) => t.id));
        const missing = INITIAL_AUTOCAD_TOOLS.filter((t) => !existingIds.has(t.id));
        return [...parsed, ...missing];
      }
    } catch (e) {
      console.error('Error loading custom tools:', e);
    }
    return INITIAL_AUTOCAD_TOOLS;
  });

  // App view state: 'dashboard' | 'simulator'
  const [currentView, setCurrentView] = useState<'dashboard' | 'simulator'>('dashboard');
  const [activeToolId, setActiveToolId] = useState<string>('circle');
  const [activeVariationId, setActiveVariationId] = useState<string>('circle-radius');

  // Check URL parameters for autostart or deep-linking
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    const toolParam = params.get('tool');
    const varParam = params.get('variation');
    const autostart = params.get('autostart');

    if (viewParam === 'simulator' || autostart === '1') {
      setCurrentView('simulator');
    }
    if (toolParam) {
      setActiveToolId(toolParam);
    }
    if (varParam) {
      setActiveVariationId(varParam);
    }
  }, []);

  const handleSaveTools = (updatedTools: AutoCADTool[]) => {
    setTools(updatedTools);
    try {
      localStorage.setItem(TOOLS_STORAGE_KEY, JSON.stringify(updatedTools));
    } catch (e) {
      console.error('Failed to save tools DB:', e);
    }
  };

  const handleResetTools = () => {
    setTools(INITIAL_AUTOCAD_TOOLS);
    localStorage.removeItem(TOOLS_STORAGE_KEY);
  };

  const handleLaunchSimulator = (toolId = 'circle', variationId = 'circle-radius') => {
    setActiveToolId(toolId);
    setActiveVariationId(variationId);
    setCurrentView('simulator');
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-[#141518] flex items-center justify-center text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 rounded bg-[#da291c] flex items-center justify-center text-white font-bold text-xl shadow-lg animate-pulse">
            A
          </div>
          <span className="text-sm font-medium text-[#8c92a2]">
            Loading AutoCAD Learning Platform...
          </span>
        </div>
      </div>
    );
  }

  // Phase 1: Authentication Requirement
  if (!currentUser) {
    return <AuthPage onSuccess={() => setCurrentView('dashboard')} />;
  }

  // Phase 1: User Learning Dashboard
  if (currentView === 'dashboard') {
    return (
      <UserDashboard
        tools={tools}
        onLaunchSimulator={handleLaunchSimulator}
      />
    );
  }

  // Phase 2: Interactive AutoCAD Simulator Desktop Environment
  return (
    <AutoCADSimulator
      tools={tools}
      initialToolId={activeToolId}
      initialVariationId={activeVariationId}
      onSaveTools={handleSaveTools}
      onResetTools={handleResetTools}
      onReturnToDashboard={() => setCurrentView('dashboard')}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
