import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  FolderCode,
  Globe,
  HardDrive,
  ListPlus,
  Menu,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CURATED_MODELS,
  LlmModelEntry,
  ModelCategory,
  QuantLevel,
  getHuggingFaceDownloadUrl,
  getHuggingFaceRepoUrl,
} from './data/models';
import { ModelInspector } from './components/ModelInspector';
import { LiveHfExplorer } from './components/LiveHfExplorer';
import { BatchScriptView } from './components/BatchScriptView';
import { QueuedDownload } from './types/downloads';

type WorkspaceTab = 'directory' | 'explorer' | 'queue';
type VramCap = 'all' | 4 | 8 | 16 | 24 | 48;

const CATEGORIES: ('All' | ModelCategory)[] = [
  'All',
  'General',
  'Reasoning',
  'Coding',
  'Compact',
];

const VRAM_OPTIONS: { value: VramCap; label: string }[] = [
  { value: 'all', label: 'All Hardware' },
  { value: 4, label: 'Up to 4 GB (Laptop / CPU)' },
  { value: 8, label: 'Up to 8 GB VRAM' },
  { value: 16, label: 'Up to 16 GB VRAM' },
  { value: 24, label: 'Up to 24 GB VRAM' },
  { value: 48, label: '48 GB+ Workstation' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ModelCategory>('All');
  const [selectedQuant, setSelectedQuant] = useState<QuantLevel>('Q4_K_M');
  const [vramCap, setVramCap] = useState<VramCap>('all');
  const [inspectedModel, setInspectedModel] = useState<LlmModelEntry | null>(CURATED_MODELS[1]);
  const [inspectedLiveRepo, setInspectedLiveRepo] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [queue, setQueue] = useState<QueuedDownload[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const queuedIds = useMemo(() => new Set(queue.map((item) => item.id)), [queue]);

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURATED_MODELS.filter((model) => {
      if (selectedCategory !== 'All' && model.category !== selectedCategory) {
        return false;
      }
      const quantSpec = model.quants[selectedQuant];
      if (vramCap !== 'all') {
        if (vramCap === 48) {
          if (quantSpec.vramMinGb < 24) return false;
        } else if (quantSpec.vramMinGb > vramCap) {
          return false;
        }
      }
      if (!q) return true;
      return (
        model.name.toLowerCase().includes(q) ||
        model.provider.toLowerCase().includes(q) ||
        model.family.toLowerCase().includes(q) ||
        model.license.toLowerCase().includes(q) ||
        model.summary.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, selectedQuant, vramCap]);

  const handleCopyDirectUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleAddToQueue = (item: QueuedDownload) => {
    setQueue((prev) => (prev.some((existing) => existing.id === item.id) ? prev : [...prev, item]));
  };

  const handleRemoveFromQueue = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setVramCap('all');
  };

  const breadcrumbTitle =
    activeTab === 'directory'
      ? 'Curated Directory'
      : activeTab === 'explorer'
      ? 'Live HF Explorer'
      : 'Batch Download Queue';

  const inspectorOpen =
    (activeTab === 'directory' && inspectedModel !== null) ||
    (activeTab === 'explorer' && inspectedLiveRepo !== null);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation (260px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-white border-r border-slate-200 flex flex-col transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            OpenWeights
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
          {/* Primary Views */}
          <nav aria-label="Workspace navigation" className="space-y-1">
            <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Sources
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('directory');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'directory'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Database className="w-4 h-4 shrink-0" />
                <span>Curated Directory</span>
              </span>
              <span className="text-xs tabular-nums text-slate-400">
                {CURATED_MODELS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('explorer');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'explorer'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 shrink-0" />
                <span>Live HF Explorer</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('queue');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'queue'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FolderCode className="w-4 h-4 shrink-0" />
                <span>Download Queue</span>
              </span>
              <span
                className={`text-xs tabular-nums ${
                  queue.length > 0 ? 'font-semibold text-blue-700' : 'text-slate-400'
                }`}
              >
                {queue.length}
              </span>
            </button>
          </nav>

          {/* Hardware Memory Filter */}
          <div className="space-y-1.5">
            <div className="px-2.5 pb-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5" />
              <span>Hardware Memory</span>
            </div>
            {VRAM_OPTIONS.map((opt) => {
              const isSelected = vramCap === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    setVramCap(opt.value);
                    if (activeTab !== 'directory') setActiveTab('directory');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap truncate ${
                    isSelected
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Quantization Reference */}
          <div className="border-t border-slate-200 pt-4 px-2.5 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Format Reference
            </div>
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-slate-700">Q4_K_M</dt>
                <dd className="text-slate-500">4-bit · Balanced</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-slate-700">Q5_K_M</dt>
                <dd className="text-slate-500">5-bit · Higher fidelity</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-mono text-slate-700">Q8_0</dt>
                <dd className="text-slate-500">8-bit · Near-lossless</dd>
              </div>
            </dl>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Top Bar (Contextual Breadcrumb + 1 Primary Action) */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md lg:hidden"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-400 hidden sm:inline">OpenWeights</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 truncate">{breadcrumbTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('queue')}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <FolderCode className="w-3.5 h-3.5" />
              <span>Export Script ({queue.length})</span>
            </button>
          </div>
        </header>

        {/* Workspace Split Area */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 space-y-5">
            {activeTab === 'directory' && (
              <>
                {/* Intro & Filter Controls */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
                        Verified Open-Weight LLM Downloads
                      </h2>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Direct Hugging Face GGUF weight links, hardware memory targets, and ready-to-run CLI commands.
                      </p>
                    </div>

                    {/* Global Quantization Switch */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-slate-500 whitespace-nowrap">Quantization:</span>
                      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                        {(['Q4_K_M', 'Q5_K_M', 'Q8_0'] as QuantLevel[]).map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setSelectedQuant(q)}
                            className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                              selectedQuant === q
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Search + Category Filter Bar */}
                  <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter by model name, provider, or license..."
                        className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                      {CATEGORIES.map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setSelectedCategory(category)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            selectedCategory === category
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* High-Density Model Table */}
                {filteredModels.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
                    <SlidersHorizontal className="w-8 h-8 text-slate-300 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900">
                        No models match your current hardware or search filters
                      </p>
                      <p className="text-xs text-slate-500">
                        Try raising your hardware VRAM cap or searching directly on Hugging Face in Live HF Explorer.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-md text-slate-700"
                      >
                        Reset Filters
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('explorer')}
                        className="px-3.5 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                      >
                        Search Live Hugging Face
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            <th className="py-2.5 px-4">Model</th>
                            <th className="py-2.5 px-3">Category</th>
                            <th className="py-2.5 px-3 text-right">Params</th>
                            <th className="py-2.5 px-3 text-right">Context</th>
                            <th className="py-2.5 px-3 text-right">File ({selectedQuant})</th>
                            <th className="py-2.5 px-3 text-right">Min VRAM</th>
                            <th className="py-2.5 px-4 text-right">Direct Link</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                          {filteredModels.map((model) => {
                            const spec = model.quants[selectedQuant];
                            const directUrl = getHuggingFaceDownloadUrl(model.ggufRepo, spec.filename);
                            const isSelected = inspectedModel?.id === model.id;
                            const queueId = `${model.ggufRepo}::${spec.filename}`;
                            const isQueued = queuedIds.has(queueId);

                            return (
                              <tr
                                key={model.id}
                                onClick={() => setInspectedModel(model)}
                                className={`cursor-pointer transition-colors ${
                                  isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                                }`}
                              >
                                <td className="py-3 px-4 min-w-[220px]">
                                  <div className="font-semibold text-slate-900 text-sm leading-snug">
                                    {model.name}
                                  </div>
                                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                                    <span>{model.provider}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{model.license}</span>
                                    <span aria-hidden="true">·</span>
                                    <a
                                      href={getHuggingFaceRepoUrl(model.ggufRepo)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-0.5 text-blue-600 hover:underline"
                                    >
                                      <span>Repo</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  </div>
                                </td>

                                <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                                  {model.category}
                                </td>

                                <td className="py-3 px-3 text-xs font-mono text-slate-700 text-right tabular-nums whitespace-nowrap">
                                  {model.parameters}
                                </td>

                                <td className="py-3 px-3 text-xs font-mono text-slate-600 text-right tabular-nums whitespace-nowrap">
                                  {model.contextLength}
                                </td>

                                <td className="py-3 px-3 text-xs font-mono font-medium text-slate-900 text-right tabular-nums whitespace-nowrap">
                                  {spec.sizeGb.toFixed(2)} GB
                                </td>

                                <td className="py-3 px-3 text-xs font-mono text-slate-600 text-right tabular-nums whitespace-nowrap">
                                  {spec.vramMinGb} GB
                                </td>

                                <td
                                  className="py-3 px-4 text-right whitespace-nowrap"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyDirectUrl(model.id, directUrl)}
                                      title="Copy direct download link"
                                      aria-label={`Copy download URL for ${model.name}`}
                                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                                    >
                                      {copiedId === model.id ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAddToQueue({
                                          id: queueId,
                                          modelName: `${model.name} (${selectedQuant})`,
                                          repoId: model.ggufRepo,
                                          filename: spec.filename,
                                          sizeLabel: `${spec.sizeGb.toFixed(2)} GB`,
                                          url: directUrl,
                                        })
                                      }
                                      disabled={isQueued}
                                      title="Add to batch script"
                                      aria-label={`Add ${model.name} to download queue`}
                                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors disabled:text-emerald-600"
                                    >
                                      {isQueued ? (
                                        <Check className="w-3.5 h-3.5" />
                                      ) : (
                                        <ListPlus className="w-3.5 h-3.5" />
                                      )}
                                    </button>

                                    <a
                                      href={directUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                      <span>Download</span>
                                    </a>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === 'explorer' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
                    Live Hugging Face Hub Explorer
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Search any public open-weight LLM on Hugging Face and resolve exact file sizes and direct download links.
                  </p>
                </div>

                <LiveHfExplorer
                  selectedRepoId={inspectedLiveRepo}
                  onSelectRepo={(repoId) => setInspectedLiveRepo(repoId)}
                />
              </div>
            )}

            {activeTab === 'queue' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
                    Batch Download Script &amp; Queue
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Generate resumable curl or multi-stream aria2c scripts for all queued LLM weights.
                  </p>
                </div>

                <BatchScriptView
                  queue={queue}
                  onRemoveItem={handleRemoveFromQueue}
                  onClearQueue={() => setQueue([])}
                  onGoToDirectory={() => setActiveTab('directory')}
                />
              </div>
            )}
          </main>

          {/* Right Inspector Panel */}
          {inspectorOpen && (
            <ModelInspector
              model={activeTab === 'directory' ? inspectedModel : null}
              liveRepoId={activeTab === 'explorer' ? inspectedLiveRepo : null}
              selectedQuant={selectedQuant}
              onSelectQuant={setSelectedQuant}
              onClose={() => {
                if (activeTab === 'directory') setInspectedModel(null);
                if (activeTab === 'explorer') setInspectedLiveRepo(null);
              }}
              onAddToQueue={handleAddToQueue}
              queuedIds={queuedIds}
            />
          )}
        </div>
      </div>
    </div>
  );
}
