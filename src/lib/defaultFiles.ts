import { FileItem } from '../types';

export const INITIAL_FILES: FileItem[] = [
  {
    id: 'main_py',
    name: 'main.py',
    language: 'python',
    content: `# Welcome to NBonline v4 - 100% Free Cloud Python IDE
# Try running this Python script! It supports real browser execution and input() handling.

def calculate_grade(score):
    if score >= 90:
        return "A (Excellent!)"
    elif score >= 80:
        return "B (Great Job)"
    elif score >= 70:
        return "C (Satisfactory)"
    elif score >= 60:
        return "D (Passable)"
    else:
        return "F (Needs Improvement)"

def main():
    print("=" * 45)
    print("   NBonline Interactive Python Environment")
    print("=" * 45)
    
    # Prompt user for input via the Terminal Input Sidebar below!
    user_name = input("Enter your developer name: ")
    print(f"\\nHello {user_name}! Welcome to Python in WebAssembly.")
    
    try:
        score_str = input("Enter a test score (0-100): ")
        score = float(score_str)
        result = calculate_grade(score)
        print(f"--> Score: {score} => Grade: {result}")
    except ValueError:
        print("--> Invalid number entered! Using default score of 85.")
        print("--> Default Grade: " + calculate_grade(85))
        
    print("\\n[+] Execution complete! Try editing the code or opening other files.")

if __name__ == "__main__":
    main()
`,
  },
  {
    id: 'utils_py',
    name: 'utils.py',
    language: 'python',
    content: `import math

def process_data(data: list) -> dict:
    """
    Analyzes the input data array and returns a summary map.
    Runs entirely client-side for zero latency.
    """
    if not data:
        return {"count": 0, "mean": 0, "status": "empty"}
        
    total = sum(data)
    count = len(data)
    mean = total / count
    variance = sum((x - mean) ** 2 for x in data) / count
    std_dev = math.sqrt(variance)
    
    return {
        "count": count,
        "sum": total,
        "mean": round(mean, 2),
        "std_dev": round(std_dev, 2),
        "min": min(data),
        "max": max(data),
        "status": "success"
    }

# Test execution
sample_numbers = [12, 45, 67, 23, 89, 34, 90, 56, 78]
stats = process_data(sample_numbers)
print("Data Analysis Results:", stats)
`,
  },
  {
    id: 'plot_py',
    name: 'data_plot.py',
    language: 'python',
    content: `# Data Analysis & Plotting in NBonline
# Note: NBonline auto-loads Pyodide scientific packages (math, random, etc.)

import math

def generate_sine_wave():
    print("Generating mathematical sine wave data points...")
    points = []
    for x in range(0, 360, 15):
        rad = math.radians(x)
        val = round(math.sin(rad), 4)
        bar = "#" * int((val + 1) * 15)
        points.append(f"{x:3d}° | {val:7.4f} | {bar}")
    return points

print("\\n".join(generate_sine_wave()))
`,
  },
  {
    id: 'app_js',
    name: 'app.js',
    language: 'javascript',
    content: `// NBonline Client-Side JavaScript Runner
console.log("🚀 Starting NBonline JavaScript Engine...");

const developer = {
  name: "NBonline User",
  role: "Full-Stack Developer",
  skills: ["Python", "JavaScript", "TypeScript", "HTML/CSS", "Pyodide"],
  isAwesome: true
};

console.table(developer);

function calculateFibonacci(n) {
  const seq = [0, 1];
  for (let i = 2; i < n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq;
}

console.log("Fibonacci Sequence (10 terms):", calculateFibonacci(10));
`,
  },
  {
    id: 'index_html',
    name: 'index.html',
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #0b1326;
      color: #dae2fd;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-h: 100vh;
      margin: 0;
      padding: 2rem;
    }
    .card {
      background: #131b2e;
      border: 1px solid #424754;
      border-radius: 12px;
      padding: 2rem;
      max-width: 480px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    h1 { color: #adc6ff; margin-bottom: 0.5rem; }
    p { color: #c2c6d6; line-height: 1.6; }
    .badge {
      background: #00a572;
      color: #002113;
      padding: 4px 12px;
      border-radius: 20px;
      font-weight: bold;
      font-size: 12px;
    }
    button {
      background: #adc6ff;
      color: #002e6a;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      margin-top: 1rem;
      transition: transform 0.2s;
    }
    button:hover { transform: scale(1.05); background: #4d8eff; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">LIVE HTML PREVIEW</span>
    <h1>NBonline Web Workspace</h1>
    <p>Edit HTML, CSS, or JS in Monaco Editor to see instant live rendering in the Web Preview panel!</p>
    <button onclick="document.getElementById('msg').innerText = '✨ Interactive JS triggered at ' + new Date().toLocaleTimeString()">
      Click Me!
    </button>
    <p id="msg" style="color: #4edea3; font-weight: bold; margin-top: 1rem;"></p>
  </div>
</body>
</html>
`,
  },
  {
    id: 'config_json',
    name: 'config.json',
    language: 'json',
    content: `{
  "projectName": "NBonline Workspace",
  "version": "4.2.0",
  "runtime": "Pyodide WASM Python 3.11",
  "features": {
    "monacoEditor": true,
    "terminalInputHandling": true,
    "webAssemblyEngine": true,
    "multiLanguageSupport": ["Python", "JavaScript", "TypeScript", "HTML", "CSS", "JSON", "Markdown", "SQL"]
  },
  "settings": {
    "theme": "nb-dark",
    "tabSize": 4,
    "fontSize": 14,
    "autoRunOnTab": false
  }
}
`,
  },
  {
    id: 'readme_md',
    name: 'README.md',
    language: 'markdown',
    content: `# NBonline v4 — Client-Side Cloud IDE

Welcome to **NBonline**, the 100% free browser-based IDE powered by **Monaco Editor** and **Pyodide (WebAssembly Python)**!

## Key Features

- 🐍 **Full Python WASM Engine**: Execute real Python 3.11 code locally inside your browser with 0 latency.
- 💬 **Interactive Python \`input()\` Handling**: When Python calls \`input()\`, type your response directly into the **Terminal Input Box** below!
- ⚡ **Multi-Language Support**:
  - Python (\`.py\`)
  - JavaScript & TypeScript (\`.js\`, \`.ts\`)
  - Web Apps with Live Preview (\`.html\`, \`.css\`)
  - Structured Data & Docs (\`.json\`, \`.md\`, \`.sql\`)
- 🎨 **Monaco Editor**: High performance code editing with syntax highlighting, line numbers, word wrap, and autocompletion.
- 🖥️ **Integrated Terminal Sidebar**: Dedicated output logging, prompt responses, system status, and CLI commands.

*Enjoy coding for free with no account or sign-up needed!*
`,
  },
];
