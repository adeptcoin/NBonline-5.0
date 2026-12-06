# Chapter 04: Conditionals & Branching

Control flow dictates the order in which individual statements or instructions are executed. Decision-making structures evaluate conditions to choose between alternative code execution paths.

---

## 🔀 1. The `if` Statement

The simplest conditional runs a block of indented code only when its condition is `True`.

```python
temperature = 32

if temperature > 30:
    print("Warning: Ambient temperature is high.")
    print("Consider activating cooling fans.")
```

> **Indentation Matters:** Python uses whitespace (standard: 4 spaces) to define code blocks. There are no curly braces `{}`.

---

## ⚖️ 2. The `if-else` Statement

Execute one block when the condition is `True`, and an alternate block when it is `False`:

```python
battery_pct = 15

if battery_pct >= 20:
    print("Battery level normal.")
else:
    print("Low Battery! Please connect power charger.")
```

---

## 🚦 3. Multi-Way Branching with `if-elif-else`

Evaluate multiple mutually exclusive conditions in sequential order. As soon as one branch evaluates to `True`, its block executes and the rest of the chain is skipped:

```python
score = 87

if score >= 90:
    grade = "A (Distinction)"
elif score >= 80:
    grade = "B (Merit)"
elif score >= 70:
    grade = "C (Pass)"
elif score >= 60:
    grade = "D (Marginal)"
else:
    grade = "F (Fail)"

print(f"Final Evaluation: {grade}")
```

---

## 🪆 4. Nested Conditionals

You can nest conditional statements inside other conditional statements:

```python
has_account = True
is_verified = False

if has_account:
    if is_verified:
        print("Access granted to full NBonline IDE features.")
    else:
        print("Please verify your account to enable cloud sync.")
else:
    print("Access denied. Please register.")
```

---

## ⚡ 5. Conditional (Ternary) Expressions

Python provides a clean, single-line inline syntax for simple `if-else` assignments:

$$\text{value\_if\_true} \quad \mathbf{if} \quad \text{condition} \quad \mathbf{else} \quad \text{value\_if\_false}$$

```python
status_code = 200

# Concise inline assignment
message = "Success" if status_code == 200 else "Error Encountered"
print(message)

# Can also be embedded directly inside f-strings:
count = 1
print(f"Found {count} {'match' if count == 1 else 'matches'}.")
```

---

## 🎯 6. Structural Pattern Matching (`match-case`)

Introduced in **Python 3.10**, `match-case` offers powerful structural pattern matching, surpassing traditional `switch-case` statements in other languages.

```python
def handle_command(command: str):
    match command.strip().lower():
        case "run" | "execute":
            print("🚀 Executing active notebook cells...")
        case "restart":
            print("🔄 Restarting WebAssembly Python kernel...")
        case "export":
            print("💾 Exporting workspace as .ipynb archive...")
        case "quit" | "exit":
            print("👋 Closing session.")
        case _:
            # Wildcard case matches anything not explicitly handled above
            print(f"⚠️ Unrecognized command: '{command}'")

handle_command("execute")
handle_command("export")
handle_command("compile")
```

### Pattern Matching with Values & Guards:
```python
point = (0, 5)

match point:
    case (0, 0):
        print("Point is at the origin.")
    case (0, y):
        print(f"Point is on the Y-axis at y={y}")
    case (x, 0):
        print(f"Point is on the X-axis at x={x}")
    case (x, y) if x == y:
        print(f"Point lies on diagonal line y=x at ({x}, {y})")
    case (x, y):
        print(f"Point is at ({x}, {y})")
```

---

## 🎯 7. Hands-On Exercises

### Exercise 4.1: Shipping Cost Calculator
A logistics company charges according to package weight:
- Up to 2.0 kg: $5.00
- Above 2.0 kg and up to 5.0 kg: $10.00
- Above 5.0 kg and up to 10.0 kg: $18.00
- Above 10.0 kg: $18.00 + $2.50 for each additional kg over 10 kg.

Write a program that takes `weight = 12.4` and calculates the total shipping cost.

<details>
<summary>👉 Click to view Solution</summary>

```python
weight = float(input("Enter package weight in kg: "))

if weight <= 0:
    print("Invalid weight entered.")
elif weight <= 2.0:
    cost = 5.00
elif weight <= 5.0:
    cost = 10.00
elif weight <= 10.0:
    cost = 18.00
else:
    cost = 18.00 + (weight - 10.0) * 2.50

print(f"Shipping cost for {weight:.1f} kg is ${cost:.2f}")
```
</details>

---

### Exercise 4.2: HTTP Status Code Interpreter with `match-case`
Create a function `explain_http_status(code: int)` that uses `match-case` to return:
- `200`: "OK"
- `201`: "Created"
- `400`: "Bad Request"
- `401` or `403`: "Unauthorized / Forbidden"
- `404`: "Resource Not Found"
- `500`: "Internal Server Error"
- Any other code: "Unknown Status Code"

<details>
<summary>👉 Click to view Solution</summary>

```python
def explain_http_status(code: int) -> str:
    match code:
        case 200:
            return "OK"
        case 201:
            return "Created"
        case 400:
            return "Bad Request"
        case 401 | 403:
            return "Unauthorized / Forbidden"
        case 404:
            return "Resource Not Found"
        case 500:
            return "Internal Server Error"
        case _:
            return f"Unknown Status Code ({code})"

print(explain_http_status(200))
print(explain_http_status(404))
print(explain_http_status(403))
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 05: Loops & Iterations](05-loops-and-iterations.md)** to repeat instructions and process data sequences.
