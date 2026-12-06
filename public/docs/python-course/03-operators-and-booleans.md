# Chapter 03: Operators & Booleans

Operators are special symbols used to carry out mathematical and logical computations on variables and values.

---

## ➕ 1. Arithmetic Operators

| Operator | Name | Example | Result | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `+` | Addition | `12 + 5` | `17` | Also concatenates strings |
| `-` | Subtraction | `12 - 5` | `7` | |
| `*` | Multiplication | `12 * 5` | `60` | Also repeats strings (`"ab" * 3` -> `"ababab"`) |
| `/` | True Division | `12 / 5` | `2.4` | **Always** returns a `float` in Python 3 |
| `//` | Floor Division | `12 // 5` | `2` | Discards fractional part; rounds down |
| `%` | Modulo (Remainder) | `12 % 5` | `2` | Returns remainder after division |
| `**` | Exponentiation | `2 ** 4` | `16` | $2^4 = 16$ |

```python
# Difference between True Division and Floor Division:
print(7 / 2)   # 3.5
print(7 // 2)  # 3

# Modulo is great for checking even/odd numbers:
num = 14
print("Even" if num % 2 == 0 else "Odd")  # Even
```

---

## 🔄 2. Augmented Assignment Operators

Combine an arithmetic operation with assignment:

```python
score = 10
score += 5   # Equivalent to: score = score + 5  (15)
score *= 2   # Equivalent to: score = score * 2  (30)
score -= 8   # Equivalent to: score = score - 8  (22)
score //= 4  # Equivalent to: score = score // 4 (5)
print("Final Score:", score)
```

---

## ⚖️ 3. Comparison (Relational) Operators

Comparisons evaluate to a Boolean: `True` or `False`.

| Operator | Meaning | Example | Result |
| :--- | :--- | :--- | :--- |
| `==` | Equal to | `5 == 5` | `True` |
| `!=` | Not equal to | `5 != 3` | `True` |
| `>` | Greater than | `7 > 2` | `True` |
| `<` | Less than | `4 < 1` | `False` |
| `>=` | Greater than or equal to | `5 >= 5` | `True` |
| `<=` | Less than or equal to | `3 <= 8` | `True` |

### Chained Comparisons
Python uniquely allows mathematical interval chaining:

```python
x = 25
# Checks: (0 <= x) and (x <= 100)
print(0 <= x <= 100)  # True

temp = 72
print(65 < temp < 85) # True
```

---

## 🔍 4. Identity (`is`) vs Equality (`==`)

- **`==` (Equality):** Compares the **values** or contents of two objects.
- **`is` (Identity):** Checks if two variables point to the exact **same memory location**.

```python
list_a = [1, 2, 3]
list_b = [1, 2, 3]

print(list_a == list_b)  # True (identical content)
print(list_a is list_b)  # False (two distinct list objects in memory)

# Always use 'is' when checking against None:
res = None
if res is None:
    print("Result has not been computed yet.")
```

---

## 🔎 5. Membership Operators (`in`, `not in`)

Test whether a value is present in a sequence (string, list, tuple, set, dictionary):

```python
greeting = "Welcome to NBonline"
print("online" in greeting)     # True
print("offline" not in greeting) # True

supported_models = ["Groq", "WebLLM", "Transformers.js"]
print("Groq" in supported_models) # True
```

---

## 🧠 6. Logical Operators & Short-Circuit Evaluation

| Operator | Description | Example |
| :--- | :--- | :--- |
| `and` | Returns `True` only if **both** operands are true | `(5 > 2) and (10 < 20)` -> `True` |
| `or` | Returns `True` if **at least one** operand is true | `(5 > 10) or (10 < 20)` -> `True` |
| `not` | Inverts the boolean truth value | `not (5 > 2)` -> `False` |

### Short-Circuit Evaluation:
- With `and`: If the first operand evaluates to `False`, Python immediately stops and returns it without evaluating the right operand.
- With `or`: If the first operand evaluates to `True`, Python immediately stops and returns it.

```python
def expensive_check():
    print("Executing heavy check...")
    return True

# expensive_check() will NOT be called because False short-circuits:
print(False and expensive_check())
```

---

## 🎭 7. Truthy vs Falsy Values

In Python, every object can be evaluated in a Boolean context:

### Falsy Values:
- Constants: `None`, `False`
- Numeric zero: `0`, `0.0`, `0j`
- Empty sequences and collections: `""`, `[]`, `()`, `{}`, `set()`

### Truthy Values:
- Any non-zero number: `1`, `-42`, `3.14`
- Any non-empty sequence or string: `"hello"`, `[0]`, `{"key": "val"}`

```python
user_input = ""
if not user_input:
    print("User provided an empty string!")
```

---

## 🎯 8. Hands-On Exercises

### Exercise 3.1: Leap Year Validator
A year is a leap year if:
- It is divisible by 4, **AND**
- (It is **NOT** divisible by 100 **OR** it is divisible by 400).

Write a Boolean expression to test whether `year = 2024` and `year = 1900` are leap years.

<details>
<summary>👉 Click to view Solution</summary>

```python
def is_leap_year(year: int) -> bool:
    return (year % 4 == 0) and ((year % 100 != 0) or (year % 400 == 0))

print(f"2024 is leap year: {is_leap_year(2024)}") # True
print(f"1900 is leap year: {is_leap_year(1900)}") # False
print(f"2000 is leap year: {is_leap_year(2000)}") # True
```
</details>

---

### Exercise 3.2: Range Validator
Prompt the user for a number. Check if the number is between 10 and 50 (inclusive) **AND** is an even number. Print `True` or `False`.

<details>
<summary>👉 Click to view Solution</summary>

```python
num = int(input("Enter an integer: "))
is_valid = (10 <= num <= 50) and (num % 2 == 0)
print(f"Is {num} even and between 10 and 50? {is_valid}")
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 04: Conditionals & Branching](04-conditionals-and-branching.md)** to direct program execution using decision structures.
