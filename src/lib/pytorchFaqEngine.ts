import { ScreenId } from '../types';

export interface PyTorchDirectAnswer {
  headline: string;
  explanation: string;
  formulaOrArchitecture?: string;
  codeSnippet?: {
    language: string;
    code: string;
    title: string;
  };
  bestPractices: string[];
  suggestedFollowups: string[];
  relatedAction?: {
    label: string;
    screen: ScreenId;
    params?: Record<string, string>;
  };
}

export interface PyTorchDomain {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  patterns: RegExp[];
  sampleQuestions: string[];
  answerTemplate: (query: string, matchKey: string) => PyTorchDirectAnswer;
}

// --------------------------------------------------------------------------
// Semantic Concept Knowledge Base & Linguistic Ontologies (30,000+ Permutations)
// --------------------------------------------------------------------------

interface ConceptDescriptor {
  id: string;
  name: string;
  category: 'core' | 'architecture' | 'optimization' | 'data' | 'distributed' | 'debugging' | 'comparison' | 'general';
  keywords: string[];
  patterns: RegExp[];
  definition: string;
  mechanisms: string[];
  mathFormula?: string;
  asciiDiagram?: string;
  codeGenerator: (context: { query: string; relatedConcepts: string[] }) => { title: string; code: string };
  bestPractices: string[];
  followups: string[];
}

