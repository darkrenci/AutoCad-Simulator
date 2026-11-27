import React, { useState } from 'react';
import { AutoCADTool, AutoCADVariation, ToolCategory } from '../../types/cad';
import { deleteTutorialVideo, saveTutorialVideo } from '../../utils/mediaStorage';
import {
  Database,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  RotateCcw,
  X,
  Edit2,
  Check,
  Video,
  Image,
  UploadCloud,
} from 'lucide-react';

interface AdminToolManagerProps {
  isOpen: boolean;
  onClose: () => void;
  tools: AutoCADTool[];
  onSaveTools: (newTools: AutoCADTool[]) => void;
  onResetTools: () => void;
}

export const AdminToolManager: React.FC<AdminToolManagerProps> = ({
  isOpen,
  onClose,
  tools,
  onSaveTools,
  onResetTools,
}) => {
  const [selectedToolId, setSelectedToolId] = useState<string>(tools[0]?.id || '');
  const [editingTool, setEditingTool] = useState<AutoCADTool | null>(null);
  const [selectedVariationIndex, setSelectedVariationIndex] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isAddingNewTool, setIsAddingNewTool] = useState(false);

  // New tool template
  const [newToolName, setNewToolName] = useState('');
  const [newToolCommand, setNewToolCommand] = useState('');
  const [newToolAlias, setNewToolAlias] = useState('');
  const [newToolCategory, setNewToolCategory] = useState<ToolCategory>('Draw');
  const [newToolPurpose, setNewToolPurpose] = useState('');

  if (!isOpen) return null;

  const currentTool = tools.find((t) => t.id === selectedToolId) || tools[0];

  const handleUpdateVariation = (field: keyof AutoCADVariation, value: any) => {
    if (!currentTool) return;
    const updatedVariations = [...currentTool.variations];
    updatedVariations[selectedVariationIndex] = {
      ...updatedVariations[selectedVariationIndex],
      [field]: value,
    };

    const updatedTool = { ...currentTool, variations: updatedVariations };
    const updatedTools = tools.map((t) => (t.id === currentTool.id ? updatedTool : t));
    onSaveTools(updatedTools);
    setStatusMessage('Saved variation changes.');
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleUpdateSteps = (stepsText: string) => {
    const stepsArray = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    handleUpdateVariation('steps', stepsArray);
  };

  const handleSetVideoUrl = (videoUrl: string) => {
    if (!currentTool) return;
    const previousStorageKey = currentTool.variations[selectedVariationIndex]?.videoStorageKey;
    if (previousStorageKey) void deleteTutorialVideo(previousStorageKey);

    const updatedVariations = [...currentTool.variations];
    updatedVariations[selectedVariationIndex] = {
      ...updatedVariations[selectedVariationIndex],
      videoUrl,
      videoStorageKey: undefined,
      videoFileName: undefined,
    };
    onSaveTools(tools.map((tool) => tool.id === currentTool.id ? { ...currentTool, variations: updatedVariations } : tool));
  };

  const handleMediaUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    field: 'videoUrl' | 'instructionImageUrl',
    acceptedType: 'video' | 'image'
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith(`${acceptedType}/`)) {
      setStatusMessage(`Choose a valid ${acceptedType} file.`);
      return;
    }

    const maxSize = acceptedType === 'video' ? 500 * 1024 * 1024 : 2 * 1024 * 1024;
    if (file.size > maxSize) {
      setStatusMessage(`${file.name} is too large. Uploaded videos can be up to 500 MB; images can be up to 2 MB.`);
      return;
    }

    if (acceptedType === 'video') {
      try {
        setStatusMessage(`Saving ${file.name} to the browser media library…`);
        const videoStorageKey = await saveTutorialVideo(file);
        if (!currentTool) return;
        const updatedVariations = [...currentTool.variations];
        updatedVariations[selectedVariationIndex] = {
          ...updatedVariations[selectedVariationIndex],
          videoUrl: '',
          videoStorageKey,
          videoFileName: file.name,
        };
        onSaveTools(tools.map((tool) => tool.id === currentTool.id ? { ...currentTool, variations: updatedVariations } : tool));
        setStatusMessage(`Tutorial video uploaded: ${file.name}`);
      } catch (error) {
        console.error('Failed to save tutorial video', error);
        setStatusMessage('The video could not be saved. Check available browser storage, then try again.');
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      handleUpdateVariation(field, reader.result as string);
      setStatusMessage(`${acceptedType === 'video' ? 'Tutorial video' : 'Instruction image'} uploaded: ${file.name}`);
    };
    reader.onerror = () => setStatusMessage(`Could not read ${file.name}. Please try again.`);
    reader.readAsDataURL(file);
  };

  const handleAddVariation = () => {
    if (!currentTool) return;
    const newVar: AutoCADVariation = {
      id: `${currentTool.id}-method-${Date.now()}`,
      name: `New ${currentTool.name} Method`,
      code: 'NEW',
      description: `Method description for ${currentTool.name}`,
      purpose: `Purpose of this ${currentTool.name} technique`,
      steps: [
        `1. Start ${currentTool.name} command.`,
        '2. Pick first reference point.',
        '3. Enter value and press Enter.',
      ],
      practicalExample: 'Engineering and architectural application detail.',
      commandSyntax: `Command: ${currentTool.command} > Method`,
      commandAlias: currentTool.alias,
      videoDuration: '3:00',
    };

    const updatedTool = {
      ...currentTool,
      variations: [...currentTool.variations, newVar],
    };

    const updatedTools = tools.map((t) => (t.id === currentTool.id ? updatedTool : t));
    onSaveTools(updatedTools);
    setSelectedVariationIndex(updatedTool.variations.length - 1);
    setStatusMessage('New tool variation added.');
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleCreateNewTool = () => {
    if (!newToolName.trim() || !newToolCommand.trim()) return;

    const toolId = newToolName.trim().toLowerCase().replace(/\s+/g, '-');
    const newTool: AutoCADTool = {
      id: toolId,
      name: newToolName.trim(),
      command: newToolCommand.trim().toUpperCase(),
      alias: (newToolAlias || newToolCommand.slice(0, 2)).trim().toUpperCase(),
      category: newToolCategory,
      ribbonTab: 'Home',
      ribbonGroup: newToolCategory === 'Draw' ? 'Draw' : 'Modify',
      icon: 'circle',
      purpose: newToolPurpose || `Creates ${newToolName} geometry.`,
      shortDescription: `Draws and modifies ${newToolName} objects in 2D space.`,
      difficulty: 'Beginner',
      estimatedTime: '3 mins',
      applicableOsnaps: ['Endpoint', 'Intersection'],
      relatedTools: [],
      variations: [
        {
          id: `${toolId}-standard`,
          name: `Standard ${newToolName}`,
          code: 'STD',
          description: `Standard method for ${newToolName}`,
          purpose: `Creates ${newToolName} using default prompt options.`,
          steps: [
            `1. Type ${newToolCommand.toUpperCase()} and press Enter.`,
            '2. Follow dynamic command prompts.',
            '3. Press Enter to complete.',
          ],
          practicalExample: `Architectural drafting of ${newToolName}.`,
          commandSyntax: `Command: ${newToolCommand.toUpperCase()}`,
          commandAlias: (newToolAlias || newToolCommand.slice(0, 2)).trim().toUpperCase(),
          videoDuration: '3:00',
        },
      ],
    };

    const updatedTools = [...tools, newTool];
    onSaveTools(updatedTools);
    setSelectedToolId(newTool.id);
    setSelectedVariationIndex(0);
    setIsAddingNewTool(false);
    setNewToolName('');
    setNewToolCommand('');
    setStatusMessage(`Created tool "${newTool.name}" successfully.`);
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const exportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(tools, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'autocad_tools_database.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const currentVar = currentTool.variations[selectedVariationIndex] || currentTool.variations[0];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
      <div className="bg-[#1f2127] border border-[#373c49] rounded-xl max-w-5xl w-full h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-[#18191e] border-b border-[#2d303a] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-[#007acc] flex items-center justify-center text-white">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                AutoCAD Curriculum & Tools Database Manager (Admin)
              </h2>
              <p className="text-xs text-[#8c92a2]">
                Upload tutorial media and instruction images for every AutoCAD tool variation.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={exportJson}
              className="px-3 py-1.5 bg-[#292c36] hover:bg-[#343846] text-[#cfd3dd] rounded text-xs flex items-center space-x-1.5 border border-[#3b4050]"
              title="Export database as JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={onResetTools}
              className="px-3 py-1.5 bg-[#292c36] hover:bg-[#343846] text-amber-300 rounded text-xs flex items-center space-x-1.5 border border-[#3b4050]"
              title="Reset to initial factory tools database"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-[#8c92a2] hover:text-white rounded hover:bg-[#2c303a]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Message Notification */}
        {statusMessage && (
          <div className="bg-emerald-950/70 border-b border-emerald-700/60 px-4 py-2 text-xs text-emerald-300 flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Tools List */}
          <div className="w-64 border-r border-[#2d303a] bg-[#1a1b20] flex flex-col p-3 space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-[#292c35]">
              <span className="text-xs font-bold text-white uppercase">Tools ({tools.length})</span>
              <button
                onClick={() => setIsAddingNewTool(true)}
                className="text-[11px] text-[#38bdf8] hover:underline flex items-center space-x-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add Tool</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1">
              {tools.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedToolId(t.id);
                    setSelectedVariationIndex(0);
                    setIsAddingNewTool(false);
                  }}
                  className={`w-full text-left p-2 rounded text-xs flex items-center justify-between transition ${
                    selectedToolId === t.id && !isAddingNewTool
                      ? 'bg-[#007acc] text-white font-medium'
                      : 'hover:bg-[#262831] text-[#cfd3dd]'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <span className="font-mono text-[10px] bg-[#141518] px-1 py-0.5 rounded text-[#38bdf8]">
                      {t.alias}
                    </span>
                    <span className="truncate">{t.name}</span>
                  </div>
                  <span className="text-[10px] text-[#8c92a2]">{t.variations.length}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Tool & Variation Editor */}
          <div className="flex-1 overflow-y-auto p-6 bg-[#1f2127] space-y-6 text-xs">
            {isAddingNewTool ? (
              /* Add New Tool Form */
              <div className="bg-[#18191e] border border-[#2e313c] rounded-xl p-5 space-y-4 max-w-xl">
                <h3 className="text-sm font-bold text-white">Create New AutoCAD Master Tool</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[#9aa0ae] mb-1">Tool Name:</label>
                    <input
                      type="text"
                      value={newToolName}
                      onChange={(e) => setNewToolName(e.target.value)}
                      placeholder="e.g. Chamfer"
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#9aa0ae] mb-1">Command Name:</label>
                      <input
                        type="text"
                        value={newToolCommand}
                        onChange={(e) => setNewToolCommand(e.target.value)}
                        placeholder="e.g. CHAMFER"
                        className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#9aa0ae] mb-1">Shortcut Alias:</label>
                      <input
                        type="text"
                        value={newToolAlias}
                        onChange={(e) => setNewToolAlias(e.target.value)}
                        placeholder="e.g. CHA"
                        className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#9aa0ae] mb-1">Category:</label>
                    <select
                      value={newToolCategory}
                      onChange={(e) => setNewToolCategory(e.target.value as ToolCategory)}
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    >
                      <option value="Draw">Draw</option>
                      <option value="Modify">Modify</option>
                      <option value="Annotation">Annotation</option>
                      <option value="Layers">Layers</option>
                      <option value="Dimension">Dimension</option>
                      <option value="Utilities">Utilities</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#9aa0ae] mb-1">Purpose / Function:</label>
                    <textarea
                      value={newToolPurpose}
                      onChange={(e) => setNewToolPurpose(e.target.value)}
                      placeholder="What this AutoCAD command accomplishes..."
                      rows={3}
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    onClick={() => setIsAddingNewTool(false)}
                    className="px-3 py-1.5 text-[#8c92a2] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateNewTool}
                    className="px-4 py-1.5 bg-[#007acc] text-white rounded font-medium hover:bg-[#0062a3]"
                  >
                    Create Tool
                  </button>
                </div>
              </div>
            ) : currentVar ? (
              /* Edit Existing Tool & Variations */
              <div className="space-y-6">
                {/* Tool Meta Row */}
                <div className="p-4 bg-[#18191e] border border-[#2e313c] rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#8c92a2]">Editing Tool:</span>
                    <h3 className="text-base font-bold text-white flex items-center space-x-2">
                      <span>{currentTool.name}</span>
                      <span className="text-xs font-mono text-[#38bdf8] bg-[#007acc]/20 px-2 py-0.5 rounded">
                        Command: {currentTool.command} ({currentTool.alias})
                      </span>
                    </h3>
                  </div>

                  <button
                    onClick={handleAddVariation}
                    className="px-3 py-1.5 bg-[#007acc] text-white rounded text-xs flex items-center space-x-1.5 hover:bg-[#0062a3]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Variation</span>
                  </button>
                </div>

                {/* Variation Tabs */}
                <div>
                  <label className="block text-xs font-semibold text-[#8c92a2] uppercase mb-2">
                    Tool Variations ({currentTool.variations.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {currentTool.variations.map((v, idx) => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariationIndex(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
                          selectedVariationIndex === idx
                            ? 'bg-[#007acc] border-[#007acc] text-white'
                            : 'bg-[#18191e] border-[#2d303a] text-[#8c92a2] hover:text-white'
                        }`}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Editable Fields for Active Variation */}
                <div className="bg-[#18191e] border border-[#2e313c] rounded-xl p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#8c92a2] mb-1">Variation Title:</label>
                      <input
                        type="text"
                        value={currentVar.name}
                        onChange={(e) => handleUpdateVariation('name', e.target.value)}
                        className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#8c92a2] mb-1">Command Alias / Code:</label>
                      <input
                        type="text"
                        value={currentVar.commandAlias}
                        onChange={(e) => handleUpdateVariation('commandAlias', e.target.value)}
                        className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#8c92a2] mb-1">
                      Tutorial Video (upload or direct URL):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                      <div className="relative">
                        <Video className="w-4 h-4 text-[#697082] absolute left-3 top-2.5" />
                        <input
                          type="url"
                          value={currentVar.videoUrl || ''}
                          onChange={(e) => handleSetVideoUrl(e.target.value)}
                          placeholder="Paste a direct .mp4 or .webm URL"
                          className="w-full bg-[#121316] border border-[#353945] rounded pl-9 pr-3 py-1.5 text-white font-mono"
                        />
                      </div>
                      <label className="cursor-pointer px-3 py-1.5 bg-[#252a35] hover:bg-[#313846] border border-[#3b4050] rounded text-[#cfd3dd] flex items-center justify-center gap-1.5">
                        <UploadCloud className="w-3.5 h-3.5 text-[#38bdf8]" />
                        <span>Upload video</span>
                        <input type="file" accept="video/mp4,video/webm,video/ogg" className="sr-only" onChange={(event) => handleMediaUpload(event, 'videoUrl', 'video')} />
                      </label>
                    </div>
                    <p className="mt-1 text-[10px] text-[#697082]">
                      {currentVar.videoStorageKey
                        ? `Uploaded locally: ${currentVar.videoFileName || 'tutorial video'}. Available in this browser only.`
                        : 'Uploads up to 500 MB are saved in this browser. Use a direct hosted URL when students need access on other devices.'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#2e3441] bg-[#151619] p-3">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <label className="block text-xs text-[#cfd3dd] font-semibold">Instruction Image</label>
                      {currentVar.instructionImageUrl && (
                        <button onClick={() => handleUpdateVariation('instructionImageUrl', '')} className="text-[11px] text-red-300 hover:text-red-200">Remove image</button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                      <div className="relative">
                        <Image className="w-4 h-4 text-[#697082] absolute left-3 top-2.5" />
                        <input
                          type="url"
                          value={currentVar.instructionImageUrl || ''}
                          onChange={(e) => handleUpdateVariation('instructionImageUrl', e.target.value)}
                          placeholder="Paste an image URL or upload a PNG/JPG"
                          className="w-full bg-[#121316] border border-[#353945] rounded pl-9 pr-3 py-1.5 text-white font-mono"
                        />
                      </div>
                      <label className="cursor-pointer px-3 py-1.5 bg-[#252a35] hover:bg-[#313846] border border-[#3b4050] rounded text-[#cfd3dd] flex items-center justify-center gap-1.5">
                        <UploadCloud className="w-3.5 h-3.5 text-[#38bdf8]" />
                        <span>Upload image</span>
                        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(event) => handleMediaUpload(event, 'instructionImageUrl', 'image')} />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={currentVar.instructionImageAlt || ''}
                      onChange={(e) => handleUpdateVariation('instructionImageAlt', e.target.value)}
                      placeholder="Image description for students and screen readers"
                      className="mt-2 w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    />
                    {currentVar.instructionImageUrl && (
                      <img src={currentVar.instructionImageUrl} alt="Instruction preview" className="mt-3 h-32 max-w-full rounded border border-[#3a4050] object-contain bg-[#0f1013]" />
                    )}
                    <p className="mt-2 text-[10px] text-[#697082]">Use one annotated screenshot or diagram that explains the active variation.</p>
                  </div>

                  <div>
                    <label className="block text-xs text-[#8c92a2] mb-1">Short Description:</label>
                    <textarea
                      value={currentVar.description}
                      onChange={(e) => handleUpdateVariation('description', e.target.value)}
                      rows={2}
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#8c92a2] mb-1">Purpose / Function:</label>
                    <textarea
                      value={currentVar.purpose}
                      onChange={(e) => handleUpdateVariation('purpose', e.target.value)}
                      rows={2}
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#8c92a2] mb-1">
                      Step-by-Step Instructions (one step per line):
                    </label>
                    <textarea
                      value={currentVar.steps.join('\n')}
                      onChange={(e) => handleUpdateSteps(e.target.value)}
                      rows={4}
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white font-mono text-[11px]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#8c92a2] mb-1">Practical Real-World Example:</label>
                    <textarea
                      value={currentVar.practicalExample}
                      onChange={(e) => handleUpdateVariation('practicalExample', e.target.value)}
                      rows={2}
                      className="w-full bg-[#121316] border border-[#353945] rounded px-3 py-1.5 text-white"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
