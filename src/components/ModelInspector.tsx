import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  ListPlus,
  RefreshCw,
  Terminal,
  X,
} from 'lucide-react';
import {
  LlmModelEntry,
  QuantLevel,
  getHuggingFaceDownloadUrl,
  getHuggingFaceRepoUrl,
} from '../data/models';
import {
  HfRepoFile,
  buildResolveUrl,
  fetchRepoTree,
  formatBytes,
} from '../services/huggingface';
import { QueuedDownload } from '../types/downloads';

interface ModelInspectorProps {
  model: LlmModelEntry | null;
  liveRepoId: string | null;
  selectedQuant: QuantLevel;
  onSelectQuant: (q: QuantLevel) => void;
  onClose: () => void;
  onAddToQueue: (item: QueuedDownload) => void;
  queuedIds: Set<string>;
}

type CommandMode = 'curl' | 'hf' | 'ollama' | 'llama';

export function ModelInspector({
  model,
  liveRepoId,
  selectedQuant,
  onSelectQuant,
  onClose,
  onAddToQueue,
  queuedIds,
}: ModelInspectorProps) {
  const activeRepo = model ? model.ggufRepo : liveRepoId;
  const [liveFiles, setLiveFiles] = useState<HfRepoFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [commandMode, setCommandMode] = useState<CommandMode>('curl');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAllFiles, setShowAllFiles] = useState(false);

  useEffect(() => {
    if (!activeRepo) return;
    const controller = new AbortController();
    setFilesLoading(true);
    setFilesError(null);
    setLiveFiles([]);
    setShowAllFiles(false);

    fetchRepoTree(activeRepo, '', controller.signal)
      .then((items) => {
        setLiveFiles(items);
        setFilesLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setFilesError(err instanceof Error ? err.message : 'Could not fetch live file list');
        setFilesLoading(false);
      });

    return () => controller.abort();
  }, [activeRepo]);

  if (!activeRepo) return null;

  const activeQuantSpec = model ? model.quants[selectedQuant] : null;
  const primaryFilename = activeQuantSpec
    ? activeQuantSpec.filename
    : liveFiles.find((f) => f.path.endsWith('.gguf'))?.path ||
      liveFiles.find((f) => f.path.endsWith('.safetensors'))?.path ||
      'model.gguf';

  const primaryUrl = model
    ? getHuggingFaceDownloadUrl(model.ggufRepo, primaryFilename)
    : buildResolveUrl(activeRepo, primaryFilename);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const getCommandSnippet = (): string => {
    const baseFile = primaryFilename.split('/').pop() || primaryFilename;
    switch (commandMode) {
      case 'curl':
        return `curl -L -C - -o "${baseFile}" "${primaryUrl}"`;
      case 'hf':
        return `huggingface-cli download ${activeRepo} "${primaryFilename}" --local-dir ./models`;
      case 'ollama':
        return model
          ? `ollama pull ${model.ollamaTag}\nollama run ${model.ollamaTag}`
          : `ollama run hf.co/${activeRepo}`;
      case 'llama':
        return `llama-cli -hf ${activeRepo} -p "Explain attention mechanisms briefly."`;
    }
  };

  const weightFiles = liveFiles.filter(
    (f) => f.type === 'file' && (f.path.endsWith('.gguf') || f.path.endsWith('.safetensors') || f.path.endsWith('.bin'))
  );
  const visibleLiveFiles = showAllFiles ? liveFiles : (weightFiles.length > 0 ? weightFiles : liveFiles.slice(0, 12));

  const primaryQueueId = `${activeRepo}::${primaryFilename}`;
  const isPrimaryQueued = queuedIds.has(primaryQueueId);

  return (
    <aside
      aria-label="Model download details"
      className="w-full lg:w-[440px] xl:w-[480px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col h-full overflow-y-auto"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
            <span>{model ? model.provider : 'Hugging Face Repository'}</span>
            {model && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{model.parameters}</span>
                <span aria-hidden="true">·</span>
                <span>{model.license}</span>
              </>
            )}
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mt-1 truncate">
            {model ? model.name : activeRepo}
          </h2>
          <p className="text-xs font-mono text-slate-500 mt-0.5 truncate">{activeRepo}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close model inspector"
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 space-y-6 flex-1">
        {model && (
          <p className="text-sm text-slate-600 leading-relaxed">{model.summary}</p>
        )}

        {/* Quantization Selector for Curated Models */}
        {model && activeQuantSpec && (
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Quantization Weight
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                Min VRAM: {activeQuantSpec.vramMinGb} GB
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(['Q4_K_M', 'Q5_K_M', 'Q8_0'] as QuantLevel[]).map((q) => {
                const spec = model.quants[q];
                const isActive = selectedQuant === q;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSelectQuant(q)}
                    className={`px-3 py-2 rounded-md text-left transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <div className="text-xs font-semibold font-mono">{q}</div>
                    <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                      {spec.sizeGb.toFixed(1)} GB
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 mt-2">{activeQuantSpec.notes}</p>
          </section>
        )}

        {/* Primary Direct Download Box */}
        <section className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">Direct GGUF Download URL</span>
            {activeQuantSpec && (
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {activeQuantSpec.sizeGb.toFixed(2)} GB
              </span>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-md px-3 py-2 text-xs font-mono text-slate-700 break-all select-all">
            {primaryUrl}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={primaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Weights</span>
            </a>

            <button
              type="button"
              onClick={() => handleCopy('primary-url', primaryUrl)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copiedKey === 'primary-url' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onAddToQueue({
                  id: primaryQueueId,
                  modelName: model ? `${model.name} (${selectedQuant})` : activeRepo,
                  repoId: activeRepo,
                  filename: primaryFilename,
                  sizeLabel: activeQuantSpec ? `${activeQuantSpec.sizeGb.toFixed(2)} GB` : 'Auto',
                  url: primaryUrl,
                })
              }
              disabled={isPrimaryQueued}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                isPrimaryQueued
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {isPrimaryQueued ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Queued</span>
                </>
              ) : (
                <>
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Queue</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* CLI Command Generator */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              <span>CLI Download &amp; Run</span>
            </h3>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md">
              {(
                [
                  { id: 'curl', label: 'curl' },
                  { id: 'hf', label: 'hf-cli' },
                  { id: 'ollama', label: 'ollama' },
                  { id: 'llama', label: 'llama.cpp' },
                ] as { id: CommandMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCommandMode(tab.id)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    commandMode === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative bg-slate-900 text-slate-100 rounded-lg p-3.5 font-mono text-xs overflow-x-auto">
            <pre className="pr-14 whitespace-pre-wrap break-all leading-relaxed">
              {getCommandSnippet()}
            </pre>
            <button
              type="button"
              onClick={() => handleCopy('cli', getCommandSnippet())}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] transition-colors whitespace-nowrap shrink-0"
            >
              {copiedKey === 'cli' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Repository Links */}
        <section className="flex items-center justify-between gap-3 py-2 border-y border-slate-200 text-xs">
          <a
            href={getHuggingFaceRepoUrl(activeRepo)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-700 hover:underline whitespace-nowrap shrink-0"
          >
            <span>GGUF Repo on Hugging Face</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          {model && (
            <a
              href={getHuggingFaceRepoUrl(model.baseRepo)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Base Safetensors Repo</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </section>

        {/* Live Hugging Face File Tree */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Live Hugging Face Files
            </h3>
            {liveFiles.length > weightFiles.length && weightFiles.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllFiles((prev) => !prev)}
                className="text-xs text-blue-600 hover:underline whitespace-nowrap shrink-0"
              >
                {showAllFiles ? 'Show weight files only' : `Show all (${liveFiles.length})`}
              </button>
            )}
          </div>

          {filesLoading && (
            <div className="space-y-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-11 bg-slate-100 rounded-md animate-pulse"
                />
              ))}
            </div>
          )}

          {filesError && (
            <div className="border border-amber-200 bg-amber-50 text-amber-800 rounded-md p-3 text-xs flex items-center justify-between gap-2">
              <span>{filesError}</span>
              <button
                type="button"
                onClick={() => {
                  setFilesLoading(true);
                  setFilesError(null);
                  fetchRepoTree(activeRepo)
                    .then((items) => {
                      setLiveFiles(items);
                      setFilesLoading(false);
                    })
                    .catch((e: unknown) => {
                      setFilesError(e instanceof Error ? e.message : 'Retry failed');
                      setFilesLoading(false);
                    });
                }}
                className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-amber-300 rounded text-amber-900 font-medium whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {!filesLoading && !filesError && visibleLiveFiles.length > 0 && (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
              {visibleLiveFiles.map((file) => {
                const fileUrl = buildResolveUrl(activeRepo, file.path);
                const isDir = file.type === 'directory';
                const qId = `${activeRepo}::${file.path}`;
                const isQueued = queuedIds.has(qId);
                return (
                  <div
                    key={file.path}
                    className="px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-mono text-slate-800 truncate flex items-center gap-1.5">
                        {isDir && <FolderOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                        <span className="truncate">{file.path}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                        {isDir ? 'Directory (shard folder)' : formatBytes(file.size)}
                      </div>
                    </div>

                    {isDir ? (
                      <a
                        href={`https://huggingface.co/${activeRepo}/tree/main/${file.path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded whitespace-nowrap shrink-0"
                      >
                        Browse
                      </a>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(qId, fileUrl)}
                          title="Copy direct download URL"
                          aria-label={`Copy URL for ${file.path}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                        >
                          {copiedKey === qId ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToQueue({
                              id: qId,
                              modelName: model ? model.name : activeRepo,
                              repoId: activeRepo,
                              filename: file.path,
                              sizeLabel: formatBytes(file.size),
                              url: fileUrl,
                            })
                          }
                          disabled={isQueued}
                          title="Add to batch script"
                          aria-label={`Add ${file.path} to batch queue`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors disabled:text-emerald-600"
                        >
                          {isQueued ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <ListPlus className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3 h-3" />
                          <span>Get</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