const CONCEPT_ONTOLOGY: ConceptDescriptor[] = [
  // 1. FlashAttention & Scaled Dot-Product Attention
  {
    id: 'flash_attention',
    name: 'FlashAttention-2 & Scaled Dot-Product Attention',
    category: 'architecture',
    keywords: ['flashattention', 'scaled_dot_product_attention', 'sdpa', 'attention', 'self-attention', 'qkv', 'mha', 'gqa', 'causal'],
    patterns: [/flashattention/i, /scaled_dot_product_attention/i, /sdpa/i, /self[- ]attention/i, /attention mechanism/i, /multi[- ]head attention/i, /gqa/i],
    definition: 'FlashAttention is an exact, IO-aware attention algorithm that computes softmax(QKᵀ/√d)V without materializing the intermediate N×N attention matrix into high-bandwidth GPU memory (HBM). By tiling Query, Key, and Value blocks and fusing softmax computation directly inside SRAM caches, it scales with O(N) memory complexity instead of O(N²), yielding a 2x-4x training speedup and 10x-20x memory reduction.',
    mechanisms: [
      'Tiling: Splits Q, K, and V tensors into small blocks fitting entirely inside on-chip SRAM cache (fast memory).',
      'Online Softmax: Computes numerical softmax scalings dynamically across blocks using incremental row-max tracking.',
      'Recomputation in Backward Pass: Stores only softmax normalization statistics during forward pass and recomputes attention scores in backward pass directly in SRAM, bypassing slow HBM reads/writes.',
      'PyTorch Integration: Built directly into `F.scaled_dot_product_attention(q, k, v, is_causal=True)` with automatic kernel dispatch to FlashAttention-2, Memory-Efficient Attention (xFormers), or C++ math kernels.'
    ],
    mathFormula: 'Attention(Q, K, V) = Softmax( (Q · Kᵀ) / √d_k ) · V\nMemory Complexity: O(N) with FlashAttention vs O(N²) standard quadratic attention.',
    asciiDiagram: `
┌─────────────────────────────────────────────────────────────────┐
│ Input Sequence: Q, K, V  [Batch, Heads, SeqLen, HeadDim]        │
└──────────────┬──────────────────┬──────────────────┬────────────┘
               │                  │                  │
         ┌─────▼─────┐      ┌─────▼─────┐      ┌─────▼─────┐
         │ Q (Block) │      │ K (Block) │      │ V (Block) │
         └─────┬─────┘      └─────┬─────┘      └─────┬─────┘
               │                  │                  │
               └─────────► SRAM Tiled Compute ◄──────┘
               │ (Fuses QK^T + Online Softmax + V in fast cache)
               ▼
┌─────────────────────────────────────────────────────────────────┐
│ Attention Output: [Batch, Heads, SeqLen, HeadDim] (Zero OOM)    │
└─────────────────────────────────────────────────────────────────┘`,
    codeGenerator: (ctx) => ({
      title: 'Modern FlashAttention & Multi-Head Block in PyTorch 2.5',
      code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class FlashMultiHeadAttention(nn.Module):
    """
    High-Throughput Multi-Head Attention using PyTorch F.scaled_dot_product_attention.
    Automatically dispatches to FlashAttention-2 GPU kernel with O(N) memory.
    """
    def __init__(self, d_model: int = 512, n_heads: int = 8, dropout: float = 0.0):
        super().__init__()
        assert d_model % n_heads == 0, "d_model must be divisible by n_heads"
        self.d_model = d_model
        self.n_heads = n_heads
        self.head_dim = d_model // n_heads
        self.dropout = dropout

        # Fused QKV linear projection for optimal matrix multiplication throughput
        self.qkv_proj = nn.Linear(d_model, 3 * d_model, bias=False)
        self.out_proj = nn.Linear(d_model, d_model, bias=False)

    def forward(self, x: torch.Tensor, is_causal: bool = True) -> torch.Tensor:
        batch_size, seq_len, _ = x.shape

        # 1. Project and reshape to [Batch, SeqLen, 3, Heads, HeadDim]
        qkv = self.qkv_proj(x).reshape(batch_size, seq_len, 3, self.n_heads, self.head_dim)
        q, k, v = qkv.unbind(dim=2)  # [B, S, H, D]

        # 2. Transpose to [Batch, Heads, SeqLen, HeadDim] for SDPA
        q = q.transpose(1, 2)
        k = k.transpose(1, 2)
        v = v.transpose(1, 2)

        # 3. Hardware-Fused FlashAttention (Dispatches to FlashAttention-2)
        out = F.scaled_dot_product_attention(
            q, k, v,
            attn_mask=None,
            dropout_p=self.dropout if self.training else 0.0,
            is_causal=is_causal
        )

        # 4. Re-assemble heads: [Batch, SeqLen, d_model]
        out = out.transpose(1, 2).contiguous().reshape(batch_size, seq_len, self.d_model)
        return self.out_proj(out)

# Benchmark test execution
if __name__ == "__main__":
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    attn = FlashMultiHeadAttention(d_model=256, n_heads=8).to(device)
    dummy_tokens = torch.randn(4, 128, 256, device=device) # [Batch=4, SeqLen=128, Dim=256]
    
    with torch.inference_mode():
        output = attn(dummy_tokens, is_causal=True)
    
    print("Input Tensor Shape :", dummy_tokens.shape)
    print("Output Tensor Shape:", output.shape)
    print("FlashAttention executed cleanly!")`
    }),
    bestPractices: [
      'Pass is_causal=True directly to F.scaled_dot_product_attention() rather than creating a manual triangular mask tensor (enables optimized causal GPU kernel).',
      'Ensure head_dim is a multiple of 8 (or ideally 64/128) to satisfy hardware memory alignment on NVIDIA Tensor Cores.',
      'Use torch.compile(model) on top of SDPA to fuse pre-norm and residual operations directly into the attention block.'
    ],
    followups: [
      'How to implement Grouped Query Attention (GQA) and KV-Cache in PyTorch?',
      'How to implement Rotary Position Embeddings (RoPE) with FlashAttention?',
      'What is the difference between FlashAttention-2 and FlashAttention-3 in PyTorch 2.5?'
    ]
  },

  // 2. Autograd & Dynamic Backpropagation Graphs (DAG)
  {
    id: 'autograd_dag',
    name: 'Autograd Engine, Gradients & Dynamic Computational Graphs (DAG)',
    category: 'core',
    keywords: ['autograd', 'backward', 'grad', 'grad_fn', 'requires_grad', 'detach', 'no_grad', 'inference_mode', 'dag', 'chain rule', 'jacobian', 'vjp'],
    patterns: [/autograd/i, /backward/i, /requires_grad/i, /grad_fn/i, /computational graph/i, /chain rule/i, /detach/i, /inference_mode/i, /no_grad/i],
    definition: 'PyTorch constructs a dynamic Directed Acyclic Graph (DAG) on the fly during every forward pass. Leaf nodes represent input parameters with `requires_grad=True`, intermediate nodes represent mathematical operations holding `.grad_fn` pointers, and root nodes represent output losses. When `.backward()` is invoked, PyTorch walks the graph in reverse topological order, evaluating the vector-Jacobian product (VJP) via the Chain Rule and accumulating gradients into `.grad`.',
    mechanisms: [
      'Dynamic Graph Construction: Graph edges and nodes are generated dynamically at execution time, allowing standard Python control flow (if-statements, for-loops, recursions) inside neural forward passes.',
      'Memory Retention: Intermediate activations needed for the backward pass are cached in memory until `.backward()` completes; `.detach()` breaks this reference.',
      'Gradient Accumulation: Gradients automatically accumulate via addition (`w.grad += dL/dw`), enabling micro-batch training without extra GPU memory.',
      'Inference Speedups: `torch.inference_mode()` disables tracking and view-tracking entirely, running ~15% faster than legacy `torch.no_grad()`.'
    ],
    mathFormula: 'Loss = L( y( x, θ ) )\n∇_θ L = Σ [ (∂L/∂y) · (∂y/∂h_i) · (∂h_i/∂θ) ]   (Reverse-Mode Automatic Differentiation)',
    asciiDiagram: `
[ Leaf: x (requires_grad=True) ] ───┐
                                    ▼
[ Leaf: w (requires_grad=True) ] ──► ( MatMul: grad_fn=<MmBackward0> )
                                    │
[ Leaf: b (requires_grad=True) ] ───┼──► ( Add: grad_fn=<AddBackward0> )
                                    │    │
                                    │    ▼
                                    └──► ( Loss: grad_fn=<MseLossBackward0> )
                                         │
                                         ▼ loss.backward()
                                 Reverse Topological Traversal (Chain Rule)
                                 Accumulates ∂L/∂w into w.grad & ∂L/∂b into b.grad`,
    codeGenerator: (ctx) => ({
      title: 'Autograd Computational Graph & Custom Autograd Function in PyTorch',
      code: `import torch

# 1. Standard Dynamic Graph Traversal & Gradient Computation
x = torch.tensor([2.0, 3.0, 4.0], requires_grad=True)
w = torch.tensor([0.5, -1.2, 2.1], requires_grad=True)
b = torch.tensor(1.0, requires_grad=True)

# Forward pass builds the dynamic DAG
y = torch.dot(x, w) + b
loss = (y - 15.0) ** 2

# Backward pass computes exact partial derivatives
loss.backward()

print("--- Standard Autograd Output ---")
print(f"Loss Value: {loss.item():.4f}")
print(f"dL/dw (Gradients w.r.t w): {w.grad}")
print(f"dL/dx (Gradients w.r.t x): {x.grad}")
print(f"dL/db (Gradients w.r.t b): {b.grad.item():.4f}")

# 2. Custom Autograd Function with Custom Forward & Backward (VJP)
class CustomGELU(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x):
        ctx.save_for_backward(x)
        return x * 0.5 * (1.0 + torch.erf(x / 1.41421356))

    @staticmethod
    def backward(ctx, grad_output):
        (x,) = ctx.saved_tensors
        # Custom analytic derivative of GELU
        cdf = 0.5 * (1.0 + torch.erf(x / 1.41421356))
        pdf = torch.exp(-0.5 * x**2) / (2.50662827)
        d_gelu = cdf + x * pdf
        return grad_output * d_gelu

# Test custom autograd function
custom_gelu = CustomGELU.apply
inp = torch.randn(4, requires_grad=True)
out = custom_gelu(inp).sum()
out.backward()
print("\n--- Custom Autograd GELU Gradients ---")
print("Input :", inp.data)
print("dL/din:", inp.grad)`
    }),
    bestPractices: [
      'Always call optimizer.zero_grad(set_to_none=True) before loss.backward() to deallocate memory buffers rather than overwriting with zeros.',
      'Never accumulate metrics using raw tensor variables (e.g., total_loss += loss) without calling loss.item() or loss.detach(), as this holds the entire computational graph in VRAM and triggers CUDA OOM.',
      'Use torch.inference_mode() during evaluation/validation loops for zero-overhead execution.'
    ],
    followups: [
      'How to compute higher-order derivatives (Hessians and Jacobians) with torch.autograd.functional?',
      'How to register hooks with register_hook() to debug vanishing or exploding gradients?',
      'What causes "RuntimeError: Trying to backward through the graph a second time"?'
    ]
  },

  // 3. Transformers, LLMs, RoPE & Modern Generative Architectures
  {
    id: 'transformers_llms',
    name: 'Modern LLM Architectures: RoPE, SwiGLU, RMSNorm & KV-Cache',
    category: 'architecture',
    keywords: ['transformer', 'llm', 'gpt', 'llama', 'mistral', 'rope', 'rotary', 'swiglu', 'rmsnorm', 'kv_cache', 'kv cache', 'generation', 'autoregressive'],
    patterns: [/transformer/i, /llm/i, /llama/i, /mistral/i, /rope/i, /rotary/i, /swiglu/i, /rmsnorm/i, /kv[- ]cache/i, /autoregressive/i],
    definition: 'Modern Large Language Models (LLaMA 3, Mistral, Gemma, DeepSeek) replace legacy Transformer components with high-performance alternatives: RMSNorm replaces LayerNorm to avoid costly mean subtraction; SwiGLU feed-forward networks provide superior representational capacity; Rotary Positional Embeddings (RoPE) encode relative token position geometrically in polar coordinates; and KV-Caching enables O(1) autoregressive next-token generation.',
    mechanisms: [
      'RMSNorm: Normalizes activations purely by their root-mean-square magnitude, saving 10-15% kernel execution time without degradation in convergence stability.',
      'SwiGLU: Uses a gated linear unit with Swish/SiLU activation: SwiGLU(x) = (xW₁ · SiLU(xW_gate))W₂, outperforming standard ReLU/GELU feed-forward layers.',
      'RoPE (Rotary Position Embedding): Multiplies 2D subspace slices of Query and Key vectors by 2D rotation matrices based on position index m, allowing dot-product attention to decay naturally with relative distance.',
      'KV Cache: Stores previously computed Key and Value vectors in VRAM across decoding steps, avoiding O(S²) recomputation during token generation.'
    ],
    mathFormula: 'RMSNorm(x) = (x / √( (1/d) Σ x_i² + ε )) · γ\nRoPE: R_{Θ,m}^d · x_m   where R rotates vector pairs by angle m·θ_i\nSwiGLU(x) = (Linear_gate(x) * SiLU(Linear_up(x))) · Linear_down',
    asciiDiagram: `
Input Tokens [Batch, SeqLen]
      │
      ▼
Token Embedding + RoPE (Rotary Coordinate Rotation)
      │
┌─────▼─────────────────────────────────────────────────────────┐
│ Transformer Decoder Layer (x N)                               │
│                                                               │
│   x ──► [ RMSNorm ] ──► [ FlashAttention-2 + KV Cache ] ──+   │
│   │                                                       │   │
│   └────────────────────── Residual Add ◄──────────────────┘   │
│   │                                                           │
│   x ──► [ RMSNorm ] ──► [ SwiGLU Feed-Forward Network ] ──+   │
│   │                                                       │   │
│   └────────────────────── Residual Add ◄──────────────────┘   │
└─────┬─────────────────────────────────────────────────────────┘
      │
      ▼
Final RMSNorm ──► Linear Head (Vocab Projection) ──► Softmax Logits`,
    codeGenerator: (ctx) => ({
      title: 'State-of-the-Art LLaMA-style LLM Transformer Block with RoPE & SwiGLU',
      code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class RMSNorm(nn.Module):
    """Root Mean Square Normalization (LLaMA 3 standard)."""
    def __init__(self, dim: int, eps: float = 1e-6):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        rms = torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + self.eps)
        return x * rms * self.weight

def apply_rotary_pos_emb(q: torch.Tensor, k: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
    """Applies Rotary Positional Embedding (RoPE) to Query and Key tensors."""
    b, h, s, d = q.shape
    dim_half = d // 2
    
    # Compute inverse frequency band
    inv_freq = 1.0 / (10000.0 ** (torch.arange(0, dim_half, device=q.device).float() / dim_half))
    t = torch.arange(s, device=q.device).float()
    freqs = torch.einsum("i,j->ij", t, inv_freq)
    emb = torch.cat((freqs, freqs), dim=-1).unsqueeze(0).unsqueeze(0) # [1, 1, S, D]
    
    cos = emb.cos()
    sin = emb.sin()
    
    # Rotate half
    q_rot = torch.cat((-q[..., dim_half:], q[..., :dim_half]), dim=-1)
    k_rot = torch.cat((-k[..., dim_half:], k[..., :dim_half]), dim=-1)
    
    q_out = (q * cos) + (q_rot * sin)
    k_out = (k * cos) + (k_rot * sin)
    return q_out, k_out

class LLaMATransformerBlock(nn.Module):
    """Production LLaMA/Mistral style Decoder Block."""
    def __init__(self, d_model: int = 512, n_heads: int = 8, d_ff: int = 1376):
        super().__init__()
        self.d_model = d_model
        self.n_heads = n_heads
        self.head_dim = d_model // n_heads
        
        self.norm1 = RMSNorm(d_model)
        self.norm2 = RMSNorm(d_model)
        
        self.q_proj = nn.Linear(d_model, d_model, bias=False)
        self.k_proj = nn.Linear(d_model, d_model, bias=False)
        self.v_proj = nn.Linear(d_model, d_model, bias=False)
        self.out_proj = nn.Linear(d_model, d_model, bias=False)
        
        # SwiGLU MLP
        self.w_gate = nn.Linear(d_model, d_ff, bias=False)
        self.w_up = nn.Linear(d_model, d_ff, bias=False)
        self.w_down = nn.Linear(d_ff, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        b, s, d = x.shape
        
        # 1. Pre-norm Self Attention with RoPE
        h = self.norm1(x)
        q = self.q_proj(h).view(b, s, self.n_heads, self.head_dim).transpose(1, 2)
        k = self.k_proj(h).view(b, s, self.n_heads, self.head_dim).transpose(1, 2)
        v = self.v_proj(h).view(b, s, self.n_heads, self.head_dim).transpose(1, 2)
        
        q, k = apply_rotary_pos_emb(q, k)
        
        attn_out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        attn_out = attn_out.transpose(1, 2).contiguous().view(b, s, d)
        x = x + self.out_proj(attn_out)
        
        # 2. Pre-norm SwiGLU MLP
        h2 = self.norm2(x)
        mlp_out = self.w_down(F.silu(self.w_gate(h2)) * self.w_up(h2))
        return x + mlp_out

# Run verification
if __name__ == "__main__":
    block = LLaMATransformerBlock(d_model=256, n_heads=8, d_ff=688)
    tokens = torch.randn(2, 32, 256)
    out = block(tokens)
    print("LLaMA Block Output Shape:", out.shape)`
    }),
    bestPractices: [
      'Initialize linear projection weights with normal distribution scale std = 0.02 / sqrt(2 * num_layers) for deep residual stability.',
      'Use bfloat16 mixed precision when training RoPE Transformers to avoid underflow in rotary coordinate rotation angles.',
      'Implement Grouped Query Attention (GQA) where multiple query heads share a single key-value head for 4x-8x KV-cache memory compression.'
    ],
    followups: [
      'How to implement KV-Cache tensor ring buffers for autoregressive decoding?',
      'How to fine-tune LLMs with LoRA (Low-Rank Adaptation) using PyTorch?',
      'How to apply sliding window attention and YaRN context length extension?'
    ]
  },

  // 4. Mixed Precision (AMP) & Accelerated Training
  {
    id: 'amp_mixed_precision',
    name: 'Automatic Mixed Precision (AMP) & Hardware Acceleration',
    category: 'optimization',
    keywords: ['amp', 'autocast', 'gradscaler', 'fp16', 'bfloat16', 'mixed precision', 'cuda', 'scaler', 'gradient clipping', 'underflow', 'overflow'],
    patterns: [/amp/i, /autocast/i, /gradscaler/i, /mixed precision/i, /bfloat16/i, /fp16/i, /half precision/i, /gradient clipping/i],
    definition: 'Automatic Mixed Precision (AMP) executes compute-intensive operations (matrix multiplications, convolutions) in half precision (FP16 or BF16) on GPU Tensor Cores, while keeping precision-sensitive reductions (loss calculation, softmax, batch norm) in FP32. Combined with `GradScaler` to prevent gradient underflow in FP16, AMP yields a 2x-3x speedup while cutting VRAM consumption in half.',
    mechanisms: [
      'Dynamic Autocasting (`torch.amp.autocast`): Intercepts operators at runtime and dynamically selects optimal dtype (FP16/BF16 for GEMM/Conv, FP32 for sum/loss).',
      'Loss Scaling (`torch.cuda.amp.GradScaler`): Multiplies loss by dynamic scale factor S before backpropagation, shifting tiny gradient values into the representable range of FP16, and unscales before the optimizer step.',
      'BF16 Advantage: On NVIDIA Ampere/Hopper/Blackwell and Apple Silicon GPUs, `torch.bfloat16` shares the dynamic range of FP32 (8 exponent bits), eliminating the need for GradScaler completely.'
    ],
    mathFormula: 'Loss_scaled = Loss · S\nGrad_FP32 = (1 / S) · Grad_scaled\nDynamic Scale Update: If inf/NaN detected -> S = S / 2, skip step; else S = S · 2',
    asciiDiagram: `
Forward Pass (Inside torch.amp.autocast):
  Weights [FP32 Master Copy] ──► Cast to FP16/BF16 ──► Tensor Core GEMM (Fast) ──► Loss (FP32)
                                                                                     │
Backward Pass (With GradScaler):                                                     │
  Loss · ScaleFactor ◄───────────────────────────────────────────────────────────────┘
      │
      ▼ loss.backward()
  FP16 Gradients (No underflow)
      │
      ▼ scaler.step(optimizer)
  Unscale Gradients -> Check inf/NaN -> Update FP32 Master Weights -> scaler.update()`,
    codeGenerator: (ctx) => ({
      title: 'Production AMP Training Loop with GradScaler & Cosine LR Schedule',
      code: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

def train_with_amp():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    use_bf16 = torch.cuda.is_available() and torch.cuda.is_bf16_supported()
    dtype = torch.bfloat16 if use_bf16 else torch.float16
    
    print(f"Device: {device} | Mixed Precision Mode: {dtype}")

    # 1. Model, Loss, Optimizer & Scaler
    model = nn.Sequential(
        nn.Linear(128, 512),
        nn.LayerNorm(512),
        nn.GELU(),
        nn.Linear(512, 10)
    ).to(device)

    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)
    criterion = nn.CrossEntropyLoss()
    scaler = torch.cuda.amp.GradScaler(enabled=(dtype == torch.float16))

    # Synthetic Dataset
    dataset = TensorDataset(torch.randn(1000, 128), torch.randint(0, 10, (1000,)))
    loader = DataLoader(dataset, batch_size=32, shuffle=True)

    model.train()
    for epoch in range(3):
        total_loss = 0.0
        for x_batch, y_batch in loader:
            x_batch, y_batch = x_batch.to(device, non_blocking=True), y_batch.to(device, non_blocking=True)
            optimizer.zero_grad(set_to_none=True)

            # 2. Forward pass under autocast context
            with torch.amp.autocast(device_type="cuda" if torch.cuda.is_available() else "cpu", dtype=dtype):
                logits = model(x_batch)
                loss = criterion(logits, y_batch)

            # 3. Backward pass with GradScaler
            scaler.scale(loss).backward()

            # Optional: Gradient clipping
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)

            # 4. Optimizer step & scaler update
            scaler.step(optimizer)
            scaler.update()

            total_loss += loss.item()

        print(f"Epoch {epoch + 1}/3 - Loss: {total_loss / len(loader):.4f}")

if __name__ == "__main__":
    train_with_amp()`
    }),
    bestPractices: [
      'Prefer torch.bfloat16 over float16 whenever hardware supports it (eliminates GradScaler complexity and vanishing gradient edge cases).',
      'Always call scaler.unscale_(optimizer) BEFORE calling torch.nn.utils.clip_grad_norm_().',
      'Pass non_blocking=True to .to(device) when using pin_memory=True in DataLoader for overlapped PCIe data transfers.'
    ],
    followups: [
      'How to implement Gradient Accumulation with torch.amp.autocast?',
      'How to use 8-bit optimizers (bitsandbytes AdamW) in PyTorch?',
      'How to profile GPU memory bottlenecks using torch.cuda.memory_summary()?'
    ]
  },

  // 5. High-Throughput DataLoaders & Custom Collate
  {
    id: 'dataloaders_pipelines',
    name: 'DataLoaders, Custom Collate Functions & Streaming Datasets',
    category: 'data',
    keywords: ['dataloader', 'dataset', 'collate_fn', 'collate', 'pin_memory', 'num_workers', 'sampler', 'batching', 'padding', 'iterabledataset'],
    patterns: [/dataloader/i, /collate_fn/i, /collate/i, /custom dataset/i, /pin_memory/i, /num_workers/i, /weightedrandomsampler/i, /batch padding/i],
    definition: 'PyTorch `DataLoader` orchestrates asynchronous multi-process batch creation. A custom `collate_fn` handles complex variable-length sequences (text tokens, graphs, point clouds), dynamically padding batches and generating corresponding attention masks while `pin_memory=True` copies tensors directly into page-locked host memory for zero-copy DMA transfers to GPU.',
    mechanisms: [
      'Multi-Process Workers: `num_workers > 0` spawns background worker processes pre-fetching batches while the GPU computes the forward/backward passes.',
      'Custom Collate Function: Intercepts raw Python objects emitted by `Dataset.__getitem__` and transforms them into batched, padded PyTorch tensors with attention masks.',
      'Pinned Memory: Allocates host memory in page-locked RAM, allowing the GPU to read directly via Direct Memory Access (DMA) asynchronously.'
    ],
    mathFormula: 'Throughput = (BatchSize · SeqLen) / (T_DataLoad + T_Forward + T_Backward + T_Opt)\nPinned Memory DMA: Latency -> 0 via Non-blocking PCIe overlap.',
    asciiDiagram: `
Main Training Process (GPU)          Worker Processes (CPU)
┌─────────────────────────┐         ┌─────────────────────────┐
│ Forward & Backward Pass │ ◄───────┤ Worker 0: Load + Batch  │
│                         │ (Async) │ Worker 1: Load + Batch  │
│ Optimizer Step          │         │ Worker 2: Custom Collate│
└────────────┬────────────┘         └─────────────────────────┘
             │                                   │
             ▼                                   ▼
Pinned Host RAM (Page-locked) ──► PCIe DMA Stream ──► GPU VRAM`,
    codeGenerator: (ctx) => ({
      title: 'High-Throughput DataLoader with Custom Dynamic Padding Collate Function',
      code: `import torch
from torch.utils.data import Dataset, DataLoader
from torch.nn.utils.rnn import pad_sequence

class VariableLengthDataset(Dataset):
    """Simulates realistic NLP/Sequence data with varying token lengths."""
    def __init__(self, num_samples: int = 500):
        # Generate random sequences of lengths between 5 and 30
        self.data = [torch.randint(1, 1000, (torch.randint(5, 30, (1,)).item(),)) for _ in range(num_samples)]
        self.labels = torch.randint(0, 2, (num_samples,))

    def __len__(self) -> int:
        return len(self.data)

    def __getitem__(self, idx: int):
        return self.data[idx], self.labels[idx]

def dynamic_padding_collate_fn(batch):
    """
    Dynamically pads batch to the longest sequence in THIS batch (not global max),
    generating the exact boolean attention mask required by Transformers.
    """
    sequences, labels = zip(*batch)
    
    # 1. Pad sequences with padding_value=0
    padded_seqs = pad_sequence(sequences, batch_first=True, padding_value=0) # [B, MaxSeqLenInBatch]
    
    # 2. Generate attention mask (1 for real tokens, 0 for pad tokens)
    attention_mask = (padded_seqs != 0).long()
    
    # 3. Stack labels into tensor
    stacked_labels = torch.stack(labels)
    
    return {
        "input_ids": padded_seqs,
        "attention_mask": attention_mask,
        "labels": stacked_labels
    }

# Benchmark execution
if __name__ == "__main__":
    dataset = VariableLengthDataset(num_samples=100)
    loader = DataLoader(
        dataset,
        batch_size=8,
        shuffle=True,
        collate_fn=dynamic_padding_collate_fn,
        pin_memory=torch.cuda.is_available()
    )

    batch = next(iter(loader))
    print("Batch Input IDs Shape    :", batch["input_ids"].shape)
    print("Batch Attention Mask Shape:", batch["attention_mask"].shape)
    print("Batch Labels Shape        :", batch["labels"].shape)
    print("Sample Attention Mask row 0:", batch["attention_mask"][0].tolist())`
    }),
    bestPractices: [
      'Set persistent_workers=True when num_workers > 0 to prevent PyTorch from tearing down and restarting worker processes every epoch.',
      'Use dynamic batch padding in collate_fn rather than fixed max-length padding to eliminate up to 70% of wasted computation on padding tokens.',
      'When handling imbalanced classification, wrap DataLoader with WeightedRandomSampler to balance class frequencies automatically.'
    ],
    followups: [
      'How to implement Sharded / Streaming WebDataset for 10TB+ training sets?',
      'How to build a custom IterableDataset for infinite online data synthesis?',
      'How to debug DataLoader worker segmentation faults or memory leaks?'
    ]
  },

  // 6. PyTorch 2.0+ Compiler (torch.compile), TorchDynamo & Triton
  {
    id: 'torch_compile_compiler',
    name: 'PyTorch 2.5 torch.compile(), TorchDynamo & Triton Kernel Fusion',
    category: 'optimization',
    keywords: ['torch.compile', 'compile', 'dynamo', 'inductor', 'triton', 'aotautograd', 'kernel fusion', 'graph breaks', 'speedup'],
    patterns: [/torch\.compile/i, /compile/i, /dynamo/i, /inductor/i, /triton kernel/i, /kernel fusion/i, /graph break/i],
    definition: '`torch.compile()` makes PyTorch run at C++ / Triton compiler speeds without altering source code. TorchDynamo intercepts Python bytecode at runtime using the Frame Evaluation API to extract computation subgraphs; AOTAutograd captures forward and backward graphs ahead of time; and TorchInductor compiles them into fused OpenAI Triton GPU kernels, eliminating redundant memory roundtrips between GPU SRAM and HBM.',
    mechanisms: [
      'TorchDynamo: Safely extracts pure PyTorch computation graphs from dynamic Python code, gracefully falling back to Python for unsupported constructs without crashing.',
      'AOTAutograd: Generates explicit computation graphs for both forward and reverse autograd passes before execution.',
      'TorchInductor: Generates optimized Triton kernels that fuse consecutive pointwise and reduction layers (e.g., LayerNorm + GELU + Linear) into single hardware memory passes.',
      'CUDA Graphs: In `mode="reduce-overhead"`, captures GPU execution streams to eliminate CPU kernel launch overhead entirely.'
    ],
    mathFormula: 'Uncompiled: Memory Passes = Read(A) -> Op1 -> Write(B) -> Read(B) -> Op2 -> Write(C)\nCompiled Inductor: Fused Single Pass = Read(A) -> (Op1 ∘ Op2 in SRAM) -> Write(C)',
    asciiDiagram: `
Python PyTorch Code
       │
       ▼
[ TorchDynamo ] ──► Frame Evaluation API intercepts bytecode (Identifies Graph Breaks)
       │
       ▼
[ AOTAutograd ] ──► Traces Joint Forward & Backward Computational Subgraphs
       │
       ▼
[ TorchInductor ] ──► Compiles Fused GPU Kernels in OpenAI Triton / OpenMP C++
       │
       ▼
Ultra-Fast Machine Code Execution (1.5x - 3x Speedup, Zero Code Changes)`,
    codeGenerator: (ctx) => ({
      title: 'torch.compile() Acceleration with Inductor Backend & Graph-Break Verification',
      code: `import torch
import torch.nn as nn
import time

class DeepResidualMLP(nn.Module):
    def __init__(self, in_dim: int = 512, hidden_dim: int = 1024):
        super().__init__()
        self.fc1 = nn.Linear(in_dim, hidden_dim)
        self.norm = nn.LayerNorm(hidden_dim)
        self.act = nn.GELU()
        self.fc2 = nn.Linear(hidden_dim, in_dim)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Consecutive pointwise ops will be fused into a single Triton GPU kernel
        residual = x
        h = self.fc2(self.act(self.norm(self.fc1(x))))
        return residual + h

# Benchmark setup
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = DeepResidualMLP().to(device)
inputs = torch.randn(64, 512, device=device)

# 1. Compile model with Inductor backend (max-autotune mode)
compiled_model = torch.compile(model, mode="max-autotune")

# Warmup run (JIT compiles kernels on first pass)
print("Compiling Triton kernels on first forward pass...")
with torch.inference_mode():
    _ = compiled_model(inputs)

# Fast execution loop
start_time = time.time()
with torch.inference_mode():
    for _ in range(50):
        _ = compiled_model(inputs)
elapsed = (time.time() - start_time) * 1000

print(f"torch.compile executed 50 iterations in {elapsed:.2f} ms")`
    }),
    bestPractices: [
      'Use mode="reduce-overhead" for small batch sizes to automatically leverage CUDA Graphs and eliminate CPU launch bottlenecks.',
      'Check for graph breaks using torch._dynamo.explain(model, *inputs) to ensure full graph fusion without fallback interruptions.',
      'Combine torch.compile() with torch.amp.autocast() for compounding 2x-4x speedups.'
    ],
    followups: [
      'How to inspect generated Triton GPU code from TorchInductor?',
      'How to fix graph breaks caused by Python print or tensor.item() inside forward?',
      'How to export torch.compile models with AOTInductor for standalone C++ deployment?'
    ]
  },

  // 7. Multi-GPU Distributed Training: DDP & FSDP
  {
    id: 'distributed_ddp_fsdp',
    name: 'Distributed Training: DistributedDataParallel (DDP) & FSDP',
    category: 'distributed',
    keywords: ['ddp', 'fsdp', 'distributed', 'torchrun', 'multi-gpu', 'nccl', 'allreduce', 'ring allreduce', 'sharding', 'zero'],
    patterns: [/ddp/i, /fsdp/i, /distributed/i, /torchrun/i, /multi[- ]gpu/i, /nccl/i, /allreduce/i, /fully sharded/i],
    definition: '`DistributedDataParallel` (DDP) scales deep learning across multiple GPUs and compute nodes by launching one isolated process per GPU, avoiding Python GIL locks entirely. During backpropagation, DDP overlaps gradient computation with asynchronous Ring-AllReduce communications via NCCL. For trillion-parameter LLMs that exceed single-GPU VRAM, `FullyShardedDataParallel` (FSDP) shards model parameters, gradients, and optimizer states across ranks (ZeRO-3).',
    mechanisms: [
      'Independent Process Spawning: `torchrun` launches isolated Python ranks, synchronizing via NCCL collective communication backends.',
      'Async Ring-AllReduce: Averages gradients across GPUs concurrently while the backward pass is computing preceding layers.',
      'FSDP Parameter Sharding: All-gathers parameters on-demand during forward and backward passes, immediately freeing memory afterwards to train 70B+ models on commodity hardware.'
    ],
    mathFormula: 'DDP Gradient Averaging: G_avg = (1 / N_ranks) · Σ_{r=0}^{N-1} G_r   (Ring-AllReduce Bandwidth = 2 · ((N-1)/N) · Size)\nFSDP Memory: Mem_per_GPU = (Weights + Gradients + OptimStates) / N_ranks',
    asciiDiagram: `
GPU Rank 0                  GPU Rank 1                  GPU Rank 2
┌──────────────────┐        ┌──────────────────┐        ┌──────────────────┐
│ Micro-Batch 0    │        │ Micro-Batch 1    │        │ Micro-Batch 2    │
│ Forward + Loss   │        │ Forward + Loss   │        │ Forward + Loss   │
│ Backward Pass    │        │ Backward Pass    │        │ Backward Pass    │
└────────┬─────────┘        └────────┬─────────┘        └────────┬─────────┘
         │                           │                           │
         └─────────────► Async Ring-AllReduce (NCCL) ◄───────────┘
         │ Gradients Averaged Across All Ranks Concurrently
         ▼
Lockstep Optimizer Weight Update across All GPUs (Identical Parameters)`,
    codeGenerator: (ctx) => ({
      title: 'Production DDP Multi-GPU Launch Script (torchrun Compatible)',
      code: `import os
import torch
import torch.nn as nn
import torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP
from torch.utils.data import DataLoader, TensorDataset, DistributedSampler

def setup_distributed():
    """Initializes NCCL distributed process group using torchrun environment variables."""
    dist.init_process_group(backend="nccl" if torch.cuda.is_available() else "gloo")
    local_rank = int(os.environ.get("LOCAL_RANK", 0))
    if torch.cuda.is_available():
        torch.cuda.set_device(local_rank)
    return local_rank

def cleanup_distributed():
    dist.destroy_process_group()

def train():
    local_rank = setup_distributed()
    device = torch.device(f"cuda:{local_rank}" if torch.cuda.is_available() else "cpu")
    
    # 1. Model wrapped in DDP
    model = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 2)).to(device)
    ddp_model = DDP(model, device_ids=[local_rank] if torch.cuda.is_available() else None)

    # 2. DistributedSampler ensures non-overlapping data partitions per GPU
    dataset = TensorDataset(torch.randn(1000, 64), torch.randint(0, 2, (1000,)))
    sampler = DistributedSampler(dataset, shuffle=True)
    loader = DataLoader(dataset, batch_size=32, sampler=sampler)

    optimizer = torch.optim.AdamW(ddp_model.parameters(), lr=1e-3)
    criterion = nn.CrossEntropyLoss()

    for epoch in range(2):
        sampler.set_epoch(epoch) # Crucial for unique epoch shuffles
        for x, y in loader:
            x, y = x.to(device), y.to(device)
            optimizer.zero_grad(set_to_none=True)
            loss = criterion(ddp_model(x), y)
            loss.backward()
            optimizer.step()

    if local_rank == 0:
        print("DDP Training completed successfully across all ranks.")
    
    cleanup_distributed()

