import { useState } from 'react';
import { Check, Copy, Download, FileCode2, Trash2 } from 'lucide-react';
import { QueuedDownload } from '../types/downloads';

interface BatchScriptViewProps {
  queue: QueuedDownload[];
  onRemoveItem: (id: string) => void;
  onClearQueue: () => void;
  onGoToDirectory: () => void;
}

export function BatchScriptView({
  queue,
  onRemoveItem,
  onClearQueue,
  onGoToDirectory,
}: BatchScriptViewProps) {
  const [toolMode, setToolMode] = useState<'curl' | 'aria2c' | 'urls'>('curl');
  const [copied, setCopied] = useState(false);

  const buildScript = (): string => {
    if (toolMode === 'urls') {
      return queue.map((item) => item.url).join('\n');
    }
    if (toolMode === 'aria2c') {
      const lines = [
        '#!/usr/bin/env bash',
        'set -euo pipefail',
        'mkdir -p ./llm-weights',
        'cd ./llm-weights',
        '',
        ...queue.map((item) => {
          const outName = item.filename.split('/').pop() || 'model.gguf';
          return `aria2c -x 8 -s 8 -c -o "${outName}" "${item.url}"`;
        }),
      ];
      return lines.join('\n');
    }

    const lines = [
      '#!/usr/bin/env bash',
      'set -euo pipefail',
      'mkdir -p ./llm-weights',
      'cd ./llm-weights',
      '',
      ...queue.map((item) => {
        const outName = item.filename.split('/').pop() || 'model.gguf';
        return `echo "Downloading ${item.modelName} (${item.sizeLabel})..."\ncurl -L -C - -o "${outName}" "${item.url}"`;
      }),
    ];
    return lines.join('\n\n');
  };

  const scriptText = buildScript();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(scriptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadFile = () => {
    const filename = toolMode === 'urls' ? 'llm-download-urls.txt' : 'download-llms.sh';
    const blob = new Blob([scriptText + '\n'], { type: 'text/plain;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  };

  if (queue.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center max-w-2xl mx-auto space-y-4">
        <FileCode2 className="w-10 h-10 text-slate-300 mx-auto" />
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold text-slate-900">
            Your download queue is empty
          </h3>
          <p className="text-sm text-slate-500">
            Queue one or more LLM weight files from the Curated Directory or Live HF Explorer to generate a resumable batch download script or URL list.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToDirectory}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          Browse Curated Models
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Queued Items Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Queued Weight Files ({queue.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct Hugging Face resolve URLs ready for browser download or batch CLI transfer.
            </p>
          </div>
          <button
            type="button"
            onClick={onClearQueue}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Clear Queue
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-5">Model</th>
                <th className="py-2.5 px-4">File</th>
                <th className="py-2.5 px-4 text-right">Size</th>
                <th className="py-2.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {queue.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-5">
                    <div className="font-medium text-slate-900 text-xs">{item.modelName}</div>
                    <div className="font-mono text-[11px] text-slate-500">{item.repoId}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 max-w-[320px] truncate">
                    {item.filename}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 text-right tabular-nums whitespace-nowrap">
                    {item.sizeLabel}
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.filename}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Script Generator */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'curl', label: 'Resumable curl (.sh)' },
                { id: 'aria2c', label: 'Multi-stream aria2c (.sh)' },
                { id: 'urls', label: 'Raw URL List (.txt)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setToolMode(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  toolMode === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Script</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{toolMode === 'urls' ? 'Download urls.txt' : 'Download .sh Script'}</span>
            </button>
          </div>
        </div>

        <pre className="p-5 bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
          {scriptText}
        </pre>
      </div>
    </div>
  );
}
