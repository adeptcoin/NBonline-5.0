# Chapter 05: Loops & Iterations

Loops enable programs to execute a block of code repeatedly, either across a sequence of items or while a specified condition remains `True`.

---

## 🔁 1. The `while` Loop

A `while` loop continues executing as long as its test expression remains `True`.

```python
count = 1

while count <= 5:
    print(f"Iteration step: {count}")
    count += 1

print("Loop terminated.")
```

> **Warning: Infinite Loops!**  
> If the loop condition never becomes `False` (for example, if you forget `count += 1`), the loop runs forever. If a cell gets stuck in NBonline, click the **Restart Kernel** button in the top navigation bar.

---

## 🔂 2. The `for` Loop

In Python, `for` loops iterate directly over items in an iterable collection (strings, lists, tuples, dictionaries, or ranges).

```python
packages = ["numpy", "pandas", "matplotlib", "torch"]

for pkg in packages:
    print(f"Installing {pkg} in NBonline...")
```

Iterating across characters in a string:

```python
for char in "Pyodide":
    print(char, end=" · ")
# Output: P · y · o · d · i · d · e · 
```

---

## 🔢 3. The `range()` Function

`range()` generates a sequence of immutable integers efficiently without storing them all in memory.

$$\mathbf{range}(\text{start},\ \text{stop},\ [\text{step}])$$
- `range(stop)`: Produces integers from `0` up to (but not including) `stop`.
- `range(start, stop)`: Produces integers from `start` up to (not including) `stop`.
- `range(start, stop, step)`: Increments by `step`.

```python
# From 0 to 4
for i in range(5):
    print(i, end=" ")  # 0 1 2 3 4
print()

# From 10 to 15
for i in range(10, 16):
    print(i, end=" ")  # 10 11 12 13 14 15
print()

# Even numbers from 2 to 10
for i in range(2, 11, 2):
    print(i, end=" ")  # 2 4 6 8 10
print()

# Counting down from 5 to 1
for i in range(5, 0, -1):
    print(i, end=" ")  # 5 4 3 2 1
print()
```

---

## 🛠️ 4. Essential Iteration Helpers

### `enumerate()`: Tracking Indices
When you need both the index and the value, use `enumerate()`:

```python
frameworks = ["PyTorch", "TensorFlow", "JAX"]

for index, name in enumerate(frameworks, start=1):
    print(f"{index}. {name}")
# Output:
# 1. PyTorch
# 2. TensorFlow
# 3. JAX
```

### `zip()`: Pairing Multiple Sequences Concurrently
Iterate over two or more sequences in lockstep:

```python
names = ["Alice", "Bob", "Clara"]
roles = ["Frontend", "ML Engineer", "Data Scientist"]
salaries = [110000, 135000, 125000]

for name, role, salary in zip(names, roles, salaries):
    print(f"{name:<6} | {role:<15} | ${salary:,}")
```

---

## 🛑 5. Loop Control: `break`, `continue`, and `pass`

- **`break`:** Immediately exits the containing loop.
- **`continue`:** Skips the rest of the current iteration and jumps to the next cycle.
- **`pass`:** A syntactical placeholder that does nothing.

```python
# break example
for num in range(1, 10):
    if num == 6:
        print("Encountered 6, breaking out!")
        break
    print(num, end=" ")
# Output: 1 2 3 4 5 Encountered 6, breaking out!
print()

# continue example: skip odd numbers
for num in range(1, 8):
    if num % 2 != 0:
        continue
    print(f"Even: {num}")
```

---

## 🎁 6. The `for-else` and `while-else` Construct

In Python, loops can have an optional `else` block. The `else` block executes **only if the loop completed naturally** without encountering a `break` statement!

```python
target = 17
primes_to_check = [2, 3, 5, 7, 11, 13, 17, 19]

for p in primes_to_check:
    if p == target:
        print(f"Found target {target} in list!")
        break
else:
    # Runs only if no break occurred
    print(f"{target} was not found.")
```

---

## 🎯 7. Hands-On Exercises

### Exercise 5.1: Prime Number Checker
Write a script that prompts for an integer $N > 1$ and determines whether it is a prime number using a `for-else` loop.

<details>
<summary>👉 Click to view Solution</summary>

```python
num = int(input("Enter an integer greater than 1: "))

if num <= 1:
    print(f"{num} is not prime.")
else:
    for i in range(2, int(num ** 0.5) + 1):
        if num % i == 0:
            print(f"{num} is composite (divisible by {i}).")
            break
    else:
        print(f"{num} is a PRIME number!")
```
</details>

---

### Exercise 5.2: Fibonacci Sequence Generator
Generate the first 10 numbers of the Fibonacci sequence ($0, 1, 1, 2, 3, 5, 8, 13, 21, 34$) using a loop.

<details>
<summary>👉 Click to view Solution</summary>

```python
n_terms = 10
a, b = 0, 1
fib_sequence = []

for _ in range(n_terms):
    fib_sequence.append(a)
    a, b = b, a + b

print("First 10 Fibonacci Numbers:", fib_sequence)
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 06: Lists & Tuples](06-lists-and-tuples.md)** to store and organize collections of items.
