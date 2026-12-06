# Chapter 01: Introduction & First Steps

Welcome to your first Python programming lesson inside **NBonline 5.1**!

---

## 🌟 1. Why Python?

Python is one of the world's most popular programming languages. It powers:
- **Artificial Intelligence & Machine Learning:** PyTorch, TensorFlow, Scikit-Learn.
- **Data Science & Visualization:** Pandas, NumPy, Matplotlib, Polars.
- **Web Development & APIs:** FastAPI, Django, Flask.
- **Automation & Scripting:** Cloud DevOps, web scrapers, system utilities.

Python is renowned for its **readability** and **clean syntax**, often described as "executable pseudocode."

---

## 💻 2. Writing Your First Python Program

In NBonline, create a code cell, enter the following code, and press **`Shift + Enter`**:

```python
print("Hello, NBonline World!")
```

### Understanding `print()`
- `print()` is a built-in Python function that outputs data to the screen (stdout).
- Text surrounded by quotes (`"..."` or `'...'`) is a **string**.

### Printing Multiple Items
You can print multiple items separated by commas. By default, Python places a space between them:

```python
print("Welcome to", "Python 3.11", "running on WebAssembly!")
```

You can customize the separator using the `sep` parameter:

```python
print("2026", "09", "24", sep="-")
# Output: 2026-09-24
```

You can also customize the end character using the `end` parameter (default is a newline `\n`):

```python
print("Loading kernel", end="... ")
print("Done!")
# Output: Loading kernel... Done!
```

---

## 📝 3. Comments in Python

Comments are notes written for humans reading the code. The Python interpreter completely ignores them.

```python
# This is a single-line comment.
# Python skips lines starting with a hash symbol.

print("Comments don't affect execution.")  # You can also add inline comments.

"""
This is a multi-line string literal.
When not assigned to a variable, programmers often use it
as a multi-line block comment or module documentation.
"""
```

---

## 📥 4. Gathering User Input with `input()`

You can prompt the user for input using the `input()` function. In NBonline, an interactive prompt will appear in the cell output area:

```python
user_name = input("Enter your name: ")
print("Greetings,", user_name)
```

> **Important:** `input()` **always** returns the user's input as a string (`str`). If you need a number, you must explicitly convert it:
> ```python
> age_str = input("Enter your age: ")
> age = int(age_str)
> print("Next year you will be:", age + 1)
> ```

---

## 🏷️ 5. Variables and Naming Conventions

A variable is a named reference to a value stored in memory:

```python
# Creating variables
site_name = "NBonline"
version = 5.1
is_active = True
total_users = 10000

print("Platform:", site_name)
print("Release :", version)
```

### Python Variable Naming Rules:
1. Must begin with a letter (`a-z`, `A-Z`) or an underscore (`_`).
2. Cannot begin with a number.
3. Can only contain alphanumeric characters and underscores (`a-z`, `A-Z`, `0-9`, `_`).
4. Variable names are **case-sensitive** (`score`, `Score`, and `SCORE` are three distinct variables).
5. Cannot use Python reserved keywords (such as `if`, `class`, `def`, `while`, `import`).

### PEP 8 Convention:
Python standards recommend `snake_case` for variable and function names (all lowercase with words separated by underscores):
- ✅ `user_account_id`
- ❌ `userAccountId` (camelCase is commonly reserved for JavaScript or C#)
- ❌ `UserAccount` (PascalCase is reserved for Class names in Python)

---

## 🎯 6. Hands-On Exercises

### Exercise 1.1: Personal Greeting
Write a program that prompts for the user's favorite programming language and their city, and then outputs:  
`"You are coding in <language> from <city> inside NBonline!"`

<details>
<summary>👉 Click to view Solution</summary>

```python
language = input("What is your favorite programming language? ")
city = input("Which city are you located in? ")

print("You are coding in", language, "from", city, "inside NBonline!")
```
</details>

---

### Exercise 1.2: Receipt Formatter
Using only `print()`, `sep`, and `end`, print the following formatted receipt header:
```
ITEM================PRICE
Python Book.........$29.99
NBonline Pro........$0.00
TOTAL...............$29.99
```

<details>
<summary>👉 Click to view Solution</summary>

```python
print("ITEM", "PRICE", sep="================")
print("Python Book", "$29.99", sep=".........")
print("NBonline Pro", "$0.00", sep="........")
print("TOTAL", "$29.99", sep="...............")
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 02: Variables & Data Types](02-variables-and-data-types.md)** to master type systems, conversions, and formatted strings.
