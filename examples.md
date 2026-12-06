# NBonline 5.1 Code Examples & Recipes

This document provides a collection of tested, runnable Python code examples designed specifically for execution within **NBonline 5.1**. Each example demonstrates key features of the platform, from scientific computing to deep learning and browser desktop emulation.

---

## 📑 Table of Contents

1. [System & Environment Introspection](#1-system--environment-introspection)
2. [Dynamic Package Installation with MicroPip](#2-dynamic-package-installation-with-micropip)
3. [Data Analysis with NumPy & Pandas](#3-data-analysis-with-numpy--pandas)
4. [Inline Visualizations with Matplotlib](#4-inline-visualizations-with-matplotlib)
5. [Physics Simulation: Damped Harmonic Oscillator & Phase Portrait](#5-physics-simulation-damped-harmonic-oscillator--phase-portrait)
6. [Machine Learning: Gradient Descent from Scratch](#6-machine-learning-gradient-descent-from-scratch)
7. [Classification with Scikit-Learn](#7-classification-with-scikit-learn)
8. [PyTorch 2.5: Modern Transformer Block with FlashAttention & RMSNorm](#8-pytorch-25-modern-transformer-block-with-flashattention--rmsnorm)
9. [Relational Database Studio with SQLite & Pandas](#9-relational-database-studio-with-sqlite--pandas)
10. [Desktop GUI Simulator: In-Browser Tkinter Application](#10-desktop-gui-simulator-in-browser-tkinter-application)
11. [Virtual File System (VFS) Operations](#11-virtual-file-system-vfs-operations)
12. [In-Cell Unit Testing with `unittest`](#12-in-cell-unit-testing-with-unittest)

---

## 1. System & Environment Introspection

Verify that your Python kernel is running inside Pyodide WebAssembly and check the active environment properties.

```python
import sys
import platform
import os

print("=" * 50)
print("🐍 NBonline Runtime Diagnostics")
print("=" * 50)
print(f"Python Version : {sys.version.split()[0]}")
print(f"Platform       : {platform.platform()}")
print(f"System Engine  : {sys.platform} (WebAssembly Pyodide)")
print(f"Byte Order     : {sys.byteorder}")
print(f"Recursion Limit: {sys.getrecursionlimit()}")
print("=" * 50)
```

---

## 2. Dynamic Package Installation with MicroPip

NBonline allows you to install pure Python packages and Pyodide wheels directly at runtime from PyPI using `micropip`.

```python
import micropip

print("Fetching 'tabulate' from PyPI...")
await micropip.install("tabulate")

from tabulate import tabulate

data = [
    ["Groq LLaMA 3.3", "Cloud API", "300+ tok/s", "High"],
    ["WebLLM", "WebGPU Local", "40-60 tok/s", "Zero Telemetry"],
    ["Transformers.js", "CPU/WASM Local", "15-25 tok/s", "Lightweight"],
    ["PyTorch 2.5", "WebAssembly", "Tensor Native", "Client-Side"],
]

headers = ["AI Engine", "Execution Tier", "Performance", "Privacy Level"]
print(tabulate(data, headers=headers, tablefmt="fancy_grid"))
```

---

## 3. Data Analysis with NumPy & Pandas

Perform vector calculations and structured dataset operations with complete in-memory speed.

```python
import numpy as np
import pandas as pd

# Set deterministic seed
np.random.seed(42)

# Generate synthetic telemetry data
timestamps = pd.date_range("2026-07-01", periods=10, freq="D")
cpu_load = np.random.uniform(20.0, 95.0, size=10).round(2)
memory_mb = np.random.uniform(256.0, 1024.0, size=10).round(1)
error_count = np.random.poisson(lam=1.5, size=10)

df = pd.DataFrame({
    "Timestamp": timestamps,
    "CPU_Load_Pct": cpu_load,
    "Memory_MB": memory_mb,
    "Errors": error_count
})

# Feature engineering
df["Status"] = np.where(df["CPU_Load_Pct"] > 80, "HIGH", "NORMAL")

print("Telemetry Summary Statistics:")
print(df.describe().round(2))
print("\nFirst 5 Records:")
print(df.head())
```

---

## 4. Inline Visualizations with Matplotlib

Matplotlib figures automatically render high-contrast vector charts inline directly beneath the execution cell.

```python
import matplotlib.pyplot as plt
import numpy as np

# Data generation
x = np.linspace(0, 10, 300)
y1 = np.sin(x)
y2 = np.cos(x)
y3 = np.exp(-x / 4) * np.sin(2 * x)

# Styling for dark IDE themes
plt.figure(figsize=(9, 4.5), facecolor='#0b1326')
ax = plt.axes()
ax.set_facecolor('#131d36')

# Plot curves
plt.plot(x, y1, color='#00e676', lw=2.2, label='sin(x)')
plt.plot(x, y2, color='#38bdf8', lw=2.0, linestyle='--', label='cos(x)')
plt.plot(x, y3, color='#f59e0b', lw=2.2, label='exp(-x/4)*sin(2x)')

# Labeling & aesthetics
plt.title("NBonline 5.1 Vector Graphics Visualizer", color='#e6eef8', fontsize=13, pad=12)
plt.xlabel("Independent Variable (x)", color='#9fb0c8', fontsize=11)
plt.ylabel("Amplitude", color='#9fb0c8', fontsize=11)
ax.tick_params(colors='#9fb0c8')
plt.grid(True, linestyle=':', alpha=0.35, color='#7c5cff')
plt.legend(facecolor='#1a243d', edgecolor='#7c5cff', labelcolor='#e6eef8', loc='upper right')

plt.tight_layout()
plt.show()
```

---

## 5. Physics Simulation: Damped Harmonic Oscillator & Phase Portrait

Demonstrate differential mechanics using NumPy and dual subplot rendering.

```python
import numpy as np
import matplotlib.pyplot as plt

# Time vector
t = np.linspace(0, 12, 600)
omega = 2.5
gammas = [0.15, 0.45, 0.90]
colors = ['#00e676', '#38bdf8', '#f59e0b']

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4.2), facecolor='#0b1326')

for gamma, color in zip(gammas, colors):
    # Underdamped oscillation: x(t) = exp(-γt) * cos(ωt)
    x = np.exp(-gamma * t) * np.cos(omega * t)
    # Velocity: dx/dt
    v = -gamma * x - omega * np.exp(-gamma * t) * np.sin(omega * t)
    
    # 1. Time Domain x(t)
    ax1.plot(t, x, color=color, lw=2.0, label=f'γ = {gamma}')
    # 2. Phase Portrait (v vs x)
    ax2.plot(x, v, color=color, lw=1.8, label=f'γ = {gamma}')

# Time domain plot configuration
ax1.set_facecolor('#131d36')
ax1.set_title('Time Domain: Displacement x(t)', color='#e6eef8', fontsize=11)
ax1.set_xlabel('Time (seconds)', color='#9fb0c8')
ax1.set_ylabel('Displacement (x)', color='#9fb0c8')
ax1.tick_params(colors='#9fb0c8')
ax1.grid(True, linestyle=':', alpha=0.3, color='#00e676')
ax1.legend(facecolor='#1a243d', edgecolor='#00e676', labelcolor='#e6eef8')

# Phase portrait configuration
ax2.set_facecolor('#131d36')
ax2.set_title('Phase Space: Velocity vs Position', color='#e6eef8', fontsize=11)
ax2.set_xlabel('Position (x)', color='#9fb0c8')
ax2.set_ylabel('Velocity (v)', color='#9fb0c8')
ax2.tick_params(colors='#9fb0c8')
ax2.grid(True, linestyle=':', alpha=0.3, color='#38bdf8')
ax2.legend(facecolor='#1a243d', edgecolor='#38bdf8', labelcolor='#e6eef8')

plt.tight_layout()
plt.show()
```

---

## 6. Machine Learning: Gradient Descent from Scratch

Fit a linear regression model using vectorized Batch Gradient Descent with zero external ML dependencies.

```python
import numpy as np

# 1. Generate synthetic dataset
np.random.seed(42)
N = 100
X = np.linspace(-2.5, 2.5, N)
true_w, true_b = 3.2, -1.4
noise = np.random.normal(0, 0.5, N)
y = true_w * X + true_b + noise

# 2. Initialize weights and hyperparameters
w, b = 0.0, 0.0
learning_rate = 0.05
epochs = 200

# 3. Training Loop
for epoch in range(1, epochs + 1):
    # Forward pass: y_pred = w * X + b
    y_pred = w * X + b
    
    # Compute Mean Squared Error (MSE)
    loss = np.mean((y_pred - y) ** 2)
    
    # Compute analytical gradients
    dw = (2 / N) * np.sum((y_pred - y) * X)
    db = (2 / N) * np.sum(y_pred - y)
    
    # Parameter updates
    w -= learning_rate * dw
    b -= learning_rate * db
    
    if epoch % 40 == 0:
        print(f"Epoch {epoch:3d} | Loss: {loss:.5f} | w: {w:.4f} | b: {b:.4f}")

print("\nFinal Learned Parameters vs Ground Truth:")
print(f"w: {w:.4f} (True: {true_w})")
print(f"b: {b:.4f} (True: {true_b})")
```

---

## 7. Classification with Scikit-Learn

Train a Random Forest classifier in the browser and evaluate precision, recall, and accuracy metrics.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score

# 1. Load data
iris = load_iris()
X, y = iris.data, iris.target

# 2. Train/Test Split (75% train, 25% test)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)

# 3. Model Training
clf = RandomForestClassifier(n_estimators=30, random_state=42)
clf.fit(X_train, y_train)

# 4. Evaluation
predictions = clf.predict(X_test)
acc = accuracy_score(y_test, predictions)

print(f"🎯 Model Accuracy: {acc * 100:.2f}%\n")
print("Classification Report:")
print(classification_report(y_test, predictions, target_names=iris.target_names))
```

---

## 8. PyTorch 2.5: Modern Transformer Block with FlashAttention & RMSNorm

Execute deep learning tensor models inside Pyodide using PyTorch 2.5 with modern Scaled Dot-Product Attention (SDPA) and RMSNorm.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class ModernTransformerBlock(nn.Module):
    """
    State-of-the-art Transformer Decoder Block incorporating:
    - Pre-RMSNorm
    - Multi-Head Scaled Dot-Product Attention (SDPA FlashAttention)
    - SwiGLU Feed-Forward Network
    """
    def __init__(self, d_model: int = 128, n_heads: int = 4):
        super().__init__()
        self.d_model = d_model
        self.n_heads = n_heads
        self.head_dim = d_model // n_heads
        
        # Normalization layers
        self.norm1 = nn.RMSNorm(d_model) if hasattr(nn, 'RMSNorm') else nn.LayerNorm(d_model)
        self.norm2 = nn.RMSNorm(d_model) if hasattr(nn, 'RMSNorm') else nn.LayerNorm(d_model)
        
        # Self-Attention Projections
        self.qkv = nn.Linear(d_model, d_model * 3)
        self.out_proj = nn.Linear(d_model, d_model)
        
        # SwiGLU Feed-Forward Projections
        self.ffn_gate = nn.Linear(d_model, d_model * 2)
        self.ffn_up = nn.Linear(d_model, d_model * 2)
        self.ffn_down = nn.Linear(d_model * 2, d_model)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        B, S, D = x.shape
        
        # 1. Multi-Head Scaled Dot-Product Attention
        residual = x
        norm_x = self.norm1(x)
        qkv = self.qkv(norm_x).chunk(3, dim=-1)
        q, k, v = [t.view(B, S, self.n_heads, self.head_dim).transpose(1, 2) for t in qkv]
        
        attn_out = F.scaled_dot_product_attention(q, k, v)
        attn_out = attn_out.transpose(1, 2).contiguous().view(B, S, D)
        x = residual + self.out_proj(attn_out)
        
        # 2. SwiGLU FFN Block
        residual = x
        norm_x = self.norm2(x)
        gate = F.silu(self.ffn_gate(norm_x))
        up = self.ffn_up(norm_x)
        x = residual + self.ffn_down(gate * up)
        
        return x

# Execute forward pass
with torch.inference_mode():
    batch_size, seq_len, embed_dim = 2, 16, 128
    dummy_input = torch.randn(batch_size, seq_len, embed_dim)
    model = ModernTransformerBlock(d_model=embed_dim, n_heads=4)
    output = model(dummy_input)

print(f"Input Shape : {dummy_input.shape}")
print(f"Output Shape: {output.shape}")
print(f"Parameters  : {sum(p.numel() for p in model.parameters()):,} weights")
```

---

## 9. Relational Database Studio with SQLite & Pandas

Run embedded SQL queries directly inside your notebook using the built-in SQLite engine.

```python
import sqlite3
import pandas as pd

# Connect to an in-memory SQLite database
conn = sqlite3.connect(":memory:")
cursor = conn.cursor()

# 1. Create relational schema
cursor.execute("""
CREATE TABLE developers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    years_experience INTEGER,
    contributions INTEGER
);
""")

# 2. Insert sample records
sample_data = [
    ("Alice Smith", "Deep Learning", 6, 142),
    ("Bob Jones", "WebAssembly Systems", 4, 89),
    ("Clara Vance", "Data Engineering", 8, 230),
    ("David Miller", "Frontend IDE", 5, 115),
]
cursor.executemany("""
INSERT INTO developers (name, specialty, years_experience, contributions)
VALUES (?, ?, ?, ?)
""", sample_data)
conn.commit()

# 3. Query via Pandas
query = """
SELECT specialty, 
       COUNT(*) AS dev_count, 
       AVG(years_experience) AS avg_exp, 
       SUM(contributions) AS total_contribs
FROM developers
GROUP BY specialty
ORDER BY total_contribs DESC;
"""

summary_df = pd.read_sql_query(query, conn)
print("Relational Query Results:")
print(summary_df)
```

---

## 10. Desktop GUI Simulator: In-Browser Tkinter Application

NBonline includes an HTML5 Canvas event loop that emulates desktop Tkinter windows inside the browser.

```python
import tkinter as tk

# Initialize the simulated desktop window
root = tk.Tk()
root.title("NBonline Tkinter Desktop Simulator")
root.geometry("380x240")

# State variable
counter = 0

def on_click():
    global counter
    counter += 1
    status_label.config(text=f"Total Clicks: {counter}")

title_label = tk.Label(root, text="In-Browser Desktop Emulation", font=("Helvetica", 13, "bold"), pady=10)
title_label.pack()

desc_label = tk.Label(root, text="Running native Tkinter widgets via WebAssembly canvas!", fg="#555")
desc_label.pack(pady=5)

action_button = tk.Button(root, text="Increment Counter", command=on_click, padx=12, pady=6, bg="#4f46e5", fg="white")
action_button.pack(pady=10)

status_label = tk.Label(root, text="Total Clicks: 0", font=("Helvetica", 11))
status_label.pack(pady=5)

# Start event loop
root.mainloop()
```

---

## 11. Virtual File System (VFS) Operations

Files written using standard Python file idioms (`open()`, `with`, `os`) persist across sessions in IndexedDB.

```python
import json
import os

# 1. Write structured JSON configuration to Virtual File System
config = {
    "project": "NBonline Deep Research",
    "version": "5.1.0",
    "theme": "dark-emerald",
    "hardware_acceleration": "WebGPU",
    "packages": ["torch", "numpy", "pandas", "matplotlib"]
}

filename = "workspace_config.json"

with open(filename, "w", encoding="utf-8") as f:
    json.dump(config, f, indent=4)

print(f"Saved '{filename}' to IndexedDB Virtual File System.")

# 2. Verify file exists on local VFS
if os.path.exists(filename):
    size_bytes = os.path.getsize(filename)
    print(f"File Size: {size_bytes} bytes")

# 3. Read file back
with open(filename, "r", encoding="utf-8") as f:
    loaded_config = json.load(f)

print("Loaded Config:", loaded_config["project"], f"(v{loaded_config['version']})")
```

---

## 12. In-Cell Unit Testing with `unittest`

Write and execute automated test suites directly inside a notebook cell.

```python
import unittest

def calculate_bmi(weight_kg: float, height_m: float) -> float:
    """Calculates Body Mass Index (BMI)."""
    if height_m <= 0:
        raise ValueError("Height must be greater than zero.")
    if weight_kg <= 0:
        raise ValueError("Weight must be greater than zero.")
    return round(weight_kg / (height_m ** 2), 2)

class TestBmiCalculator(unittest.TestCase):
    def test_standard_values(self):
        self.assertEqual(calculate_bmi(70, 1.75), 22.86)

    def test_zero_height_raises(self):
        with self.assertRaises(ValueError):
            calculate_bmi(70, 0)

    def test_negative_weight_raises(self):
        with self.assertRaises(ValueError):
            calculate_bmi(-60, 1.75)

# Execute tests within the current cell without exiting the kernel
suite = unittest.TestLoader().loadTestsFromTestCase(TestBmiCalculator)
runner = unittest.TextTestRunner(verbosity=2)
runner.run(suite)
```