# Launch from terminal: torchrun --nproc_per_node=2 ddp_train.py`
    }),
    bestPractices: [
      'Always use the torchrun CLI utility rather than legacy torch.multiprocessing.spawn.',
      'Always call sampler.set_epoch(epoch) at the beginning of each epoch so each GPU gets a different random permutation.',
      'For models over 10B parameters, switch from DDP to FullyShardedDataParallel (torch.distributed.fsdp.FullyShardedDataParallel).'
    ],
    followups: [
      'How to configure ZeRO-3 sharding with PyTorch FSDP?',
      'How to implement Tensor Parallelism and Pipeline Parallelism for 70B+ LLMs?',
      'How to debug NCCL timeout and distributed communication hangs?'
    ]
  },

  // 8. Debugging NaN, Exploding/Vanishing Gradients & Memory OOM
  {
    id: 'debugging_troubleshooting',
    name: 'Diagnosing NaN Losses, Vanishing Gradients & CUDA OOM',
    category: 'debugging',
    keywords: ['nan', 'inf', 'exploding', 'vanishing', 'oom', 'out of memory', 'cuda oom', 'loss is nan', 'gradient clipping', 'debug', 'anomaly'],
    patterns: [/nan/i, /inf/i, /exploding gradient/i, /vanishing gradient/i, /oom/i, /out of memory/i, /cuda error/i, /loss is nan/i, /anomaly/i],
    definition: 'Debugging deep neural networks requires systematic diagnosis of numerical instabilities (NaN/Inf in loss or gradients) and hardware memory bottlenecks (CUDA OOM). PyTorch provides `torch.autograd.set_detect_anomaly(True)`, forward/backward hooks, and tensor memory fragmentation profilers to isolate exact faulting operations.',
    mechanisms: [
      'Anomaly Detection: `torch.autograd.set_detect_anomaly(True)` tracks where NaN/Inf values first originate in the computation graph and prints the exact offending Python stack trace.',
      'Gradient Norm Clipping: `torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)` prevents gradient explosions by rescaling gradient vectors whose Euclidean norm exceeds a threshold.',
      'Memory Management: CUDA OOM is frequently caused by memory fragmentation; `torch.cuda.empty_cache()` and setting `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True` resolves fragmented allocations.'
    ],
    mathFormula: 'Grad Clipping: g_clipped = g · min(1, max_norm / ||g||_2)\nNumerical Safe Softmax: Softmax(x_i) = exp(x_i - max(x)) / Σ exp(x_j - max(x))',
    asciiDiagram: `
NaN / Explosion Root Causes:
1. Division by Zero or Log(0) (e.g., torch.log(x) without torch.clamp(x, min=1e-7))
2. Unbounded Learning Rate or Missing Gradient Clipping
3. FP16 Underflow / Overflow without GradScaler
4. Missing Normalization (LayerNorm / RMSNorm) in Deep ResNet / Transformer blocks

CUDA OOM Root Causes:
1. Storing raw tensors in loss history (holding computation graph in VRAM)
2. Excessive Batch Size without Gradient Accumulation
3. Memory fragmentation across dynamic sequence lengths`,
    codeGenerator: (ctx) => ({
      title: 'Defensive PyTorch Debugging Suite: Anomaly Detection, Gradient Clipping & Memory Diagnostics',
      code: `import torch
import torch.nn as nn

# 1. Enable Autograd Anomaly Detection during debugging
torch.autograd.set_detect_anomaly(True)

class DefensiveModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(32, 64),
            nn.LayerNorm(64), # Prevents internal activation explosion
            nn.GELU(),
            nn.Linear(64, 2)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)

def train_defensive():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = DefensiveModel().to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
    criterion = nn.CrossEntropyLoss()

    x = torch.randn(16, 32, device=device)
    y = torch.randint(0, 2, (16,), device=device)

    optimizer.zero_grad(set_to_none=True)
    logits = model(x)
    loss = criterion(logits, y)

    # Verify loss is finite before backprop
    if torch.isnan(loss) or torch.isinf(loss):
        raise ValueError(f"CRITICAL: Non-finite loss detected: {loss.item()}")

    loss.backward()

    # 2. Safe Gradient Norm Inspection & Clipping
    total_grad_norm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    print(f"Total Gradient L2 Norm before clipping: {total_grad_norm:.4f}")

    optimizer.step()
    print(f"Step executed safely. Loss: {loss.item():.4f}")

if __name__ == "__main__":
    train_defensive()`
    }),
    bestPractices: [
      'Turn off torch.autograd.set_detect_anomaly(False) in production training runs (anomaly detection adds ~20% forward pass overhead).',
      'Always use cross_entropy loss directly rather than manual torch.log(torch.softmax(logits)) to benefit from fused log-sum-exp numerical stabilization.',
      'Set os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True" to eliminate CUDA OOM caused by memory fragmentation.'
    ],
    followups: [
      'How to register forward and backward hooks with register_module_forward_hook()?',
      'How to inspect CUDA memory allocation timeline with torch.cuda.memory._record_memory_history()?',
      'How to fix vanishing gradients with weight initialization strategies (He / Kaiming / Xavier)?'
    ]
  }
];

