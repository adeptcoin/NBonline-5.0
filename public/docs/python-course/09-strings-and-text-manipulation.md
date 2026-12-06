# Chapter 09: Strings & Text Manipulation

Text processing is central to data cleaning, web applications, machine learning preprocessing, and log inspection.

---

## 🔤 1. String Immutability & Indexing

Strings in Python are **immutable sequences** of Unicode characters. Any operation that modifies a string returns a **new** string object.

```python
platform_name = "NBonline Studio"

# Indexing & Slicing
print(platform_name[0:8])   # 'NBonline'
print(platform_name[-6:])   # 'Studio'
```

---

## 🛠️ 2. Essential String Methods

### Trimming Whitespace:
```python
raw_input = "   hello@nbonline.org \n\t "
clean_input = raw_input.strip()
print(f"'{clean_input}'") # 'hello@nbonline.org'
```

### Case Transformation:
```python
title = "python webassembly ide"
print(title.upper())       # 'PYTHON WEBASSEMBLY IDE'
print(title.title())       # 'Python Webassembly Ide'
print(title.capitalize())  # 'Python webassembly ide'
```

### Searching and Inspecting:
```python
filename = "main_model_v2.pt"

print(filename.startswith("main")) # True
print(filename.endswith(".pt"))    # True
print(filename.find("model"))      # Index 5 (returns -1 if missing)
print(filename.count("_"))         # 2
```

### Splitting and Joining:
```python
# Splitting string into list of tokens
csv_line = "Groq,LLaMA3.3,300,Fast"
tokens = csv_line.split(",")
print(tokens) # ['Groq', 'LLaMA3.3', '300', 'Fast']

# Joining list of tokens back into string
reconstructed = " | ".join(tokens)
print(reconstructed) # 'Groq | LLaMA3.3 | 300 | Fast'
```

---

## 🚫 3. Escape Characters & Raw Strings

- `\n`: Line break (newline)
- `\t`: Horizontal tab
- `\\`: Literal backslash

When dealing with Windows file paths or regex patterns, backslashes can trigger escape sequences. Use **raw strings** prefixed with `r` to preserve literal backslashes:

```python
# Regular string (escapes \t as tab):
regular_path = "C:\test\new_folder"

# Raw string (preserves exact characters):
raw_path = r"C:\test\new_folder"
print(raw_path) # C:\test\new_folder
```

---

## 🔍 4. Regular Expressions (`re` Module)

Python's built-in `re` module provides robust pattern matching:

| Pattern | Matches |
| :--- | :--- |
| `\d` | Any digit `[0-9]` |
| `\w` | Any alphanumeric character or underscore |
| `\s` | Any whitespace character (space, tab, newline) |
| `+` | One or more occurrences |
| `*` | Zero or more occurrences |
| `[a-z]` | Character class |

```python
import re

text = "Contact us at support@nbonline.com or legal.nbonline@outlook.com for questions."

# 1. Finding all email addresses
email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
found_emails = re.findall(email_pattern, text)
print("Extracted Emails:", found_emails)
# ['support@nbonline.com', 'legal.nbonline@outlook.com']

# 2. Sanitizing / Masking sensitive numbers
log_entry = "User transaction 4532-1234-8901-4455 completed."
masked = re.sub(r'\d{4}-\d{4}-\d{4}-\d{4}', '****-****-****-****', log_entry)
print("Sanitized Log:", masked)
```

---

## 🎯 5. Hands-On Exercises

### Exercise 9.1: URL Slug Generator
Write a function `generate_slug(title: str) -> str` that:
1. Strips leading/trailing whitespace and converts text to lowercase.
2. Replaces all non-alphanumeric characters (except spaces) with nothing.
3. Replaces spaces with hyphens `-`.
4. Collapses multiple hyphens into a single hyphen.

Example: `"  NBonline 5.1: The Web IDE!  "` -> `"nbonline-51-the-web-ide"`

<details>
<summary>👉 Click to view Solution</summary>

```python
import re

def generate_slug(title: str) -> str:
    cleaned = title.strip().lower()
    # Remove characters that aren't letters, numbers, or spaces
    cleaned = re.sub(r'[^a-z0-9\s-]', '', cleaned)
    # Replace spaces and repeated hyphens with a single hyphen
    slug = re.sub(r'[\s-]+', '-', cleaned)
    return slug.strip('-')

print(generate_slug("  NBonline 5.1: The Web IDE!  "))
```
</details>

---

### Exercise 9.2: Palindrome Checker
Write a function `is_palindrome(text: str) -> bool` that ignores case, spaces, and punctuation to test whether a phrase reads the same backward as forward.

<details>
<summary>👉 Click to view Solution</summary>

```python
import re

def is_palindrome(text: str) -> bool:
    # Filter only alphanumeric characters and convert to lower
    filtered = re.sub(r'[^a-zA-Z0-9]', '', text).lower()
    return filtered == filtered[::-1]

print(is_palindrome("A man, a plan, a canal: Panama!")) # True
print(is_palindrome("NBonline 5.1 IDE"))                # False
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 10: File Handling & Exceptions](10-file-handling-and-exceptions.md)** to manage files and gracefully recover from runtime errors.
