export interface HfModelSummary {
  id: string;
  downloads: number;
  likes: number;
  pipeline_tag?: string;
  tags?: string[];
  lastModified?: string;
}

export interface HfRepoFile {
  type: 'file' | 'directory';
  path: string;
  size: number;
  oid?: string;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx++;
  }
  return `${value.toFixed(unitIdx >= 3 ? 2 : 1)} ${units[unitIdx]}`;
}

export function buildResolveUrl(repoId: string, filePath: string): string {
  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://huggingface.co/${repoId}/resolve/main/${encodedPath}?download=true`;
}

export async function searchHuggingFaceModels(
  query: string,
  ggufOnly: boolean,
  signal?: AbortSignal
): Promise<HfModelSummary[]> {
  const params = new URLSearchParams({
    search: query.trim() || 'GGUF',
    sort: 'downloads',
    direction: '-1',
    limit: '24',
  });
  if (ggufOnly) {
    params.set('filter', 'gguf');
  }

  const response = await fetch(`https://huggingface.co/api/models?${params.toString()}`, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Hugging Face API returned ${response.status}`);
  }

  const data = (await response.json()) as HfModelSummary[];
  return Array.isArray(data) ? data : [];
}

export async function fetchRepoTree(
  repoId: string,
  subPath = '',
  signal?: AbortSignal
): Promise<HfRepoFile[]> {
  const normalizedRepo = repoId.trim().replace(/^https?:\/\/huggingface\.co\//, '').replace(/\/+$/, '');
  const endpoint = subPath
    ? `https://huggingface.co/api/models/${normalizedRepo}/tree/main/${subPath}`
    : `https://huggingface.co/api/models/${normalizedRepo}/tree/main`;

  const response = await fetch(endpoint, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Repository "${normalizedRepo}" not found or is private.`);
    }
    throw new Error(`Failed to load files (HTTP ${response.status})`);
  }

  const items = (await response.json()) as HfRepoFile[];
  if (!Array.isArray(items)) return [];

  return items.sort((a, b) => {
    const aWeight = a.path.endsWith('.gguf') || a.path.endsWith('.safetensors') ? 0 : 1;
    const bWeight = b.path.endsWith('.gguf') || b.path.endsWith('.safetensors') ? 0 : 1;
    if (aWeight !== bWeight) return aWeight - bWeight;
    return (b.size || 0) - (a.size || 0);
  });
}