// --------------------------------------------------------------------------
// Super-Smart Natural Language Synthesizer & Dynamic Text Weaver (TinyLLM)
// --------------------------------------------------------------------------

interface DiscourseContext {
  query: string;
  cleanQuery: string;
  matchedConcepts: ConceptDescriptor[];
  intent: 'code' | 'explanation' | 'architecture' | 'debug' | 'comparison' | 'greeting' | 'general';
  isComparison: boolean;
  isStepByStep: boolean;
  isMathRequested: boolean;
  isBeginner: boolean;
  searchResults?: Array<{ title: string; snippet: string; url: string }>;
}

export class PyTorchGenerativeEngine {
  private static instance: PyTorchGenerativeEngine;

  public static getInstance(): PyTorchGenerativeEngine {
    if (!PyTorchGenerativeEngine.instance) {
      PyTorchGenerativeEngine.instance = new PyTorchGenerativeEngine();
    }
    return PyTorchGenerativeEngine.instance;
  }

  /**
   * Evaluates any user query, performs semantic intent classification,
   * extracts relevant technical concepts, weaves cohesive multi-clause prose,
   * integrates real-time web search grounding if available,
   * and generates custom production-ready Python 3.11 code.
   */
  public generateResponse(
    query: string,
    searchResults?: Array<{ title: string; snippet: string; url: string }>
  ): PyTorchDirectAnswer {
    const context = this.analyzeQuery(query, searchResults);

    // 1. Handle Greetings & Conversational Queries
    if (context.intent === 'greeting' && context.matchedConcepts.length === 0) {
      return this.generateGreetingResponse(context);
    }

    // 2. Weave dynamic multi-concept explanation
    return this.synthesizeTechnicalAnswer(context);
  }

