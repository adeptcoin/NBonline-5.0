# Chapter 07: Dictionaries & Sets

Python dictionaries and sets are powered by **hash tables**, providing near-instantaneous ($O(1)$ average time complexity) lookups, insertions, and membership tests.

---

## 📖 1. Dictionaries: Key-Value Hash Maps

A **dictionary** (`dict`) is an ordered (as of Python 3.7+) collection of key-value pairs.
- Keys must be **immutable / hashable** types (strings, integers, floats, tuples).
- Values can be of any type, including lists, dictionaries, or custom objects.

```python
# Creating a dictionary
ide_profile = {
    "name": "NBonline",
    "version": 5.1,
    "runtime": "Pyodide WASM",
    "offline_ready": True,
    "supported_backends": ["PyTorch", "NumPy", "Pandas"]
}

# Accessing values
print(ide_profile["name"])     # 'NBonline'
print(ide_profile["version"])  # 5.1
```

---

## 🛡️ 2. Safe Lookups & Mutating Methods

Accessing a non-existent key with square brackets (`profile["missing"]`) raises a `KeyError`. To avoid this, use `.get()`:

```python
# Safe retrieval with fallback default
theme = ide_profile.get("theme", "dark-default")
print("Theme:", theme) # 'dark-default'

# Adding or updating pairs
ide_profile["theme"] = "emerald-dark"
ide_profile["version"] = 5.12

# Removing items
removed_runtime = ide_profile.pop("runtime") # removes and returns value
print("Removed:", removed_runtime)
```

### Iterating Over Dictionaries
```python
user_stats = {"alice": 94, "bob": 87, "clara": 98}

# Keys only
for name in user_stats.keys():
    print(name, end=" ")
print()

# Values only
for score in user_stats.values():
    print(score, end=" ")
print()

# Both keys and values together (.items())
for name, score in user_stats.items():
    print(f"{name.capitalize():<8}: {score} pts")
```

---

## ⚡ 3. Dictionary Comprehensions & Merging

Construct dictionaries concisely:

```python
# Dictionary comprehension: squaring numbers
numbers = [1, 2, 3, 4, 5]
sq_dict = {n: n ** 2 for n in numbers}
print(sq_dict) # {1: 1, 2: 4, 3: 9, 4: 16, 5: 25}

# Inverting a dictionary (swapping keys and values)
inverted = {v: k for k, v in sq_dict.items()}
print(inverted) # {1: 1, 4: 2, 9: 3, 16: 4, 25: 5}
```

### Merging Dictionaries (Python 3.9+ Union Operator `|`)
```python
default_settings = {"autosave": True, "tab_size": 4, "theme": "dark"}
user_overrides = {"tab_size": 2, "line_numbers": True}

# Merge with | (right side values override left)
active_settings = default_settings | user_overrides
print(active_settings)
# Output: {'autosave': True, 'tab_size': 2, 'theme': 'dark', 'line_numbers': True}
```

---

## ⭕ 4. Sets: Collections of Unique Elements

A **set** is an unordered collection of unique, hashable items. Duplicate values are discarded automatically.

```python
# Creating sets
unique_ids = {101, 102, 103, 101, 102}
print(unique_ids) # {101, 102, 103}

# Note: Empty braces {} create an empty dict! Use set() for an empty set:
empty_set = set()
```

### Adding & Removing Elements:
```python
active_users = set()
active_users.add("alice")
active_users.add("bob")
active_users.add("alice") # Duplicate ignored

active_users.discard("charlie") # discard does not raise error if not found
active_users.remove("bob")      # remove raises KeyError if not found
print(active_users) # {'alice'}
```

---

## 🧮 5. Mathematical Set Operations

Sets in Python support standard mathematical set theory operations:

```python
backend_devs = {"Alice", "Bob", "Dan", "Eve"}
frontend_devs = {"Bob", "Clara", "Eve", "Frank"}

# 1. Union (|): In either set or both
all_devs = backend_devs | frontend_devs
print("Union (|)       :", all_devs)

# 2. Intersection (&): In BOTH sets
fullstack_devs = backend_devs & frontend_devs
print("Intersection (&):", fullstack_devs) # {'Bob', 'Eve'}

# 3. Difference (-): In backend but NOT frontend
backend_only = backend_devs - frontend_devs
print("Difference (-)  :", backend_only) # {'Alice', 'Dan'}

# 4. Symmetric Difference (^): In one set or the other, but NOT both
specialized_devs = backend_devs ^ frontend_devs
print("Symm Diff (^)   :", specialized_devs)
```

---

## 🎯 6. Hands-On Exercises

### Exercise 7.1: Word Frequency Counter
Given a sentence:  
`text = "python is great and python is simple and python is fast"`  
Write a script that creates a dictionary mapping each word to the number of times it appears in the text.

<details>
<summary>👉 Click to view Solution</summary>

```python
text = "python is great and python is simple and python is fast"
words = text.split()

frequency = {}
for word in words:
    frequency[word] = frequency.get(word, 0) + 1

print("Word Frequencies:")
for word, count in sorted(frequency.items(), key=lambda item: item[1], reverse=True):
    print(f"'{word}': {count}")
```
</details>

---

### Exercise 7.2: Duplicate Remover Preserving Order
Given a list with duplicates: `raw_data = ["torch", "numpy", "pandas", "torch", "scipy", "numpy"]`.  
Remove all duplicates while preserving the original order of first appearance.

<details>
<summary>👉 Click to view Solution</summary>

```python
raw_data = ["torch", "numpy", "pandas", "torch", "scipy", "numpy"]

# In Python 3.7+, dict keys preserve insertion order:
unique_ordered = list(dict.fromkeys(raw_data))
print("Deduplicated (Order Preserved):", unique_ordered)
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 08: Functions & Scope](08-functions-and-scope.md)** to write reusable, modular Python procedures.
