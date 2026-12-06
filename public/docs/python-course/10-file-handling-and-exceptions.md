# Chapter 10: File Handling & Exceptions

Programs must interact with external data files and anticipate unexpected runtime anomalies without crashing.

---

## 📁 1. File Handling in NBonline's Virtual File System

Inside **NBonline**, Python's file operations interact directly with the in-browser **Virtual File System (VFS)**. Any file you write using standard Python functions is automatically saved into local browser IndexedDB storage and persists across sessions.

### File Modes in `open(filename, mode)`:
- `'r'`: Read (default). Raises `FileNotFoundError` if missing.
- `'w'`: Write. Overwrites existing file or creates new file.
- `'a'`: Append. Adds content to the end of the file.
- `'rb'` / `'wb'`: Binary read / binary write.

### Always Use the `with` Statement (Context Manager):
The `with` statement ensures the file stream is flushed and closed properly, even if errors occur:

```python
# Writing to a file
with open("workspace_notes.txt", "w", encoding="utf-8") as file:
    file.write("NBonline 5.1 Virtual File System\n")
    file.write("Persistent IndexedDB storage active.\n")

# Reading from the file
with open("workspace_notes.txt", "r", encoding="utf-8") as file:
    content = file.read()
    print("File Content:\n" + content)
```

Iterating line-by-line (memory-efficient for large files):

```python
with open("workspace_notes.txt", "r", encoding="utf-8") as file:
    for line_num, line in enumerate(file, start=1):
        print(f"Line {line_num}: {line.strip()}")
```

---

## 📊 2. Working with JSON and CSV Data

### Structured JSON:
```python
import json

app_state = {
    "theme": "dark-emerald",
    "recent_files": ["main.py", "analysis.ipynb"],
    "zoom_level": 1.2
}

# Serialize to file
with open("state.json", "w", encoding="utf-8") as f:
    json.dump(app_state, f, indent=2)

# Deserialize from file
with open("state.json", "r", encoding="utf-8") as f:
    loaded_state = json.load(f)

print("Loaded Theme:", loaded_state["theme"])
```

### Structured CSV:
```python
import csv

# Writing CSV
records = [
    ["Model", "Params_B", "Quantization"],
    ["LLaMA-3.3-70B", 70, "FP8"],
    ["SmolLM-360M", 0.36, "Q4_K_M"],
    ["Phi-3.5-Mini", 3.8, "Q4_K_S"]
]

with open("models.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerows(records)

# Reading CSV
with open("models.csv", "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(f"{row['Model']:<15} | {row['Params_B']}B params | {row['Quantization']}")
```

---

## 🛡️ 3. Robust Error Handling with `try-except-else-finally`

In Python, errors during runtime trigger **Exceptions**. Rather than letting unhandled errors terminate the program, handle them gracefully.

```
       +------------------------------------+
       |          try block                 |
       |  (Risky code that might fail)      |
       +------------------------------------+
                   /           \
         Exception /             \ No Exception
         Occurred /               \ Occurred
                 v                 v
+------------------------+   +------------------------+
|      except block      |   |       else block       |
|  (Handle error logic)  |   |  (Run on pure success) |
+------------------------+   +------------------------+
                 \                 /
                  \               /
                   v             v
       +------------------------------------+
       |         finally block              |
       |  (Always runs cleanup operations)  |
       +------------------------------------+
```

```python
def safe_divide(numerator: float, denominator: float):
    try:
        result = numerator / denominator
    except ZeroDivisionError as err:
        print(f"Calculation Error: Cannot divide by zero! ({err})")
    except TypeError as err:
        print(f"Type Error: Both arguments must be numeric! ({err})")
    else:
        print(f"Computation Successful: {result:.4f}")
    finally:
        print("Cleaning up resources...\n")

safe_divide(100, 4)
safe_divide(50, 0)
safe_divide(50, "abc")
```

---

## ⚠️ 4. Raising Exceptions & Custom Exception Classes

You can trigger exceptions manually using `raise`:

```python
class InsufficientMemoryError(Exception):
    """Raised when the WebAssembly heap memory is insufficient for tensor allocation."""
    pass

def allocate_tensor_buffer(size_mb: int):
    MAX_HEAP_MB = 2048
    if size_mb > MAX_HEAP_MB:
        raise InsufficientMemoryError(
            f"Requested {size_mb} MB exceeds browser WebAssembly maximum heap ({MAX_HEAP_MB} MB)."
        )
    print(f"Allocated {size_mb} MB tensor buffer.")

try:
    allocate_tensor_buffer(4096)
except InsufficientMemoryError as e:
    print("Caught Custom Error:", e)
```

---

## 🎯 5. Hands-On Exercises

### Exercise 10.1: Safe File Reader
Write a function `read_config_safely(filepath: str, default: dict) -> dict` that:
- Reads and parses a JSON file.
- If the file does not exist, writes the `default` dictionary to that file and returns it.
- If the file contains invalid JSON, prints a warning and returns the `default`.

<details>
<summary>👉 Click to view Solution</summary>

```python
import json
import os

def read_config_safely(filepath: str, default: dict) -> dict:
    if not os.path.exists(filepath):
        print(f"'{filepath}' not found. Creating default config...")
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(default, f, indent=2)
        return default
        
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError as err:
        print(f"Warning: Corrupted JSON in '{filepath}' ({err}). Returning default.")
        return default

default_cfg = {"version": "5.1", "theme": "system"}
cfg = read_config_safely("my_app_settings.json", default_cfg)
print("Config:", cfg)
```
</details>

---

### Exercise 10.2: Numeric Input Sanitizer
Write a loop that repeatedly prompts the user to enter an integer between 1 and 100. If the user types a non-numeric string or a number outside the range, print an error and re-prompt. Exit the loop and print the valid number once entered.

<details>
<summary>👉 Click to view Solution</summary>

```python
def get_valid_integer(min_val=1, max_val=100) -> int:
    while True:
        raw_val = input(f"Enter an integer between {min_val} and {max_val}: ")
        try:
            val = int(raw_val)
            if not (min_val <= val <= max_val):
                print(f"Error: Number must be between {min_val} and {max_val}.")
                continue
            return val
        except ValueError:
            print(f"Error: '{raw_val}' is not a valid integer. Try again.")

result = get_valid_integer()
print(f"Validated Input: {result}")
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 11: Object-Oriented Programming](11-object-oriented-programming.md)** to build scalable software systems using classes and objects.