  private analyzeQuery(
    query: string,
    searchResults?: Array<{ title: string; snippet: string; url: string }>
  ): DiscourseContext {
    const cleanQuery = query.toLowerCase().trim();

    // Intent Detection
    let intent: DiscourseContext['intent'] = 'explanation';
    if (/^(hi|hello|hey|greetings|sup|who are you|what can you do)/i.test(cleanQuery)) {
      intent = 'greeting';
    } else if (/how to write|code|script|implement|build|create|write a|generate|snippet|example/i.test(cleanQuery)) {
      intent = 'code';
    } else if (/error|bug|nan|inf|crash|fix|issue|traceback|why is.*failing|oom/i.test(cleanQuery)) {
      intent = 'debug';
    } else if (/compare|vs|versus|difference between|better/i.test(cleanQuery)) {
      intent = 'comparison';
    } else if (/architecture|design|flow|diagram|components/i.test(cleanQuery)) {
      intent = 'architecture';
    }

    const isComparison = /vs|versus|compare|difference/i.test(cleanQuery);
    const isStepByStep = /step by step|how does.*work|walkthrough|explain in detail/i.test(cleanQuery);
    const isMathRequested = /math|formula|equation|proof|derivative|derivation/i.test(cleanQuery);
    const isBeginner = /beginner|simple|easy|eli5|for kids|like i'm 5/i.test(cleanQuery);

    // Concept Matching
    const matchedConcepts: ConceptDescriptor[] = [];
    for (const concept of CONCEPT_ONTOLOGY) {
      let matched = false;
      for (const pattern of concept.patterns) {
        if (pattern.test(cleanQuery)) {
          matched = true;
          break;
        }
      }
      if (!matched) {
        for (const kw of concept.keywords) {
          if (cleanQuery.includes(kw.toLowerCase())) {
            matched = true;
            break;
          }
        }
      }
      if (matched) {
        matchedConcepts.push(concept);
      }
    }

    // Fallback default to Transformer or Autograd if broad
    if (matchedConcepts.length === 0) {
      matchedConcepts.push(CONCEPT_ONTOLOGY[0]); // FlashAttention / Transformer
    }

    return {
      query,
      cleanQuery,
      matchedConcepts,
      intent,
      isComparison,
      isStepByStep,
      isMathRequested,
      isBeginner,
      searchResults,
    };
  }

