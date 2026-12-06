# Chapter 11: Object-Oriented Programming (OOP)

Object-Oriented Programming (OOP) is a paradigm that organizes software design around **data objects** rather than functions and logic.

---

## 🏛️ 1. Classes and Objects

- **Class:** A blueprint or template for creating objects (e.g. `NotebookCell`).
- **Object / Instance:** A concrete realization of a class residing in memory.

```python
class NotebookCell:
    """Represents an executable cell within an NBonline notebook."""
    
    # Class Attribute (shared across all instances)
    total_cells = 0
    
    def __init__(self, cell_id: str, cell_type: str, content: str = ""):
        # Instance Attributes (unique to each instance)
        self.cell_id = cell_id
        self.cell_type = cell_type  # 'code' or 'markdown'
        self.content = content
        self.execution_count = None
        self.outputs = []
        
        NotebookCell.total_cells += 1

    def execute(self) -> str:
        """Simulates cell execution."""
        if self.cell_type == "code":
            self.execution_count = NotebookCell.total_cells
            return f"[{self.execution_count}] Executed: {self.content}"
        return f"Rendered Markdown: {self.content}"

# Creating instances
cell1 = NotebookCell("c_1", "code", "import torch; print(torch.__version__)")
cell2 = NotebookCell("c_2", "markdown", "# Heading 1")

print(cell1.execute())
print(cell2.execute())
print(f"Total active cells: {NotebookCell.total_cells}")
```

---

## 🔒 2. Encapsulation & Properties (`@property`)

Encapsulation restricts direct external access to internal component states to prevent unintended corruption.

In Python:
- Prefixing an attribute with an underscore `_name` indicates a **protected** attribute by convention.
- Prefixing with double underscores `__name` triggers **name mangling** (private attribute).
- Use `@property` for getters and setters to validate data transparently:

```python
class BankAccount:
    def __init__(self, owner: str, initial_balance: float = 0.0):
        self.owner = owner
        self._balance = max(0.0, initial_balance)

    @property
    def balance(self) -> float:
        """Getter: returns the current balance."""
        return self._balance

    def deposit(self, amount: float):
        if amount <= 0:
            raise ValueError("Deposit amount must be positive.")
        self._balance += amount
        print(f"Deposited ${amount:.2f}. New Balance: ${self._balance:.2f}")

    def withdraw(self, amount: float):
        if amount > self._balance:
            raise ValueError("Insufficient funds!")
        self._balance -= amount
        print(f"Withdrew ${amount:.2f}. Remaining Balance: ${self._balance:.2f}")

account = BankAccount("Alice", 250.0)
print("Balance:", account.balance)
account.deposit(50.0)
```

---

## 🧬 3. Inheritance & `super()`

Inheritance allows a child class to inherit attributes and methods from a parent class, promoting code reuse.

```python
# Base / Parent Class
class AIModel:
    def __init__(self, name: str, parameter_count_b: float):
        self.name = name
        self.parameter_count_b = parameter_count_b

    def generate(self, prompt: str) -> str:
        raise NotImplementedError("Subclasses must implement generate().")

# Derived / Child Class A
class WebLLMModel(AIModel):
    def __init__(self, name: str, parameter_count_b: float, webgpu_enabled: bool = True):
        # Call parent constructor via super()
        super().__init__(name, parameter_count_b)
        self.webgpu_enabled = webgpu_enabled

    def generate(self, prompt: str) -> str:
        device = "WebGPU Shader" if self.webgpu_enabled else "WASM Fallback"
        return f"[{self.name} ({device})]: Generated response to '{prompt}'"

# Derived / Child Class B
class GroqCloudModel(AIModel):
    def __init__(self, name: str, parameter_count_b: float, api_key: str):
        super().__init__(name, parameter_count_b)
        self.api_key = api_key

    def generate(self, prompt: str) -> str:
        return f"[{self.name} (Cloud LPUs)]: Ultra-fast response to '{prompt}'"

models: list[AIModel] = [
    WebLLMModel("Llama-3-8B-WebGPU", 8.0),
    GroqCloudModel("LLaMA-3.3-70B-Versatile", 70.0, api_key="gsk_123")
]

# Polymorphism in action: calling the same method on diverse subclasses
for m in models:
    print(m.generate("Explain WebAssembly"))
```

---

## ✨ 4. Special Dunder (Magic) Methods

Special methods are prefixed and suffixed with double underscores (`__`). They allow custom classes to integrate with built-in Python behaviors:

- `__str__`: User-friendly string representation (`str(obj)`, `print(obj)`).
- `__repr__`: Unambiguous developer debugging representation (`repr(obj)`).
- `__len__`: Enables `len(obj)`.
- `__eq__`: Enables `==` comparison.
- `__add__`: Enables `+` operator.

```python
class Vector2D:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def __repr__(self) -> str:
        return f"Vector2D(x={self.x}, y={self.y})"

    def __str__(self) -> str:
        return f"({self.x}, {self.y})"

    def __add__(self, other: "Vector2D") -> "Vector2D":
        if not isinstance(other, Vector2D):
            return NotImplemented
        return Vector2D(self.x + other.x, self.y + other.y)

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Vector2D):
            return False
        return self.x == other.x and self.y == other.y

v1 = Vector2D(2, 5)
v2 = Vector2D(3, 7)
v3 = v1 + v2

print("Vector Addition:", v3)        # (5, 12)
print("Representation :", repr(v3))  # Vector2D(x=5, y=12)
print("Equality Check :", v3 == Vector2D(5, 12)) # True
```

---

## 🎯 5. Hands-On Exercises

### Exercise 11.1: Virtual File System Node
Design an OOP class hierarchy for a file system:
- Base class `FSNode` with `name: str` and an abstract method `get_size() -> int`.
- Derived class `File` with `content: str`, where `get_size()` returns the length of `content`.
- Derived class `Directory` containing a list of `FSNode` children, where `get_size()` recursively computes the total size of all children.

<details>
<summary>👉 Click to view Solution</summary>

```python
class FSNode:
    def __init__(self, name: str):
        self.name = name

    def get_size(self) -> int:
        raise NotImplementedError

class File(FSNode):
    def __init__(self, name: str, content: str = ""):
        super().__init__(name)
        self.content = content

    def get_size(self) -> int:
        return len(self.content.encode('utf-8'))

class Directory(FSNode):
    def __init__(self, name: str):
        super().__init__(name)
        self.children: list[FSNode] = []

    def add(self, node: FSNode):
        self.children.append(node)

    def get_size(self) -> int:
        return sum(child.get_size() for child in self.children)

# Test hierarchy
root_dir = Directory("root")
root_dir.add(File("main.py", "print('hello')"))
root_dir.add(File("data.json", '{"ready": true}'))

sub_dir = Directory("images")
sub_dir.add(File("logo.svg", "<svg></svg>"))
root_dir.add(sub_dir)

print(f"Total directory size: {root_dir.get_size()} bytes")
```
</details>

---

## 🚀 Next Chapter

Continue to **[Chapter 12: Modules, Packages & Beyond](12-modules-and-packages.md)** to organize multi-file codebases and unlock the scientific Python ecosystem.
