# Chapter 02: Variables & Data Types

In Python, every value has an associated **data type**. Python is **dynamically typed**, which means you do not need to explicitly declare types—Python automatically infers them at runtime.

---

## 🧱 1. Core Built-In Data Types

| Type | Name | Examples | Description |
| :--- | :--- | :--- | :--- |
| `int` | Integer | `-42`, `0`, `100` | Whole numbers of arbitrary precision |
| `float` | Floating-point | `3.14`, `-0.001`, `2e5` | Real numbers with decimal points |
| `str` | String | `"hello"`, `'Python'` | Ordered sequence of Unicode characters |
| `bool` | Boolean | `True`, `False` | Truth values |
| `NoneType`| None | `None` | Represents the absence of a value or null |
| `complex` | Complex | `3 + 4j` | Numbers with real and imaginary parts |

---

## 🔍 2. Inspecting Types with `type()` and `isinstance()`

You can check the type of any variable using `type()`:

```python
x = 100
y = 3.14159
name = "NBonline"
flag = True
empty = None

print(type(x))      # <class 'int'>
print(type(y))      # <class 'float'>
print(type(name))   # <class 'str'>
print(type(flag))   # <class 'bool'>
print(type(empty))  # <class 'NoneType'>
```

For conditional type checking in production code, prefer `isinstance()`:

```python
score = 95.5

if isinstance(score, (int, float)):
    print("Score is a valid numeric value.")
```

---

## 🔄 3. Type Conversion (Type Casting)

Convert values between compatible types using constructor functions:

```python
# String to Integer & Float
val_str = "42"
val_int = int(val_str)       # 42
val_float = float(val_str)   # 42.0

# Float to Integer (truncates toward zero)
pi = 3.999
truncated_pi = int(pi)       # 3 (does NOT round up!)

# Numeric to String
count = 250
msg = "Total entries: " + str(count)
print(msg)

# Boolean conversion
print(bool(1))       # True
print(bool(0))       # False
print(bool(""))      # False (empty string)
print(bool("text"))  # True
print(bool(None))    # False
```

---

## ✨ 4. Modern String Formatting with F-Strings

Introduced in Python 3.6, **f-strings** (formatted string literals) provide the most readable, expressive way to interpolate variables and expressions.

Prefix the string with `f` or `F` and place variables or Python expressions inside curly braces `{}`:

```python
username = "Ada"
solved_problems = 14
total_problems = 20

# Basic interpolation
message = f"Developer {username} completed {solved_problems} of {total_problems} challenges."
print(message)

# Expressions inside f-strings
percentage = f"Completion: {(solved_problems / total_problems) * 100:.1f}%"
print(percentage)
```

### Advanced F-String Format Specifiers

```python
balance = 12450.7894

# 1. Decimal precision: .2f
print(f"Account Balance: ${balance:.2f}")
# Output: Account Balance: $12450.79

# 2. Thousands comma separator: ,
print(f"Formatted: ${balance:,.2f}")
# Output: Formatted: $12,450.79

# 3. Padding and alignment
# >10 right-aligns in 10 chars, <10 left-aligns, ^10 centers
print(f"|{'Left':<10}|{'Center':^10}|{'Right':>10}|")
# Output: |Left      |  Center  |     Right|

# 4. Binary, Hexadecimal, Octal representation
num = 255
print(f"Dec: {num} | Hex: {num:x} | Bin: {num:b}")
# Output: Dec: 255 | Hex: ff | Bin: 11111111

# 5. Debugging specifier: {var=} (Python 3.8+)
speed = 88
print(f"{speed=}")
# Output: speed=88
```

---

## ⚡ 5. Assignment Techniques

Python supports concise assignment idioms:

```python
# Multiple Assignment
a, b, c = 10, 20, 30
print(a, b, c)  # 10 20 30

# Variable Swapping (No temporary variable required!)
x = 5
y = 99
x, y = y, x
print(f"{x=}, {y=}")  # x=99, y=5

# Chained Assignment
p = q = r = 0
print(p, q, r)  # 0 0 0
```

---

## 🎯 6. Hands-On Exercises

### Exercise 2.1: Temperature Converter
Write a script that takes a Celsius temperature as a floating-point number and converts it to Fahrenheit using the formula:  
$$F = (C \times \frac{9}{5}) + 32$$  
Output the result formatted to 2 decimal places.

<details>
<summary>👉 Click to view Solution</summary>

```python
celsius_input = float(input("Enter temperature in Celsius: "))
fahrenheit = (celsius_input * 9 / 5) + 32

print(f"{celsius_input:.1f}°C is equal to {fahrenheit:.2f}°F")
```
</details>

---

### Exercise 2.2: Circle Area Calculator
Prompt for the radius of a circle, compute its area ($Area = \pi r^2$, use $3.14159$ for $\pi$), and print:  
`"A circle with radius <r> has an area of <area> sq units."` formatted to 3 decimal places.

<details>
<summary>👉 Click to view Solution</summary>

```python
radius = float(input("Enter circle radius: "))
PI = 3.141592653589793
area = PI * (radius ** 2)

print(f"A circle with radius {radius:.2f} has an area of {area:.3f} sq units.")
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 03: Operators & Booleans](03-operators-and-booleans.md)** to master arithmetic, comparisons, logic, and truth evaluation.
