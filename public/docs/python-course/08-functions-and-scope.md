# Chapter 08: Functions & Scope

Functions are self-contained blocks of reusable code designed to perform a specific task. They make code modular, testable, and maintainable.

---

## 🛠️ 1. Defining and Calling Functions

Use the `def` keyword followed by the function name, parameter list, and a colon:

```python
def greet_developer(name: str) -> str:
    """Returns a friendly greeting message."""
    return f"Welcome to NBonline, {name}!"

# Calling the function
message = greet_developer("Ada")
print(message)
```

> **Return Values:**  
> A function without an explicit `return` statement returns `None` by default.

---

## ⚙️ 2. Positional, Keyword, and Default Arguments

```python
def configure_server(host: str = "localhost", port: int = 8080, debug: bool = False):
    print(f"Starting server on {host}:{port} (Debug: {debug})")

# 1. Positional call
configure_server("127.0.0.1", 3000, True)

# 2. Keyword call (order doesn't matter)
configure_server(debug=True, port=9000, host="0.0.0.0")

# 3. Default fallback
configure_server()  # Uses localhost, 8080, False
```

### ⚠️ The Dangerous Mutable Default Argument Trap!
**Never** use a mutable object (like a list or dict) as a default argument, because the default object is instantiated once at function definition time and shared across calls:

```python
# ❌ INCORRECT:
def append_bad(item, target_list=[]):
    target_list.append(item)
    return target_list

# ✅ CORRECT IDIOM:
def append_good(item, target_list=None):
    if target_list is None:
        target_list = []
    target_list.append(item)
    return target_list

print(append_good("first"))   # ['first']
print(append_good("second"))  # ['second'] (Not contaminated!)
```

---

## 📦 3. Variable-Length Arguments: `*args` and `**kwargs`

When the number of arguments is unknown in advance:
- `*args`: Collects extra positional arguments into a **tuple**.
- `**kwargs`: Collects extra keyword arguments into a **dictionary**.

```python
def flexible_logger(level: str, *messages, **metadata):
    combined_msg = " ".join(str(m) for m in messages)
    print(f"[{level.upper()}] {combined_msg}")
    
    if metadata:
        meta_str = ", ".join(f"{k}={v}" for k, v in metadata.items())
        print(f"   ↳ Details: {meta_str}")

flexible_logger("info", "Kernel", "started", "successfully", runtime="Pyodide", pid=1024)
```

---

## ⚡ 4. Anonymous Lambda Functions

A **lambda** function is a small, inline anonymous function restricted to a single expression:

$$\mathbf{lambda} \quad \text{parameters}: \quad \text{expression}$$

```python
# Regular function
def square(x):
    return x ** 2

# Equivalent lambda
square_lambda = lambda x: x ** 2

print(square_lambda(6)) # 36

# Lambdas excel when passed as sorting keys:
models = [
    {"name": "Transformers.js", "latency_ms": 65},
    {"name": "WebLLM", "latency_ms": 25},
    {"name": "Groq LLaMA", "latency_ms": 5},
]

# Sort by latency ascending
models.sort(key=lambda m: m["latency_ms"])
for m in models:
    print(f"{m['name']:<16} : {m['latency_ms']} ms")
```

---

## 🌐 5. Variable Scope & The LEGB Rule

Python searches for variable names following the **LEGB** hierarchy:
1. **L**ocal: Inside the current function.
2. **E**nclosing: In any enclosing outer functions (closures).
3. **G**lobal: At the top level of the module / cell.
4. **B**uilt-in: In Python's built-in namespace (`print`, `len`, `range`).

```python
x = "Global X"

def outer():
    x = "Enclosing X"
    
    def inner():
        x = "Local X"
        print("Inner sees:", x)
        
    inner()
    print("Outer sees:", x)

outer()
print("Module sees:", x)
```

### Modifying Outer Variables: `global` and `nonlocal`
```python
counter = 0

def increment_global():
    global counter
    counter += 1

increment_global()
print("Global Counter:", counter) # 1
```

---

## 🎯 6. Hands-On Exercises

### Exercise 8.1: Statistical Summary Function
Write a function `compute_stats(*numbers)` that takes an arbitrary number of float/int arguments and returns a dictionary with:
- `mean`
- `min`
- `max`
- `count`

Raise a `ValueError` if no numbers are provided.

<details>
<summary>👉 Click to view Solution</summary>

```python
def compute_stats(*numbers: float) -> dict:
    if not numbers:
        raise ValueError("At least one number must be supplied.")
    
    total = sum(numbers)
    n = len(numbers)
    return {
        "count": n,
        "mean": round(total / n, 2),
        "min": min(numbers),
        "max": max(numbers)
    }

print(compute_stats(10, 25, 45, 90, 80))
```
</details>

---

### Exercise 8.2: Memoized Factorial
Write a recursive function `factorial(n)` that calculates $n!$ ($n \times (n-1) \times \dots \times 1$).

<details>
<summary>👉 Click to view Solution</summary>

```python
def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("Factorial is not defined for negative numbers.")
    if n in (0, 1):
        return 1
    return n * factorial(n - 1)

for num in [0, 1, 5, 7]:
    print(f"{num}! = {factorial(num)}")
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 09: Strings & Text Manipulation](09-strings-and-text-manipulation.md)** to master string transformations, formatting, and regular expressions.