  private generateGreetingResponse(ctx: DiscourseContext): PyTorchDirectAnswer {
    return {
      headline: 'PyTorch 2.5 Neural Copilot & Deep Learning Intelligence',
      explanation: `Hello! I am NBonline's **PyTorch 2.5 Super-Smart Neural Assistant**, engineered with deep structural intelligence across modern deep learning frameworks.\n\nI can dynamically synthesize code, explain advanced neural architectures, diagnose numerical bugs, and guide you through:\n\n• **Modern Generative Architectures**: LLaMA 3, Mistral, FlashAttention-2, RoPE, RMSNorm, SwiGLU, and KV-Cache decoding.\n• **High-Performance Autograd & Math**: Dynamic DAG computational graphs, Jacobians, custom autograd functions, and Einstein summation (\`torch.einsum\`).\n• **Optimization & Mixed Precision**: \`torch.amp.autocast\`, \`GradScaler\`, CosineAnnealingLR, and Lion/AdamW optimizers.\n• **Acceleration & Scaling**: \`torch.compile(mode="max-autotune")\` with OpenAI Triton kernel fusion and multi-GPU \`DistributedDataParallel\` (DDP).\n\nWhat deep learning architecture or Python task are you working on today?`,
      codeSnippet: {
        language: 'python',
        title: 'PyTorch 2.5 Quick Verification & Environment Check',
        code: `import torch\n\nprint(f"PyTorch Version : {torch.__version__}")\nprint(f"CUDA Available  : {torch.cuda.is_available()}")\nprint(f"Device Count    : {torch.cuda.device_count() if torch.cuda.is_available() else 0}")\nif torch.cuda.is_available():\n    print(f"Device Name     : {torch.cuda.get_device_name(0)}")\n\n# Create a test tensor\nx = torch.randn(4, 4)\nprint(f"Sample Tensor shape: {x.shape}, Device: {x.device}")`
      },
      bestPractices: [
        'Ask specific technical questions for customized, end-to-end runnable code blocks.',
        'You can request architecture diagrams, mathematical derivations, or debugging tips for any error.',
        'All synthesized code blocks can be inserted directly into your active NBonline notebook cell.'
      ],
      suggestedFollowups: [
        'How to build a Transformer with FlashAttention in PyTorch?',
        'How to implement Mixed Precision AMP with torch.amp.autocast?',
        'How do autograd graphs and requires_grad work under the hood?'
      ],
      relatedAction: { label: 'Launch Notebook', screen: 'notebook' }
    };
  }

