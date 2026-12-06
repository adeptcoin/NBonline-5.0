# Chapter 06: Lists & Tuples

Lists and tuples are Python's fundamental sequence types used to store ordered collections of items.

---

## 📋 1. Lists: Mutable Sequences

A **list** is an ordered, mutable collection that can hold arbitrary data types.

```python
# List creation
empty_list = []
numbers = [10, 20, 30, 40, 50]
mixed = [1, "Pyodide", 3.14, True, None]
nested = [[1, 2], [3, 4], [5, 6]]
```

### Zero-Indexed & Negative Indexing
```python
frameworks = ["PyTorch", "NumPy", "Pandas", "Scipy", "Matplotlib"]

print(frameworks[0])   # First element: 'PyTorch'
print(frameworks[2])   # Third element: 'Pandas'
print(frameworks[-1])  # Last element: 'Matplotlib'
print(frameworks[-2])  # Second to last: 'Scipy'
```

### Slicing Lists: `[start : stop : step]`
- `start`: inclusive beginning index.
- `stop`: exclusive ending index.
- `step`: interval stride (can be negative to reverse).

```python
letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

print(letters[1:4])   # ['b', 'c', 'd']
print(letters[:3])    # ['a', 'b', 'c'] (from start to index 2)
print(letters[4:])    # ['e', 'f', 'g'] (from index 4 to end)
print(letters[::2])   # ['a', 'c', 'e', 'g'] (every 2nd item)
print(letters[::-1])  # ['g', 'f', 'e', 'd', 'c', 'b', 'a'] (reversed!)
```

---

## 🔧 2. Modifying Lists (Mutating Methods)

Because lists are mutable, you can add, remove, and alter elements in place:

```python
stack = []

# 1. Adding elements
stack.append("Task A")         # Appends to end: ['Task A']
stack.append("Task B")         # ['Task A', 'Task B']
stack.insert(1, "Task Urgent") # Inserts at index 1: ['Task A', 'Task Urgent', 'Task B']
stack.extend(["Task C", "Task D"]) # Appends iterable

# 2. Removing elements
item = stack.pop()             # Removes and returns last item ('Task D')
stack.remove("Task Urgent")    # Removes first occurrence of value

# 3. Altering by index
stack[0] = "Task Overwritten"
print(stack)
```

### Sorting and Reversing
- `list.sort()`: Modifies the list **in-place** and returns `None`.
- `sorted(iterable)`: Returns a **new** sorted list, leaving the original unchanged.

```python
scores = [45, 92, 18, 77, 63]

# In-place descending sort
scores.sort(reverse=True)
print("Sorted In-Place:", scores) # [92, 77, 63, 45, 18]
```

---

## 🔒 3. Tuples: Immutable Sequences

A **tuple** is an ordered collection that **cannot be modified** after creation.

```python
# Tuple creation
coordinates = (37.7749, -122.4194)
colors = ("red", "green", "blue")

# Single-element tuple MUST include a trailing comma:
single = (42,)       # Tuple
not_a_tuple = (42)   # Integer!
```

### Why Use Tuples Instead of Lists?
1. **Data Integrity:** Guarantees that data (e.g. database records, configuration settings) cannot be mutated accidentally.
2. **Hashable / Usable as Dictionary Keys:** Tuples can be keys in dictionaries or elements of sets; lists cannot.
3. **Performance:** Tuples consume slightly less memory and are faster to allocate.

### Tuple Packing & Unpacking
```python
# Tuple packing
record = ("NBonline", 5.1, "Released")

# Unpacking into individual variables
name, ver, status = record
print(f"{name} version {ver} is currently {status}.")

# Extended Unpacking with asterisk (*)
first, *middle, last = [10, 20, 30, 40, 50, 60]
print(first)   # 10
print(middle)  # [20, 30, 40, 50]
print(last)    # 60
```

---

## 🚀 4. List Comprehensions

List comprehensions provide an elegant, expressive, and optimized way to generate lists.

$$\mathbf{[}\text{expression} \quad \mathbf{for} \quad \text{item} \quad \mathbf{in} \quad \text{iterable} \quad (\mathbf{if} \quad \text{condition})\mathbf{]}$$

```python
# Traditional loop vs List Comprehension
# Goal: Compute squares of even numbers from 0 to 9

# Traditional method:
squares_traditional = []
for n in range(10):
    if n % 2 == 0:
        squares_traditional.append(n ** 2)

# Pythonic List Comprehension:
squares_comprehension = [n ** 2 for n in range(10) if n % 2 == 0]

print("Result:", squares_comprehension) # [0, 4, 16, 36, 64]
```

---

## 🎯 5. Hands-On Exercises

### Exercise 6.1: Data Normalizer
Given a list of raw test scores: `scores = [68, 85, 92, 44, 76, 99, 58]`.  
Using a list comprehension, create a new list where each score is scaled between `0.0` and `1.0` using the formula:
$$\text{norm} = \frac{\text{score} - \min}{\max - \min}$$
Round each value to 2 decimal places.

<details>
<summary>👉 Click to view Solution</summary>

```python
scores = [68, 85, 92, 44, 76, 99, 58]
min_val = min(scores)
max_val = max(scores)

normalized = [round((s - min_val) / (max_val - min_val), 2) for s in scores]
print("Normalized Scores:", normalized)
```
</details>

---

### Exercise 6.2: Matrix Transposer
Given a $2 \times 3$ matrix:  
`matrix = [[1, 2, 3], [4, 5, 6]]`  
Transpose it into a $3 \times 2$ matrix using nested list comprehension or `zip()`.

<details>
<summary>👉 Click to view Solution</summary>

```python
matrix = [[1, 2, 3], [4, 5, 6]]

# Approach A: Using zip
transposed_zip = [list(row) for row in zip(*matrix)]

# Approach B: Using nested list comprehension
transposed_comp = [[row[col] for row in matrix] for col in range(len(matrix[0]))]

print("Transposed via zip:", transposed_zip)
print("Transposed via comprehension:", transposed_comp)
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 07: Dictionaries & Sets](07-dictionaries-and-sets.md)** to master key-value hash maps and unique mathematical collections.
