import { NotebookCell } from '../types';

export interface NotebookTemplate {
  id: string;
  title: string;
  badge: string;
  category: 'Physics' | 'Machine Learning' | 'Data Science' | 'Finance' | 'Quantum' | 'Graphics';
  description: string;
  cells: NotebookCell[];
}

export const NOTEBOOK_TEMPLATES: NotebookTemplate[] = [
  {
    id: 'terminal-colors-rich',
    title: 'Python Terminal Colors & Rich Text Studio',
    badge: 'Styling',
    category: 'Graphics',
    description: 'Interactive demonstration of Colorama, Termcolor, Rich formatting, and ANSI escape sequences.',
    cells: [
      {
        id: 'cell_col_1',
        type: 'markdown',
        content: '# 🌈 Python Color Libraries & Terminal Styling in NBonline\n\nNBonline has full, out-of-the-box support for printing colored and styled text using popular Python libraries:\n- **Colorama** (`Fore`, `Back`, `Style`)\n- **Termcolor** (`colored`, `cprint`)\n- **Rich** (`from rich import print`, `Console`)\n- **Crayons** (`crayons.red`, `crayons.cyan`)\n- **Native ANSI codes** (16 colors, 256 colors, and 24-bit TrueColor RGB)',
      },
      {
        id: 'cell_col_2',
        type: 'code',
        content: `from colorama import Fore, Back, Style, init
init()

print(f"{Fore.GREEN}{Style.BRIGHT}✔ Colorama is active and working in Notebook 5.1!{Style.RESET_ALL}")
print(f"{Fore.CYAN}Cyan foreground {Fore.YELLOW}Yellow foreground {Fore.MAGENTA}Magenta foreground")
print(f"{Back.RED}{Fore.WHITE} White on Red {Back.BLUE}{Fore.YELLOW} Yellow on Blue {Style.RESET_ALL}")`,
        executionCount: 1,
      },
      {
        id: 'cell_col_3',
        type: 'code',
        content: `from termcolor import colored, cprint

cprint("🚀 System launched with termcolor!", "green", attrs=["bold"])
cprint("⚠️ Warning with dark background", "yellow", "on_grey")
print(colored("✦ Underlined cyan terminal output", "cyan", attrs=["underline"]))`,
        executionCount: 2,
      },
      {
        id: 'cell_col_4',
        type: 'code',
        content: `from rich import print

print("[bold green]Online:[/bold green] Pyodide WebAssembly runtime connected")
print("[bold red]Error Handler:[/bold red] [dim]Zero fatal exceptions reported[/dim]")
print("[bold cyan on black]  ⚡ TRUECOLOR SPECTRUM  [/bold cyan on black]")

# 24-bit TrueColor RGB Rainbow
for i in range(0, 360, 20):
    import math
    rad = math.radians(i)
    r = int((math.sin(rad) + 1) * 127.5)
    g = int((math.sin(rad + 2.094) + 1) * 127.5)
    b = int((math.sin(rad + 4.188) + 1) * 127.5)
    print(f"\\033[38;2;{r};{g};{b}m██\\033[0m", end="")
print()`,
        executionCount: 3,
      },
    ],
  },
  {
    id: 'harmonic-physics',
    title: 'Harmonic Wave & Oscillator Visualizer',
    badge: 'Physics',
    category: 'Physics',
    description: 'Damped harmonic oscillations, phase portraits, and multi-curve Matplotlib visualization.',
    cells: [
      {
        id: 'cell_harm_1',
        type: 'markdown',
        content: '# 🌊 Harmonic Waves & Damped Oscillation Visualizer\nThis notebook computes differential equations for a damped harmonic oscillator:\n$$ m\\frac{d^2x}{dt^2} + \\gamma \\frac{dx}{dt} + kx = 0 $$\nUsing **NumPy** and **Matplotlib** directly inside Pyodide WebAssembly.',
      },
      {
        id: 'cell_harm_2',
        type: 'code',
        content: `import numpy as np
import matplotlib.pyplot as plt

# Parameter definitions
t = np.linspace(0, 12, 500)
omega = 2.5
gammas = [0.15, 0.45, 0.9]
colors = ['#00e676', '#00b0ff', '#f59e0b']

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.5, 4.0), facecolor='#06140d')

for gamma, color in zip(gammas, colors):
    # Underdamped solution x(t) = exp(-gamma*t) * cos(omega*t)
    x = np.exp(-gamma * t) * np.cos(omega * t)
    v = -gamma * x - omega * np.exp(-gamma * t) * np.sin(omega * t)
    
    # 1. Position vs Time
    ax1.plot(t, x, color=color, lw=2.0, label=f'γ = {gamma}')
    # 2. Phase Space (v vs x)
    ax2.plot(x, v, color=color, lw=1.8, label=f'γ = {gamma}')

# Style Plot 1
ax1.set_facecolor('#091f14')
ax1.set_title('Time Domain x(t)', color='#ECFDF5', fontsize=11, pad=10)
ax1.set_xlabel('Time (s)', color='#a7f3d0')
ax1.set_ylabel('Displacement', color='#a7f3d0')
ax1.tick_params(colors='#34d399')
ax1.grid(True, linestyle=':', alpha=0.3, color='#00e676')
ax1.legend(facecolor='#06140d', edgecolor='#00e676', labelcolor='#ECFDF5')

# Style Plot 2 (Phase Space)
ax2.set_facecolor('#091f14')
ax2.set_title('Phase Portrait (Velocity vs Position)', color='#ECFDF5', fontsize=11, pad=10)
ax2.set_xlabel('Position x', color='#a7f3d0')
ax2.set_ylabel('Velocity v', color='#a7f3d0')
ax2.tick_params(colors='#34d399')
ax2.grid(True, linestyle=':', alpha=0.3, color='#00e676')
ax2.legend(facecolor='#06140d', edgecolor='#00e676', labelcolor='#ECFDF5')

plt.tight_layout()
plt.show()`,
      },
    ],
  },
  {
    id: 'machine-learning-sgd',
    title: 'Linear Regression & Gradient Descent from Scratch',
    badge: 'Machine Learning',
    category: 'Machine Learning',
    description: 'Vectorized Stochastic Gradient Descent, Mean Squared Error loss tracking, and line fitting.',
    cells: [
      {
        id: 'cell_ml_1',
        type: 'markdown',
        content: '# 🤖 Linear Regression & Gradient Descent from Scratch\nImplementing vectorized Batch Gradient Descent using **NumPy** to fit a linear model $y = wx + b$ and minimize MSE loss.',
      },
      {
        id: 'cell_ml_2',
        type: 'code',
        content: `import numpy as np
import matplotlib.pyplot as plt

np.random.seed(42)

# Generate synthetic dataset with Gaussian noise
N = 80
X = np.linspace(-3, 3, N)
true_w, true_b = 2.4, -0.8
y = true_w * X + true_b + np.random.normal(0, 0.7, N)

# Initialize parameters
w, b = 0.0, 0.0
lr = 0.05
epochs = 120
losses = []

for epoch in range(epochs):
    y_pred = w * X + b
    loss = np.mean((y_pred - y) ** 2)
    losses.append(loss)
    
    # Compute gradients
    dw = 2 * np.mean((y_pred - y) * X)
    db = 2 * np.mean(y_pred - y)
    
    # Update weights
    w -= lr * dw
    b -= lr * db

print(f"✨ Trained in {epochs} epochs:")
print(f"   - Fitted w: {w:.4f} (True: {true_w})")
print(f"   - Fitted b: {b:.4f} (True: {true_b})")
print(f"   - Final Loss: {losses[-1]:.5f}")

# Plot fitted regression line and loss decay
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.5, 3.8), facecolor='#06140d')

ax1.set_facecolor('#091f14')
ax1.scatter(X, y, color='#00b0ff', alpha=0.75, s=35, label='Data Samples')
ax1.plot(X, w * X + b, color='#00e676', lw=2.5, label=f'Fit: y={w:.2f}x+{b:.2f}')
ax1.set_title('Fitted Linear Model', color='#ECFDF5', fontsize=11, pad=10)
ax1.tick_params(colors='#34d399')
ax1.grid(True, linestyle=':', alpha=0.3, color='#00e676')
ax1.legend(facecolor='#06140d', edgecolor='#00e676', labelcolor='#ECFDF5')

ax2.set_facecolor('#091f14')
ax2.plot(range(epochs), losses, color='#f59e0b', lw=2.2)
ax2.set_title('MSE Loss Curve vs Epochs', color='#ECFDF5', fontsize=11, pad=10)
ax2.set_xlabel('Epoch', color='#a7f3d0')
ax2.set_ylabel('Loss (MSE)', color='#a7f3d0')
ax2.tick_params(colors='#34d399')
ax2.grid(True, linestyle=':', alpha=0.3, color='#00e676')

plt.tight_layout()
plt.show()`,
      },
    ],
  },
  {
    id: 'pandas-analytics',
    title: 'Data Science & DataFrame Analytics',
    badge: 'Data Science',
    category: 'Data Science',
    description: 'Pandas dataset exploration, groupby aggregations, percentiles, and statistical distribution.',
    cells: [
      {
        id: 'cell_ds_1',
        type: 'markdown',
        content: '# 📊 High-Performance Data Analysis\nSimulating an e-commerce transactional dataset, executing groupby aggregations, summary statistics, and categorical breakdown.',
      },
      {
        id: 'cell_ds_2',
        type: 'code',
        content: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

np.random.seed(101)
n_rows = 500

categories = ['Electronics', 'Books', 'Home & Kitchen', 'Apparel', 'Automotive']
regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America']

data = {
    'TransactionID': [f"TX-{1000+i}" for i in range(n_rows)],
    'Category': np.random.choice(categories, n_rows, p=[0.3, 0.2, 0.2, 0.2, 0.1]),
    'Region': np.random.choice(regions, n_rows),
    'OrderAmount': np.round(np.random.exponential(scale=75, size=n_rows) + 12, 2),
    'Units': np.random.randint(1, 6, n_rows),
    'CustomerRating': np.random.choice([3, 4, 5], n_rows, p=[0.15, 0.45, 0.40])
}

df = pd.DataFrame(data)
df['TotalRevenue'] = df['OrderAmount'] * df['Units']

print("📋 Top 5 Transactions Preview:")
print(df.head(5).to_string(index=False))

print("\\n📈 Category Performance Summary:")
summary = df.groupby('Category').agg(
    TotalSales=('TotalRevenue', 'sum'),
    AvgOrder=('OrderAmount', 'mean'),
    TotalOrders=('TransactionID', 'count'),
    AvgRating=('CustomerRating', 'mean')
).round(2).sort_values(by='TotalSales', ascending=False)
print(summary.to_string())

# Visualize Category Revenue Distribution
plt.figure(figsize=(8.5, 3.8), facecolor='#06140d')
ax = plt.axes()
ax.set_facecolor('#091f14')

cats = summary.index
sales = summary['TotalSales']

bars = ax.barh(cats, sales, color='#00e676', edgecolor='#00b0ff', height=0.55)
ax.set_title('Total Revenue by Product Category ($)', color='#ECFDF5', fontsize=12, pad=12)
ax.set_xlabel('Revenue ($ USD)', color='#a7f3d0')
ax.tick_params(colors='#34d399')
ax.grid(True, axis='x', linestyle=':', alpha=0.3, color='#00e676')

for bar in bars:
    w = bar.get_width()
    ax.text(w + 200, bar.get_y() + 0.15, f"\${w:,.0f}", color='#ECFDF5', fontweight='bold', fontsize=9)

plt.tight_layout()
plt.show()`,
      },
    ],
  },
  {
    id: 'monte-carlo-finance',
    title: 'Financial Monte Carlo Simulation',
    badge: 'Finance',
    category: 'Finance',
    description: 'Geometric Brownian Motion (GBM) stock price forecasting with confidence intervals.',
    cells: [
      {
        id: 'cell_mc_1',
        type: 'markdown',
        content: '# 📈 Financial Portfolio & Monte Carlo Simulation\nModeling asset pricing trajectories via Geometric Brownian Motion:\n$$ S_t = S_0 \\exp\\left(\\left(\\mu - \\frac{\\sigma^2}{2}\\right)t + \\sigma W_t\\right) $$',
      },
      {
        id: 'cell_mc_2',
        type: 'code',
        content: `import numpy as np
import matplotlib.pyplot as plt

np.random.seed(42)

# Parameters
S0 = 150.0       # Initial Stock Price ($)
mu = 0.08        # Expected Annual Return (8%)
sigma = 0.22     # Annual Volatility (22%)
T = 1.0          # Time horizon: 1 year
steps = 252      # Trading days
dt = T / steps
num_simulations = 60

# Generate random normal increments
Z = np.random.normal(0, 1, (steps, num_simulations))
drift = (mu - 0.5 * sigma**2) * dt
diffusion = sigma * np.sqrt(dt) * Z

# Price paths
price_paths = np.zeros((steps + 1, num_simulations))
price_paths[0] = S0
price_paths[1:] = S0 * np.exp(np.cumsum(drift + diffusion, axis=0))

final_prices = price_paths[-1]
median_price = np.median(final_prices)
pct_5 = np.percentile(final_prices, 5)
pct_95 = np.percentile(final_prices, 95)

print(f"💰 Monte Carlo Results (S0 = \${S0}):")
print(f"   - Expected Median Final Price: \${median_price:.2f}")
print(f"   - 90% Confidence Interval: \${pct_5:.2f} — \${pct_95:.2f}")
print(f"   - Probability of Profit: {np.mean(final_prices > S0) * 100:.1f}%")

# Plot simulation paths
plt.figure(figsize=(9, 4.2), facecolor='#06140d')
ax = plt.axes()
ax.set_facecolor('#091f14')

for i in range(num_simulations):
    color = '#00e676' if final_prices[i] >= S0 else '#f43f5e'
    ax.plot(price_paths[:, i], color=color, alpha=0.35, lw=1.2)

ax.axhline(S0, color='#ffffff', linestyle='--', lw=1.5, label='Initial Price ($150)')
ax.plot(np.median(price_paths, axis=1), color='#38bdf8', lw=2.5, label=f'Median Path (\${median_price:.1f})')

ax.set_title(f'Monte Carlo Simulation: {num_simulations} Asset Price Trajectories', color='#ECFDF5', fontsize=12, pad=12)
ax.set_xlabel('Trading Day', color='#a7f3d0')
ax.set_ylabel('Asset Price ($)', color='#a7f3d0')
ax.tick_params(colors='#34d399')
ax.grid(True, linestyle=':', alpha=0.25, color='#00e676')
ax.legend(facecolor='#06140d', edgecolor='#00e676', labelcolor='#ECFDF5')
plt.tight_layout()
plt.show()`,
      },
    ],
  },
  {
    id: 'quantum-qubit',
    title: 'Quantum Qubit Superposition & Gate Simulator',
    badge: 'Quantum',
    category: 'Quantum',
    description: 'Quantum state vectors, Hadamard H-Gate, Pauli-X, Bloch sphere coordinates, and measurement probabilities.',
    cells: [
      {
        id: 'cell_q_1',
        type: 'markdown',
        content: '# ⚛️ Quantum Computing & Qubit Superposition\nSimulating single-qubit quantum states $|\\psi\\rangle = \\alpha |0\\rangle + \\beta |1\\rangle$ and quantum logic gates using unitary matrix transformations.',
      },
      {
        id: 'cell_q_2',
        type: 'code',
        content: `import numpy as np

# Standard basis states
ket_0 = np.array([1, 0], dtype=complex)
ket_1 = np.array([0, 1], dtype=complex)

# Standard quantum gates
H = (1 / np.sqrt(2)) * np.array([[1, 1], [1, -1]], dtype=complex) # Hadamard Gate
X = np.array([[0, 1], [1, 0]], dtype=complex)                       # Pauli-X (NOT Gate)
Z = np.array([[1, 0], [0, -1]], dtype=complex)                      # Pauli-Z (Phase Flip)

# 1. Apply Hadamard Gate to |0> to create equal superposition state (|0> + |1>)/sqrt(2)
psi = np.dot(H, ket_0)

# Compute probabilities |alpha|^2 and |beta|^2
prob_0 = np.abs(psi[0]) ** 2
prob_1 = np.abs(psi[1]) ** 2

print("✨ Quantum State Analysis:")
print(f"   - State Vector |ψ⟩ = {psi[0]:.3f}|0⟩ + {psi[1]:.3f}|1⟩")
print(f"   - P(Measure 0) = {prob_0 * 100:.1f}%")
print(f"   - P(Measure 1) = {prob_1 * 100:.1f}%")

# 2. Simulate 1000 quantum measurements
shots = 1000
measurements = np.random.choice([0, 1], size=shots, p=[prob_0, prob_1])
counts_0 = np.sum(measurements == 0)
counts_1 = np.sum(measurements == 1)

print(f"\\n🎯 Measurement Counts across {shots} shots:")
print(f"   |0⟩: {'█' * int(counts_0 / 25)} ({counts_0})")
print(f"   |1⟩: {'█' * int(counts_1 / 25)} ({counts_1})")`,
      },
    ],
  },
  {
    id: 'mandelbrot-fractal',
    title: 'Mandelbrot Fractal Matrix & ASCII Art',
    badge: 'Graphics',
    category: 'Graphics',
    description: 'Complex number iteration, Mandelbrot set computation, and visual rendering.',
    cells: [
      {
        id: 'cell_mb_1',
        type: 'markdown',
        content: '# 🌀 Mandelbrot Fractal Generator\nIterating $z_{n+1} = z_n^2 + c$ in the complex plane to render the famous Mandelbrot set.',
      },
      {
        id: 'cell_mb_2',
        type: 'code',
        content: `import numpy as np
import matplotlib.pyplot as plt

def compute_mandelbrot(h=300, w=400, max_iter=60):
    y, x = np.ogrid[-1.2:1.2:h*1j, -2.0:0.7:w*1j]
    c = x + 1j * y
    z = c.copy()
    divtime = max_iter + np.zeros(z.shape, dtype=int)

    for i in range(max_iter):
        z = z**2 + c
        diverged = z * np.conj(z) > 4
        div_now = diverged & (divtime == max_iter)
        divtime[div_now] = i
        z[diverged] = 2

    return divtime

img = compute_mandelbrot()

plt.figure(figsize=(8.5, 4.2), facecolor='#06140d')
plt.imshow(img, cmap='inferno', extent=[-2.0, 0.7, -1.2, 1.2])
plt.title('Mandelbrot Fractal (Pyodide Complex Math)', color='#ECFDF5', fontsize=12, pad=12)
plt.xlabel('Re(c)', color='#a7f3d0')
plt.ylabel('Im(c)', color='#a7f3d0')
plt.tick_params(colors='#34d399')
plt.colorbar(label='Iteration Depth')
plt.tight_layout()
plt.show()`,
      },
    ],
  },
];

export interface CodeSnippet {
  id: string;
  title: string;
  category: string;
  code: string;
}

export const CODE_SNIPPETS: CodeSnippet[] = [
  {
    id: 'interactive-input',
    title: 'Interactive Input: User Prompt & Output',
    category: 'Interactive',
    code: `# Interactive Inline Input Prompt Example
name = input("Enter your developer handle: ")
role = input("Enter your primary language (e.g. Python): ")

print(f"\\n✨ Welcome {name}! Your favorite language is {role}.")
print("Output cell logged your answers directly inside the notebook.")`,
  },
  {
    id: 'np-matrix',
    title: 'NumPy: Matrix Inversion & SVD',
    category: 'NumPy',
    code: 'import numpy as np\nA = np.random.rand(3, 3)\ninv_A = np.linalg.inv(A)\nU, S, V = np.linalg.svd(A)\nprint("Singular Values:", S)',
  },
  {
    id: 'plt-subplots',
    title: 'Matplotlib: Dual Subplot Figure',
    category: 'Matplotlib',
    code: 'import matplotlib.pyplot as plt\nimport numpy as np\n\nx = np.linspace(0, 10, 200)\nfig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8, 3))\nax1.plot(x, np.sin(x), "g-")\nax2.plot(x, np.cos(x), "b--")\nplt.tight_layout()\nplt.show()',
  },
  {
    id: 'pd-df',
    title: 'Pandas: DataFrame Quick Stats',
    category: 'Pandas',
    code: 'import pandas as pd\nimport numpy as np\n\ndf = pd.DataFrame(np.random.randn(10, 3), columns=["A", "B", "C"])\nprint(df.describe())',
  },
  {
    id: 'file-write',
    title: 'Filesystem: Write & Read Local File',
    category: 'File I/O',
    code: 'with open("output.txt", "w") as f:\n    f.write("Generated from Notebook 3.0!\\n")\n\nwith open("output.txt", "r") as f:\n    print(f.read())',
  },
  {
    id: 'sqlite-mem',
    title: 'SQLite3: In-Memory Database Query',
    category: 'Database',
    code: 'import sqlite3\n\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\ncur.execute("CREATE TABLE users (id INT, name TEXT, role TEXT)")\ncur.execute("INSERT INTO users VALUES (1, \'Alice\', \'Engineer\'), (2, \'Bob\', \'Scientist\')")\nconn.commit()\n\nfor row in cur.execute("SELECT * FROM users"):\n    print(row)',
  },
  {
    id: 'timeit-benchmark',
    title: 'Benchmark: Execution Timer',
    category: 'Utility',
    code: 'import time\n\nstart = time.perf_counter()\n# Computation\ntotal = sum(i**2 for i in range(1_000_000))\nelapsed = time.perf_counter() - start\nprint(f"Total: {total} in {elapsed*1000:.2f}ms")',
  },
];
