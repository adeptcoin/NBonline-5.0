# Chapter 12: Modules, Packages & Beyond

As your programs expand, organizing code across modular files and leveraging community libraries becomes essential.

---

## 📦 1. Modules and the `import` Statement

A **module** is simply a Python file (`.py`) containing definitions, functions, and statements. A **package** is a directory of modules.

### Importing Styles:
```python
# 1. Import entire module
import math
print(math.sqrt(144))

# 2. Import specific members
from math import pi, sin, cos
print(sin(pi / 2))

# 3. Import with an alias (industry standard for scientific libraries)
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
```

### The `if __name__ == "__main__":` Idiom
When a file is executed directly, Python sets `__name__` to `"__main__"`. When imported as a module, `__name__` is set to the file's module name:

```python
def compute_area(width: float, height: float) -> float:
    return width * height

# Only run when executed as a standalone script:
if __name__ == "__main__":
    print("Running self-test...")
    assert compute_area(5, 4) == 20
    print("All tests passed.")
```

---

## 💎 2. Standard Library Powerhouse Modules

Python comes with a rich standard library ("batteries included"):

### `math` & `random`:
```python
import math
import random

print("Hypotenuse:", math.hypot(3, 4)) # 5.0
print("Factorial :", math.factorial(6))  # 720

# Reproducible randomness
random.seed(42)
choices = ["PyTorch", "WebLLM", "Transformers.js"]
print("Random Choice:", random.choice(choices))
print("Random Uniform:", round(random.uniform(1.0, 10.0), 2))
```

### `collections`:
```python
from collections import Counter, defaultdict

# 1. Counter: counts frequencies instantly
votes = ["alpha", "beta", "alpha", "gamma", "alpha", "beta"]
tally = Counter(votes)
print("Vote Tally:", tally.most_common(2)) # [('alpha', 3), ('beta', 2)]

# 2. defaultdict: avoids KeyErrors when aggregating
grouped = defaultdict(list)
data_pairs = [("frontend", "React"), ("backend", "Pyodide"), ("frontend", "Tailwind")]

for role, tool in data_pairs:
    grouped[role].append(tool)

print("Grouped by Role:", dict(grouped))
```

### `functools.lru_cache`:
Memoize function calls to eliminate redundant computation:

```python
from functools import lru_cache

@lru_cache(maxsize=128)
def expensive_fib(n: int) -> int:
    if n < 2:
        return n
    return expensive_fib(n - 1) + expensive_fib(n - 2)

print("Fibonacci(40):", expensive_fib(40)) # Instantaneous!
```

---

## 🚀 3. Installing Packages in NBonline with MicroPip

To install any pure Python package or WebAssembly wheel inside NBonline:

```python
import micropip

# Install tabulate and rich
await micropip.install("rich")

from rich.console import Console
from rich.table import Table

console = Console()
table = Table(title="NBonline Ecosystem")

table.add_column("Tier", style="cyan")
table.add_column("Component", style="magenta")
table.add_column("Execution Target", style="green")

table.add_row("Runtime", "Pyodide 0.26+", "Browser WebAssembly")
table.add_row("Deep Learning", "PyTorch 2.5", "Client-Side Tensors")
table.add_row("Editor", "Monaco Editor", "HTML5 & TypeScript")

console.print(table)
```

---

## 🌐 4. Python Scientific & AI Stack Quick Reference

| Library | Primary Focus | Common Import Alias | Key Functions |
| :--- | :--- | :--- | :--- |
| **NumPy** | High-performance N-dimensional arrays | `import numpy as np` | `np.array`, `np.linspace`, `np.dot` |
| **Pandas** | Tabular data analysis and dataframes | `import pandas as pd` | `pd.read_csv`, `df.groupby`, `df.merge` |
| **Matplotlib** | Static, animated, and interactive plots | `import matplotlib.pyplot as plt`| `plt.plot`, `plt.scatter`, `plt.show` |
| **Scikit-Learn**| Classical machine learning algorithms | `from sklearn import ...` | `train_test_split`, `RandomForest` |
| **PyTorch** | Deep neural networks and tensor math | `import torch; import torch.nn as nn`| `torch.tensor`, `nn.Linear`, `optimizer.step` |

---

## 🎓 5. Graduation Capstone Challenge

Build a miniature end-to-end Machine Learning pipeline inside an NBonline Notebook cell:
1. Synthesize a noisy linear dataset ($y = 3x + 2 + \text{noise}$).
2. Perform an $80/20$ train/test split.
3. Compute the analytical ordinary least squares (OLS) linear regression weights using NumPy:
   $$w = \frac{\sum (X - \bar{X})(y - \bar{y})}{\sum (X - \bar{X})^2}, \quad b = \bar{y} - w\bar{X}$$
4. Evaluate Mean Absolute Error (MAE) on the test set.
5. Plot the data points and fitted regression line using Matplotlib.

<details>
<summary>👉 Click to view Capstone Solution</summary>

```python
import numpy as np
import matplotlib.pyplot as plt

# 1. Synthesize Dataset
np.random.seed(42)
N = 100
X = np.linspace(-5, 5, N)
y = 2.8 * X + 1.5 + np.random.normal(0, 1.2, N)

# 2. Train/Test Split (80/20)
indices = np.random.permutation(N)
split_idx = int(0.8 * N)
train_idx, test_idx = indices[:split_idx], indices[split_idx:]

X_train, y_train = X[train_idx], y[train_idx]
X_test, y_test = X[test_idx], y[test_idx]

# 3. OLS Estimation
X_mean = np.mean(X_train)
y_mean = np.mean(y_train)

w = np.sum((X_train - X_mean) * (y_train - y_mean)) / np.sum((X_train - X_mean) ** 2)
b = y_mean - w * X_mean

# 4. Evaluation on Test Set
y_pred = w * X_test + b
mae = np.mean(np.abs(y_pred - y_test))

print("🎯 Capstone Results:")
print(f"Fitted Model : y = {w:.3f}x + {b:.3f}")
print(f"Test Set MAE : {mae:.4f}")

# 5. Visualization
plt.figure(figsize=(8, 4.5), facecolor='#0b1326')
ax = plt.axes()
ax.set_facecolor('#131d36')

plt.scatter(X_train, y_train, color='#38bdf8', alpha=0.7, label='Train Data')
plt.scatter(X_test, y_test, color='#f59e0b', marker='s', label='Test Data')
plt.plot(X, w * X + b, color='#00e676', lw=2.5, label=f'Fit: y = {w:.2f}x + {b:.2f}')

plt.title("NBonline Capstone: Ordinary Least Squares Regression", color='#e6eef8', pad=12)
plt.xlabel("Input Feature (X)", color='#9fb0c8')
plt.ylabel("Target Value (y)", color='#9fb0c8')
ax.tick_params(colors='#9fb0c8')
plt.grid(True, linestyle=':', alpha=0.3, color='#7c5cff')
plt.legend(facecolor='#1a243d', edgecolor='#7c5cff', labelcolor='#e6eef8')

plt.tight_layout()
plt.show()
```
</details>

---

## 🏆 Congratulations!

You have completed the **Python Programming Fundamentals** course in NBonline! You now possess the tools to:
- Write modular, idiomatic Python code.
- Manage structured sequences, dictionaries, and file operations.
- Recover gracefully from exceptions.
- Implement object-oriented models.
- Install packages and perform numerical data science right inside your browser!

Explore more recipes in **[Code Examples](../examples.md)** or return to the **[Documentation Index](../README.md)**.