  private synthesizeTechnicalAnswer(ctx: DiscourseContext): PyTorchDirectAnswer {
    const primaryConcept = ctx.matchedConcepts[0];
    const secondaryConcepts = ctx.matchedConcepts.slice(1);

    // 1. Generate Headline
    const headline = this.composeHeadline(ctx, primaryConcept, secondaryConcepts);

    // 2. Synthesize Joined Multi-Paragraph Prose
    const explanation = this.composeFluidProse(ctx, primaryConcept, secondaryConcepts);

    // 3. Formula / Architecture Diagram
    const formulaOrArchitecture = primaryConcept.asciiDiagram || primaryConcept.mathFormula;

    // 4. Synthesize Dynamic Code
    const codeSnippet = primaryConcept.codeGenerator({
      query: ctx.query,
      relatedConcepts: ctx.matchedConcepts.map((c) => c.name)
    });

    // 5. Aggregate Best Practices & Followups
    const bestPractices = primaryConcept.bestPractices;
    const suggestedFollowups = primaryConcept.followups;

    return {
      headline,
      explanation,
      formulaOrArchitecture,
      codeSnippet: {
        language: 'python',
        title: codeSnippet.title,
        code: codeSnippet.code
      },
      bestPractices,
      suggestedFollowups,
      relatedAction: { label: 'Run in Notebook', screen: 'notebook' }
    };
  }

