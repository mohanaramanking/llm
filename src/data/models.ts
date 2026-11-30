export type ModelCategory = 'General' | 'Reasoning' | 'Coding' | 'Compact';

export type QuantLevel = 'Q4_K_M' | 'Q5_K_M' | 'Q8_0';

export interface QuantFileSpec {
  quant: QuantLevel;
  filename: string;
  sizeGb: number;
  vramMinGb: number;
  notes: string;
}

export interface LlmModelEntry {
  id: string;
  name: string;
  provider: string;
  family: string;
  category: ModelCategory;
  parameters: string;
  parameterBillions: number;
  contextLength: string;
  license: string;
  released: string;
  summary: string;
  baseRepo: string;
  ggufRepo: string;
  ollamaTag: string;
  quants: Record<QuantLevel, QuantFileSpec>;
}

export const CURATED_MODELS: LlmModelEntry[] = [
  {
    id: 'llama-3.3-70b-instruct',
    name: 'Llama 3.3 70B Instruct',
    provider: 'Meta',
    family: 'Llama 3.3',
    category: 'General',
    parameters: '70.6B',
    parameterBillions: 70.6,
    contextLength: '128K',
    license: 'Llama 3.3 Community',
    released: 'Dec 2024',
    summary: 'Flagship open-weight 70B multilingual instruction model matching 405B-class reasoning at lower memory cost.',
    baseRepo: 'meta-llama/Llama-3.3-70B-Instruct',
    ggufRepo: 'bartowski/Llama-3.3-70B-Instruct-GGUF',
    ollamaTag: 'llama3.3:70b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'Llama-3.3-70B-Instruct-Q4_K_M.gguf',
        sizeGb: 42.5,
        vramMinGb: 48,
        notes: 'Recommended balance of speed and quality for dual 24GB GPUs or Apple Silicon 64GB+.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'Llama-3.3-70B-Instruct-Q5_K_M.gguf',
        sizeGb: 49.9,
        vramMinGb: 56,
        notes: 'Higher precision 5-bit quantization with minimal perplexity loss.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'Llama-3.3-70B-Instruct-Q8_0/Llama-3.3-70B-Instruct-Q8_0-00001-of-00002.gguf',
        sizeGb: 75.0,
        vramMinGb: 80,
        notes: 'Near-lossless 8-bit weights (split across 2 shards on Hugging Face).',
      },
    },
  },
  {
    id: 'llama-3.1-8b-instruct',
    name: 'Llama 3.1 8B Instruct',
    provider: 'Meta',
    family: 'Llama 3.1',
    category: 'General',
    parameters: '8.0B',
    parameterBillions: 8.0,
    contextLength: '128K',
    license: 'Llama 3.1 Community',
    released: 'Jul 2024',
    summary: 'Reliable 8B workhorse for local chat, RAG pipelines, and structured tool calling on single consumer GPUs.',
    baseRepo: 'meta-llama/Llama-3.1-8B-Instruct',
    ggufRepo: 'bartowski/Meta-Llama-3.1-8B-Instruct-GGUF',
    ollamaTag: 'llama3.1:8b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf',
        sizeGb: 4.92,
        vramMinGb: 6,
        notes: 'Fits comfortably inside 8 GB VRAM GPUs with room for context cache.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'Meta-Llama-3.1-8B-Instruct-Q5_K_M.gguf',
        sizeGb: 5.73,
        vramMinGb: 8,
        notes: 'Sweet spot for 8 GB–12 GB GPUs.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'Meta-Llama-3.1-8B-Instruct-Q8_0.gguf',
        sizeGb: 8.54,
        vramMinGb: 10,
        notes: 'Full 8-bit precision for 12 GB+ GPUs or 16 GB unified memory.',
      },
    },
  },
  {
    id: 'llama-3.2-3b-instruct',
    name: 'Llama 3.2 3B Instruct',
    provider: 'Meta',
    family: 'Llama 3.2',
    category: 'Compact',
    parameters: '3.2B',
    parameterBillions: 3.2,
    contextLength: '128K',
    license: 'Llama 3.2 Community',
    released: 'Sep 2024',
    summary: 'Lightweight edge and laptop model optimized for fast summarization, drafting, and on-device inference.',
    baseRepo: 'meta-llama/Llama-3.2-3B-Instruct',
    ggufRepo: 'bartowski/Llama-3.2-3B-Instruct-GGUF',
    ollamaTag: 'llama3.2:3b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'Llama-3.2-3B-Instruct-Q4_K_M.gguf',
        sizeGb: 2.02,
        vramMinGb: 4,
        notes: 'Runs smoothly on 4 GB VRAM GPUs, phones, and standard laptops.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'Llama-3.2-3B-Instruct-Q5_K_M.gguf',
        sizeGb: 2.32,
        vramMinGb: 4,
        notes: 'Slightly sharper instruction adherence in 4 GB memory envelopes.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'Llama-3.2-3B-Instruct-Q8_0.gguf',
        sizeGb: 3.42,
        vramMinGb: 6,
        notes: 'Recommended when 6 GB+ RAM/VRAM is available for small models.',
      },
    },
  },
  {
    id: 'deepseek-r1-distill-qwen-32b',
    name: 'DeepSeek-R1 Distill Qwen 32B',
    provider: 'DeepSeek',
    family: 'DeepSeek-R1',
    category: 'Reasoning',
    parameters: '32.8B',
    parameterBillions: 32.8,
    contextLength: '128K',
    license: 'MIT',
    released: 'Jan 2025',
    summary: 'Open MIT-licensed chain-of-thought reasoning model distilled from DeepSeek-R1 onto Qwen 2.5 32B.',
    baseRepo: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-32B',
    ggufRepo: 'bartowski/DeepSeek-R1-Distill-Qwen-32B-GGUF',
    ollamaTag: 'deepseek-r1:32b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'DeepSeek-R1-Distill-Qwen-32B-Q4_K_M.gguf',
        sizeGb: 19.9,
        vramMinGb: 24,
        notes: 'Fits on a single 24 GB RTX 3090 / 4090 or 32 GB Apple Silicon Mac.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'DeepSeek-R1-Distill-Qwen-32B-Q5_K_M.gguf',
        sizeGb: 23.3,
        vramMinGb: 28,
        notes: 'High-accuracy reasoning quant for 32 GB+ unified memory.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'DeepSeek-R1-Distill-Qwen-32B-Q8_0.gguf',
        sizeGb: 34.8,
        vramMinGb: 40,
        notes: 'Near-native math and code reasoning precision.',
      },
    },
  },
  {
    id: 'deepseek-r1-distill-llama-8b',
    name: 'DeepSeek-R1 Distill Llama 8B',
    provider: 'DeepSeek',
    family: 'DeepSeek-R1',
    category: 'Reasoning',
    parameters: '8.0B',
    parameterBillions: 8.0,
    contextLength: '128K',
    license: 'MIT',
    released: 'Jan 2025',
    summary: 'Compact MIT-licensed step-by-step reasoning model built for local math, logic, and coding tasks.',
    baseRepo: 'deepseek-ai/DeepSeek-R1-Distill-Llama-8B',
    ggufRepo: 'bartowski/DeepSeek-R1-Distill-Llama-8B-GGUF',
    ollamaTag: 'deepseek-r1:8b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'DeepSeek-R1-Distill-Llama-8B-Q4_K_M.gguf',
        sizeGb: 4.92,
        vramMinGb: 6,
        notes: 'Ideal local reasoning model for 8 GB laptops and desktops.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'DeepSeek-R1-Distill-Llama-8B-Q5_K_M.gguf',
        sizeGb: 5.73,
        vramMinGb: 8,
        notes: 'Preserves long chain-of-thought coherence.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'DeepSeek-R1-Distill-Llama-8B-Q8_0.gguf',
        sizeGb: 8.54,
        vramMinGb: 10,
        notes: 'Full 8-bit weights for 12 GB+ GPUs.',
      },
    },
  },
  {
    id: 'qwen-2.5-7b-instruct',
    name: 'Qwen 2.5 7B Instruct',
    provider: 'Alibaba Qwen',
    family: 'Qwen 2.5',
    category: 'General',
    parameters: '7.6B',
    parameterBillions: 7.6,
    contextLength: '128K',
    license: 'Apache 2.0',
    released: 'Sep 2024',
    summary: 'Apache 2.0 multilingual model excelling at JSON formatting, structured extraction, and general chat.',
    baseRepo: 'Qwen/Qwen2.5-7B-Instruct',
    ggufRepo: 'Qwen/Qwen2.5-7B-Instruct-GGUF',
    ollamaTag: 'qwen2.5:7b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'qwen2.5-7b-instruct-q4_k_m.gguf',
        sizeGb: 4.68,
        vramMinGb: 6,
        notes: 'Official Qwen single-file Q4_K_M GGUF release.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'qwen2.5-7b-instruct-q5_k_m-00001-of-00002.gguf',
        sizeGb: 5.44,
        vramMinGb: 8,
        notes: 'Official 5-bit GGUF shard 1 of 2 (inspect repo for shard 2).',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'qwen2.5-7b-instruct-q8_0-00001-of-00003.gguf',
        sizeGb: 8.1,
        vramMinGb: 10,
        notes: 'Official 8-bit GGUF shard 1 of 3 (inspect repo for all shards).',
      },
    },
  },
  {
    id: 'qwen-2.5-coder-14b-instruct',
    name: 'Qwen 2.5 Coder 14B Instruct',
    provider: 'Alibaba Qwen',
    family: 'Qwen 2.5 Coder',
    category: 'Coding',
    parameters: '14.7B',
    parameterBillions: 14.7,
    contextLength: '128K',
    license: 'Apache 2.0',
    released: 'Nov 2024',
    summary: 'Dedicated code generation, refactoring, and repository debugging specialist with 92-language coverage.',
    baseRepo: 'Qwen/Qwen2.5-Coder-14B-Instruct',
    ggufRepo: 'Qwen/Qwen2.5-Coder-14B-Instruct-GGUF',
    ollamaTag: 'qwen2.5-coder:14b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'qwen2.5-coder-14b-instruct-q4_k_m.gguf',
        sizeGb: 8.99,
        vramMinGb: 12,
        notes: 'Fits on 12 GB RTX 3060/4070 GPUs or 16 GB Apple Silicon.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'qwen2.5-coder-14b-instruct-q5_k_m.gguf',
        sizeGb: 10.5,
        vramMinGb: 16,
        notes: 'Recommended for IDE autocomplete and multi-file edits on 16 GB GPUs.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'qwen2.5-coder-14b-instruct-q8_0.gguf',
        sizeGb: 15.7,
        vramMinGb: 20,
        notes: 'Near-lossless syntax precision for 24 GB GPUs.',
      },
    },
  },
  {
    id: 'qwen-2.5-coder-7b-instruct',
    name: 'Qwen 2.5 Coder 7B Instruct',
    provider: 'Alibaba Qwen',
    family: 'Qwen 2.5 Coder',
    category: 'Coding',
    parameters: '7.6B',
    parameterBillions: 7.6,
    contextLength: '128K',
    license: 'Apache 2.0',
    released: 'Nov 2024',
    summary: 'Fast local coding assistant for inline FIM completion, unit test synthesis, and SQL generation.',
    baseRepo: 'Qwen/Qwen2.5-Coder-7B-Instruct',
    ggufRepo: 'Qwen/Qwen2.5-Coder-7B-Instruct-GGUF',
    ollamaTag: 'qwen2.5-coder:7b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'qwen2.5-coder-7b-instruct-q4_k_m.gguf',
        sizeGb: 4.68,
        vramMinGb: 6,
        notes: 'Low-latency coding model for 8 GB VRAM laptops.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'qwen2.5-coder-7b-instruct-q5_k_m.gguf',
        sizeGb: 5.44,
        vramMinGb: 8,
        notes: 'Balanced 5-bit coding quantization.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'qwen2.5-coder-7b-instruct-q8_0.gguf',
        sizeGb: 8.1,
        vramMinGb: 10,
        notes: 'Full 8-bit weights for 12 GB+ GPUs.',
      },
    },
  },
  {
    id: 'gemma-2-9b-it',
    name: 'Gemma 2 9B Instruct',
    provider: 'Google',
    family: 'Gemma 2',
    category: 'General',
    parameters: '9.2B',
    parameterBillions: 9.2,
    contextLength: '8K',
    license: 'Gemma Terms',
    released: 'Jun 2024',
    summary: 'Strong 9B open-weights model trained with knowledge distillation for crisp writing and reasoning.',
    baseRepo: 'google/gemma-2-9b-it',
    ggufRepo: 'bartowski/gemma-2-9b-it-GGUF',
    ollamaTag: 'gemma2:9b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'gemma-2-9b-it-Q4_K_M.gguf',
        sizeGb: 5.76,
        vramMinGb: 8,
        notes: 'Great fit for 8 GB VRAM GPUs and 16 GB laptops.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'gemma-2-9b-it-Q5_K_M.gguf',
        sizeGb: 6.69,
        vramMinGb: 10,
        notes: 'Crisp prose quality on 12 GB GPUs.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'gemma-2-9b-it-Q8_0.gguf',
        sizeGb: 9.83,
        vramMinGb: 12,
        notes: '8-bit reference quantization.',
      },
    },
  },
  {
    id: 'gemma-2-2b-it',
    name: 'Gemma 2 2B Instruct',
    provider: 'Google',
    family: 'Gemma 2',
    category: 'Compact',
    parameters: '2.6B',
    parameterBillions: 2.6,
    contextLength: '8K',
    license: 'Gemma Terms',
    released: 'Jul 2024',
    summary: 'Ultra-compact 2.6B model for CPU-only execution, edge devices, and fast local classification.',
    baseRepo: 'google/gemma-2-2b-it',
    ggufRepo: 'bartowski/gemma-2-2b-it-GGUF',
    ollamaTag: 'gemma2:2b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'gemma-2-2b-it-Q4_K_M.gguf',
        sizeGb: 1.71,
        vramMinGb: 3,
        notes: 'Runs fast even on CPU-only machines and 4 GB devices.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'gemma-2-2b-it-Q5_K_M.gguf',
        sizeGb: 1.98,
        vramMinGb: 4,
        notes: 'Compact 5-bit download under 2 GB.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'gemma-2-2b-it-Q8_0.gguf',
        sizeGb: 2.78,
        vramMinGb: 4,
        notes: 'Full 8-bit precision in under 3 GB.',
      },
    },
  },
  {
    id: 'phi-4-14b',
    name: 'Phi-4 14B',
    provider: 'Microsoft',
    family: 'Phi-4',
    category: 'Reasoning',
    parameters: '14.7B',
    parameterBillions: 14.7,
    contextLength: '16K',
    license: 'MIT',
    released: 'Dec 2024',
    summary: 'Synthetic-data-trained 14B MIT model punching well above its weight on STEM, math, and logical reasoning.',
    baseRepo: 'microsoft/phi-4',
    ggufRepo: 'bartowski/phi-4-GGUF',
    ollamaTag: 'phi4:14b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'phi-4-Q4_K_M.gguf',
        sizeGb: 9.05,
        vramMinGb: 12,
        notes: 'Runs cleanly on 12 GB GPUs or 16 GB Apple Silicon.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'phi-4-Q5_K_M.gguf',
        sizeGb: 10.5,
        vramMinGb: 16,
        notes: 'Recommended for STEM and structured reasoning on 16 GB VRAM.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'phi-4-Q8_0.gguf',
        sizeGb: 15.6,
        vramMinGb: 20,
        notes: 'Near-lossless 8-bit weights for 24 GB GPUs.',
      },
    },
  },
  {
    id: 'mistral-7b-instruct-v0.3',
    name: 'Mistral 7B Instruct v0.3',
    provider: 'Mistral AI',
    family: 'Mistral',
    category: 'General',
    parameters: '7.2B',
    parameterBillions: 7.2,
    contextLength: '32K',
    license: 'Apache 2.0',
    released: 'May 2024',
    summary: 'Classic Apache 2.0 7B model with extended 32K vocabulary and native function calling support.',
    baseRepo: 'mistralai/Mistral-7B-Instruct-v0.3',
    ggufRepo: 'bartowski/Mistral-7B-Instruct-v0.3-GGUF',
    ollamaTag: 'mistral:7b',
    quants: {
      Q4_K_M: {
        quant: 'Q4_K_M',
        filename: 'Mistral-7B-Instruct-v0.3-Q4_K_M.gguf',
        sizeGb: 4.37,
        vramMinGb: 6,
        notes: 'Lightweight Apache 2.0 download under 4.5 GB.',
      },
      Q5_K_M: {
        quant: 'Q5_K_M',
        filename: 'Mistral-7B-Instruct-v0.3-Q5_K_M.gguf',
        sizeGb: 5.13,
        vramMinGb: 8,
        notes: 'Balanced 5-bit option for 8 GB GPUs.',
      },
      Q8_0: {
        quant: 'Q8_0',
        filename: 'Mistral-7B-Instruct-v0.3-Q8_0.gguf',
        sizeGb: 7.7,
        vramMinGb: 10,
        notes: '8-bit full precision download.',
      },
    },
  },
];

export function getHuggingFaceDownloadUrl(repo: string, filename: string): string {
  const cleanPath = filename
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://huggingface.co/${repo}/resolve/main/${cleanPath}?download=true`;
}

export function getHuggingFaceRepoUrl(repo: string): string {
  return `https://huggingface.co/${repo}`;
}
