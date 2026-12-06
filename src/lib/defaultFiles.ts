import { FileItem } from '../types';

export const INITIAL_FILES: FileItem[] = [
  {
    id: 'main_py',
    name: 'main.py',
    language: 'python',
    content: `# Welcome to NBonline v4.4 — Modern WebAssembly Python & Polyglot IDE
# Demonstrates multi-file imports and JSON file reading right in your browser!

import utils
import json

def main():
    print("=" * 55)
    print("   🚀 NBonline VS Code Engine — Multi-File Execution")
    print("=" * 55)

    # 1. Access local helper module (utils.py)
    numbers = [15, 28, 42, 99, 67, 84, 12]
    stats = utils.process_data(numbers)
    print("\\n[+] Imported utils.py -> Data Summary:")
    print(f"    - Count: {stats['count']}")
    print(f"    - Mean: {stats['mean']}")
    print(f"    - Min: {stats['min']} | Max: {stats['max']}")

    # 2. Read workspace JSON file (config.json)
    try:
        with open("config.json", "r") as f:
            cfg = json.load(f)
            print(f"\\n[+] Loaded config.json -> Project: {cfg.get('projectName')} (v{cfg.get('version')})")
    except Exception as e:
        print(f"\\n[-] Could not read config.json: {e}")

    # 3. Interactive terminal input
    user_name = input("\\nEnter your developer handle: ")
    print(f"Welcome to NBonline, {user_name}! Try opening 'gui_app.py' or 'plot_app.py'!")

if __name__ == "__main__":
    main()
`,
  },
  {
    id: 'colors_demo_py',
    name: 'colors_demo.py',
    language: 'python',
    content: `# =====================================================================
# 🎨 Python Terminal Colors & Rich Text Demo in NBonline
# Compatible with colorama, termcolor, crayons, rich, and raw ANSI codes!
# =====================================================================

import sys

# 1. Colorama Demo
from colorama import Fore, Back, Style, init
init(autoreset=True)

print(f"{Fore.CYAN}{Style.BRIGHT}==================================================")
print(f"       🌈 PYTHON COLOR LIBRARIES IN NBONLINE")
print(f"{Fore.CYAN}{Style.BRIGHT}==================================================\\n")

print(f"{Fore.RED}🔴 This is vibrant RED text using colorama.Fore.RED")
print(f"{Fore.GREEN}🟢 This is vibrant GREEN text using colorama.Fore.GREEN")
print(f"{Fore.YELLOW}🟡 This is vibrant YELLOW text using colorama.Fore.YELLOW")
print(f"{Fore.BLUE}🔵 This is vibrant BLUE text using colorama.Fore.BLUE")
print(f"{Fore.MAGENTA}🟣 This is vibrant MAGENTA text using colorama.Fore.MAGENTA")
print(f"{Back.GREEN}{Fore.BLACK} 🚀 High-contrast Black text on Green Background {Style.RESET_ALL}\\n")

# 2. Termcolor Demo
from termcolor import colored, cprint
cprint("✔ Success Notification using termcolor.cprint()", "green", attrs=["bold"])
cprint("⚠ System Warning in Yellow on Red background", "yellow", "on_red", attrs=["bold"])
print(colored("✦ Underlined Cyan text using termcolor.colored()", "cyan", attrs=["underline"]))
print()

# 3. Rich Markup Demo
from rich import print as rprint
rprint("[bold white on blue] 📦 RICH CONSOLE ENGINE [/bold white on blue]")
rprint("[bold red]Critical Alert:[/bold red] Database socket retry [dim]exceeded threshold[/dim]")
rprint("[bold green]System Operational:[/bold green] All [cyan]Pyodide WASM engines[/cyan] synchronized!")
print()

# 4. Crayons Demo
import crayons
print(crayons.magenta("Magenta text powered by crayons", bold=True))
print(crayons.yellow("Yellow label powered by crayons"))
print()

# 5. Native 24-bit TrueColor & 256-Color ANSI Sequences
print("🎨 Native TrueColor (24-bit RGB) Demonstration:")
for i in range(0, 256, 32):
    print(f"\\033[38;2;0;{i};118m■\\033[0m", end=" ")
print("\\n")

print(f"{Fore.LIGHTGREEN_EX}{Style.BRIGHT}✔ All Python color libraries verified successfully in NBonline!{Style.RESET_ALL}")
`,
  },
  {
    id: 'gui_app_py',
    name: 'gui_app.py',
    language: 'python',
    content: `# Python Tkinter Full WASM GUI Bridge Demo
# Supports Labels, Entries, Buttons, Checkbuttons, Radiobuttons, Scale sliders, Listboxes, Canvas drawing, and Dialogs!

import tkinter as tk

def create_gui():
    print("Launching Tkinter Full GUI Window...")
    
    root = tk.Tk("NBonline Tkinter Pro Demo")
    
    # Heading & Subtitle
    tk.Label(root, text="🐍 Python Tkinter WASM Desktop Application", fg="#38bdf8", font="bold 14px").pack()
    tk.Label(root, text="Type a message, test slider/canvas, and click Submit:").pack()
    
    # Text Entry
    entry = tk.Entry(root)
    entry.pack()
    
    # Canvas with geometric shapes
    cv = tk.Canvas(root, width=320, height=120, bg="#1e293b")
    cv.pack()
    cv.create_rectangle(20, 20, 140, 90, fill="#38bdf8", outline="#0284c7", width=2)
    cv.create_oval(160, 20, 280, 90, fill="#4edea3", outline="#10b981", width=2)
    cv.create_line(20, 105, 300, 105, fill="#f87171", width=2)
    cv.create_text(150, 60, text="Tkinter Canvas", fill="#ffffff")
    
    # Slider (Scale)
    scale = tk.Scale(root, from_=0, to=100, label="Adjust Parameter Value:")
    scale.pack()
    
    def on_submit():
        val = entry.get() or "Default Value"
        print(f"--> [Tkinter Event] User submitted: '{val}'")
        tk.Label(root, text=f"Submitted: {val}").pack()
        
    tk.Button(root, text="Submit Action", command=on_submit).pack()
    
    root.mainloop()

if __name__ == "__main__":
    create_gui()
`,
  },
  {
    id: 'plot_app_py',
    name: 'plot_app.py',
    language: 'python',
    content: `# Matplotlib Interactive Plot Popup Modal
# Run this script to render a high-resolution Matplotlib plot in a popup modal!

import matplotlib.pyplot as plt
import numpy as np

print("Generating Matplotlib Sine & Cosine Wave Plot...")

# Generate mathematical wave points
x = np.linspace(0, 10, 120)
y1 = np.sin(x)
y2 = np.cos(x)

# Create high quality plot
plt.figure(figsize=(8, 4.5), dpi=120)
plt.plot(x, y1, label='Sin(x)', color='#007acc', linewidth=2)
plt.plot(x, y2, label='Cos(x)', color='#4edea3', linestyle='--', linewidth=2)

plt.title('NBonline Interactive Matplotlib Render', fontsize=14, fontweight='bold', pad=12)
plt.xlabel('X Angle (radians)', fontsize=11)
plt.ylabel('Amplitude', fontsize=11)
plt.grid(True, linestyle=':', alpha=0.6)
plt.legend(loc='upper right')

# plt.show() automatically triggers the Matplotlib Plot Popup Modal in NBonline!
plt.show()
print("Plot window rendered successfully!")
`,
  },
  {
    id: 'query_sql',
    name: 'query.sql',
    language: 'sql',
    content: `-- SQLite3 In-Browser Relational Studio
-- Query sample tables: users, projects, commits

SELECT u.name, u.role, p.title as project, p.language, p.stars
FROM users u
JOIN projects p ON u.id = p.user_id
WHERE p.stars >= 500
ORDER BY p.stars DESC;
`,
  },
  {
    id: 'utils_py',
    name: 'utils.py',
    language: 'python',
    content: `import math

def process_data(data: list) -> dict:
    """
    Utility analysis function imported by main.py
    """
    if not data:
        return {"count": 0, "mean": 0, "min": 0, "max": 0}
        
    total = sum(data)
    count = len(data)
    mean = total / count
    
    return {
        "count": count,
        "sum": total,
        "mean": round(mean, 2),
        "min": min(data),
        "max": max(data)
    }
`,
  },
  {
    id: 'app_js',
    name: 'app.js',
    language: 'javascript',
    content: `// NBonline Client-Side JavaScript Engine
console.log("🚀 Starting NBonline JavaScript Engine...");

const developer = {
  name: "NBonline Developer",
  environment: "Browser WebAssembly",
  features: ["Monaco Editor", "Pyodide WASM", "Tkinter Bridge", "SQL Studio", "LeetCode Arena", "Mechanical Audio"]
};

console.table(developer);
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
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: #1e1e1e;
      color: #cccccc;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
    }
    .card {
      background: #252526;
      border: 1px solid #333333;
      border-radius: 8px;
      padding: 2rem;
      max-width: 440px;
      text-align: center;
      box-shadow: 0 8px 24px rgba(0,0,0,0.4);
    }
    h1 { color: #007acc; margin-top: 0; }
    p { color: #aaaaaa; line-height: 1.5; }
    button {
      background: #0e639c;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 1rem;
    }
    button:hover { background: #1177bb; }
  </style>
</head>
<body>
  <div class="card">
    <h1>NBonline Web Workspace</h1>
    <p>Live Web App preview running in an isolated frame.</p>
    <button onclick="document.getElementById('msg').innerText = 'Triggered at ' + new Date().toLocaleTimeString()">Click Me</button>
    <p id="msg" style="color: #4edea3; font-weight: 600; margin-top: 1rem;"></p>
  </div>
</body>
</html>
`,
  },
  {
    id: 'queries_sql',
    name: 'queries.sql',
    language: 'sql',
    content: `-- =====================================================================
-- 🗄️ SQLite 3.45 WebAssembly Queries
-- Tables available: users, projects, commits, system_logs
-- Run directly with the Play button or use the SQL Studio tab on the sidebar!
-- =====================================================================

-- 1. Query users joined with projects
SELECT u.name, u.role, p.title as project, p.language, p.stars
FROM users u
JOIN projects p ON u.id = p.user_id
ORDER BY p.stars DESC;

-- 2. Aggregate statistics
SELECT p.language, COUNT(*) as project_count, AVG(p.stars) as average_stars
FROM projects p
GROUP BY p.language;

-- 3. System logs recorded by Minimal Linux WASM kernel
SELECT level, subsystem, message, logged_at
FROM system_logs
ORDER BY id DESC;
`,
  },
  {
    id: 'sqlite_demo_py',
    name: 'sqlite_demo.py',
    language: 'python',
    content: `# =====================================================================
# 🐍 Python + SQLite3 in WebAssembly
# Demonstrates in-memory and persistent SQLite operations via Python 3.11!
# =====================================================================

import sqlite3
from rich import print as rprint
from rich.table import Table

rprint("[bold cyan]══════════════════════════════════════════════════════════════[/bold cyan]")
rprint("[bold green]  🚀 Python sqlite3 WebAssembly Database Demonstration[/bold green]")
rprint("[bold cyan]══════════════════════════════════════════════════════════════[/bold cyan]\\n")

# Connect to in-memory SQLite database
conn = sqlite3.connect(":memory:")
cursor = conn.cursor()

# Create table
cursor.execute("""
    CREATE TABLE developers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        specialty TEXT NOT NULL,
        github_stars INTEGER DEFAULT 0
    );
""")

# Insert sample data
developers_data = [
    ("Ada Lovelace", "Analytical Engine & Algorithms", 9999),
    ("Alan Turing", "Decidability & Cryptography", 8888),
    ("Grace Hopper", "Compilers & Flow-Matic", 7777),
    ("Linus Torvalds", "Linux Kernel & Git VCS", 6666),
    ("Guido van Rossum", "Python Language Creator", 5555),
]

cursor.executemany("INSERT INTO developers (name, specialty, github_stars) VALUES (?, ?, ?);", developers_data)
conn.commit()

# Query and render beautiful rich ASCII table
cursor.execute("SELECT id, name, specialty, github_stars FROM developers ORDER BY github_stars DESC;")
rows = cursor.fetchall()

table = Table(title="Top Pioneer Developers (SQLite In-Memory)", title_style="bold magenta")
table.add_column("ID", style="dim", width=4)
table.add_column("Name", style="bold yellow")
table.add_column("Specialty", style="cyan")
table.add_column("Stars", justify="right", style="green")

for row in rows:
    table.add_row(str(row[0]), row[1], row[2], f"{row[3]:,}")

rprint(table)
print(f"\\n✔ Successfully processed {len(rows)} records with SQLite version: {sqlite3.sqlite_version}")
conn.close()
`,
  },
  {
    id: 'linux_os_demo_sh',
    name: 'linux_os_demo.sh',
    language: 'bash',
    content: `#!/bin/bash
# =====================================================================
# 🐧 NBonline OS & Real Linux Kernel 6.1 VM Exploration Script
# =====================================================================

echo "=========================================================="
echo "   NBonline OS Desktop • Real Linux Kernel & WASM VFS"
echo "=========================================================="

echo -e "\\n[1] Kernel Architecture & Uptime:"
uname -a
uptime

echo -e "\\n[2] Memory & Page Allocator (free -m):"
free -m

echo -e "\\n[3] Virtual Ext4 Disk Mounts (df -h):"
df -h

echo -e "\\n[4] Active Kernel Processes:"
ps aux

echo -e "\\n[5] CPU Virtualization Specs:"
cat /proc/cpuinfo | grep -E "model name|cpu MHz|flags" | head -n 3

echo -e "\\n[6] Try these commands in the Terminal or Linux VM window:"
echo "    - startx / desktop    : Switch to OS Desktop Window Manager"
echo "    - neofetch            : Render full system information badge"
echo "    - sqlite3             : Interactive SQLite 3.45 query CLI"
echo "    - dmesg               : View Linux 6.1 kernel ring buffer"
echo "    - ping 1.1.1.1        : Virtual ICMP network test"
echo "=========================================================="
`,
  },
  {
    id: 'config_json',
    name: 'config.json',
    language: 'json',
    content: `{
  "projectName": "NBonline Workspace",
  "version": "5.11.0",
  "runtime": "Linux 6.1 WASM & CPython 3.11",
  "editor": "VS Code Powered Monaco Engine"
}
`,
  },
  {
    id: 'readme_md',
    name: 'README.md',
    language: 'markdown',
    content: `# NBonline v4.4 — WebAssembly Python & Polyglot IDE

A high-performance, browser-based IDE designed to compete directly with desktop VS Code.

## Features

- 🐍 **Multi-File Imports**: \`import utils\`, read/write local workspace files seamlessly.
- 🖼️ **Matplotlib Plot Modals**: Auto-capture plots and display them in interactive high-res popup modals.
- 🖥️ **Python Tkinter & GUI Popups**: Full Python \`tkinter\` DOM bridge with Canvas drawing, sliders, buttons, inputs.
- 🗄️ **SQLite3 SQL Studio**: In-browser relational database query runner, schema inspector, and persistent IndexedDB storage.
- 🐧 **Minimal Linux WASM OS**: Authentic Linux 6.1 terminal with BusyBox coreutils, IndexedDB root ext4 VFS, pipes, redirects, and sqlite3 CLI.
- 🧩 **Extensions Marketplace**: 12+ VS Code style extensions with categories and toggle switches.
- ⌨️ **Mechanical Sound Synthesizer**: Web Audio API Cherry MX Blue/Brown/Red typing sounds.
- ⚔️ **LeetCode Algorithm Arena**: Interactive coding challenges with automated test runner.
- 📜 **Legal Center**: DMCA notice (17 U.S.C. § 512), Terms of Service, Privacy Policy, MIT License.
`,
  },
];
