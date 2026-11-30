import { FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, FolderSearch, RefreshCw, Search } from 'lucide-react';
import { HfModelSummary, searchHuggingFaceModels } from '../services/huggingface';

interface LiveHfExplorerProps {
  selectedRepoId: string | null;
  onSelectRepo: (repoId: string) => void;
}

const QUICK_QUERIES = [
  'Llama-3.3 GGUF',
  'DeepSeek-R1 GGUF',
  'Qwen2.5 GGUF',
  'Qwen3 GGUF',
  'Gemma-2 GGUF',
  'Mistral GGUF',
];

export function LiveHfExplorer({ selectedRepoId, onSelectRepo }: LiveHfExplorerProps) {
  const [query, setQuery] = useState('Llama-3.3 GGUF');
  const [submittedQuery, setSubmittedQuery] = useState('Llama-3.3 GGUF');
  const [ggufOnly, setGgufOnly] = useState(true);
  const [results, setResults] = useState<HfModelSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [directRepoInput, setDirectRepoInput] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    searchHuggingFaceModels(submittedQuery, ggufOnly, controller.signal)
      .then((items) => {
        setResults(items);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to reach Hugging Face Hub API');
        setLoading(false);
      });

    return () => controller.abort();
  }, [submittedQuery, ggufOnly]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query.trim() || 'GGUF');
  };

  const handleDirectRepo = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = directRepoInput
      .trim()
      .replace(/^https?:\/\/huggingface\.co\//, '')
      .replace(/\/+$/, '');
    if (cleaned && cleaned.includes('/')) {
      onSelectRepo(cleaned);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Direct Repo Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Hugging Face models (e.g. DeepSeek-R1, Qwen2.5-Coder, Llama-3.2)..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-colors"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Search Hub
            </button>
          </form>

          <form onSubmit={handleDirectRepo} className="flex items-center gap-2 lg:w-[340px]">
            <input
              type="text"
              value={directRepoInput}
              onChange={(e) => setDirectRepoInput(e.target.value)}
              placeholder="Or open repo: owner/model-name"
              className="flex-1 px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={!directRepoInput.includes('/')}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Resolve
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 mr-1">Popular searches:</span>
            {QUICK_QUERIES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setQuery(preset);
                  setSubmittedQuery(preset);
                }}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  submittedQuery === preset
                    ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md shrink-0">
            <button
              type="button"
              onClick={() => setGgufOnly(true)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                ggufOnly ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              GGUF Ready
            </button>
            <button
              type="button"
              onClick={() => setGgufOnly(false)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                !ggufOnly ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Formats
            </button>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Live Hugging Face Repositories
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">
            {loading ? 'Querying Hub...' : `${results.length} repositories`}
          </span>
        </div>

        {loading && (
          <div className="divide-y divide-slate-200">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="h-4 bg-slate-100 rounded w-64 animate-pulse" />
                <div className="h-4 bg-slate-100 rounded w-24 animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={() => setSubmittedQuery((q) => q)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-md text-slate-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Search</span>
            </button>
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="p-10 text-center space-y-2">
            <FolderSearch className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-medium text-slate-700">
              No repositories matched &ldquo;{submittedQuery}&rdquo;
            </p>
            <p className="text-xs text-slate-500">
              Try switching to All Formats or searching a broader model family name.
            </p>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-2.5 px-5">Repository ID</th>
                  <th className="py-2.5 px-4">Task</th>
                  <th className="py-2.5 px-4 text-right">Downloads</th>
                  <th className="py-2.5 px-4 text-right">Likes</th>
                  <th className="py-2.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {results.map((repo) => {
                  const isSelected = selectedRepoId === repo.id;
                  return (
                    <tr
                      key={repo.id}
                      onClick={() => onSelectRepo(repo.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-5 font-mono text-xs font-medium text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="truncate max-w-[360px]">{repo.id}</span>
                          <a
                            href={`https://huggingface.co/${repo.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open ${repo.id} on Hugging Face`}
                            className="text-slate-400 hover:text-blue-600 shrink-0"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {repo.pipeline_tag || 'text-generation'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 text-right tabular-nums whitespace-nowrap">
                        {repo.downloads.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 text-right tabular-nums whitespace-nowrap">
                        {repo.likes.toLocaleString()}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectRepo(repo.id);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isSelected ? 'Inspecting' : 'Get Files'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