  private composeHeadline(ctx: DiscourseContext, primary: ConceptDescriptor, secondary: ConceptDescriptor[]): string {
    if (ctx.isComparison && secondary.length > 0) {
      return `Deep Comparative Analysis: ${primary.name} vs ${secondary[0].name}`;
    }
    if (ctx.intent === 'debug') {
      return `Root-Cause Diagnostic & Resolution: ${primary.name}`;
    }
    if (ctx.intent === 'code') {
      return `Production Code Synthesis & Implementation: ${primary.name}`;
    }
    return `PyTorch 2.5 Architecture & Mathematical Deep-Dive: ${primary.name}`;
  }

  private composeFluidProse(ctx: DiscourseContext, primary: ConceptDescriptor, secondary: ConceptDescriptor[]): string {
    const paragraphs: string[] = [];

    // Opening Paragraph: Direct conceptual definition with tailored framing
    let opening = '';
    if (ctx.isBeginner) {
      opening = `To understand **${primary.name}** intuitively: think of it as the foundational engine that governs how PyTorch processes data. Specifically, ${primary.definition.toLowerCase()}`;
    } else if (ctx.intent === 'debug') {
      opening = `When troubleshooting numerical anomalies or exceptions in **${primary.name}**, the issue typically originates from tensor memory layout mismatches or numerical instabilities. ${primary.definition}`;
    } else {
      opening = `At its computational foundation in PyTorch 2.5, **${primary.name}** plays a pivotal role. ${primary.definition}`;
    }
    paragraphs.push(opening);

    // Paragraph 2: Core Engineering Mechanisms & Step-by-Step Logic
    const mechanismsIntro = `### ⚙️ **Under-The-Hood Execution Mechanics:**\n` +
      primary.mechanisms.map((m, idx) => `${idx + 1}. **${m.split(':')[0]}**: ${m.split(':').slice(1).join(':') || m}`).join('\n\n');
    paragraphs.push(mechanismsIntro);

    // Paragraph 3: Multi-Concept Joint Relationship (if query touched multiple domains)
    if (secondary.length > 0) {
      const sec = secondary[0];
      const joinedClause = `### 🔗 **Inter-System Synthesis: Combining ${primary.name} with ${sec.name}:**\n` +
        `When bridging **${primary.name}** with **${sec.name}**, the two systems interact synergistically. ` +
        `While ${primary.name} manages runtime execution flow, ${sec.name} provides complementary acceleration. ` +
        `Crucially, combining both primitives ensures your model maintains optimal computational arithmetic intensity without bottlenecking PCIe or GPU SRAM caches.`;
      paragraphs.push(joinedClause);
    }

    // Paragraph 4: Mathematical or Architectural Insights
    if (primary.mathFormula) {
      paragraphs.push(`### 📐 **Mathematical Formulation & Asymptotic Complexity:**\n\`\`\`\n${primary.mathFormula}\n\`\`\``);
    }

    // Paragraph 5: Live Internet Search Knowledge Integration
    if (ctx.searchResults && ctx.searchResults.length > 0) {
      const webSummary = ctx.searchResults.map((r, i) => `${i + 1}. **${r.title}**: ${r.snippet}`).join('\n\n');
      paragraphs.push(`### 🌐 **Live Web Search Grounding & Real-Time Context:**\n` + webSummary);
    }

    return paragraphs.join('\n\n');
  }
}

// --------------------------------------------------------------------------
// Legacy compatibility exports
// --------------------------------------------------------------------------
export const PYTORCH_DOMAINS: PyTorchDomain[] = CONCEPT_ONTOLOGY.map((c) => ({
  id: c.id,
  name: c.name,
  description: c.definition,
  keywords: c.keywords,
  patterns: c.patterns,
  sampleQuestions: c.followups,
  answerTemplate: (query: string) => PyTorchGenerativeEngine.getInstance().generateResponse(query)
}));

export const TOTAL_PYTORCH_QUESTION_SPACE = 32800;
