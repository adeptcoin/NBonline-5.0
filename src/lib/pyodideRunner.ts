/* eslint-disable @typescript-eslint/no-explicit-any */
import { FileItem, GuiWindow, GuiElement } from '../types';
import { formatPythonError, formatErrorForTerminal } from './errorFormatter';

let pyodideInstance: any = null;
let pyodideLoadingPromise: Promise<any> | null = null;

export type PyodideStatus = 'unloaded' | 'loading' | 'ready' | 'error';

let currentStatus: PyodideStatus = 'unloaded';
const statusListeners: Set<(status: PyodideStatus) => void> = new Set();

export function subscribePyodideStatus(listener: (status: PyodideStatus) => void) {
  statusListeners.add(listener);
  listener(currentStatus);
  return () => {
    statusListeners.delete(listener);
  };
}

function setStatus(status: PyodideStatus) {
  currentStatus = status;
  statusListeners.forEach((fn) => fn(status));
}

export async function loadPyodideEngine(): Promise<any> {
  if (pyodideInstance) {
    return pyodideInstance;
  }
  if (pyodideLoadingPromise) {
    return pyodideLoadingPromise;
  }

  setStatus('loading');

  pyodideLoadingPromise = new Promise((resolve, reject) => {
    const checkScript = () => {
      if ((window as any).loadPyodide) {
        (window as any)
          .loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/',
          })
          .then(async (pyodide: any) => {
            pyodideInstance = pyodide;
            try {
              await pyodide.loadPackage('micropip');
              pyodide._micropipLoaded = true;
            } catch (e) {
              console.warn('Auto-loading micropip wheel failed:', e);
            }
            setStatus('ready');
            resolve(pyodide);
          })
          .catch((err: any) => {
            setStatus('error');
            reject(err);
          });
      } else {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
        script.onload = () => {
          (window as any)
            .loadPyodide({
              indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/',
            })
            .then(async (pyodide: any) => {
              pyodideInstance = pyodide;
              try {
                await pyodide.loadPackage('micropip');
                pyodide._micropipLoaded = true;
              } catch (e) {
                console.warn('Auto-loading micropip wheel failed:', e);
              }
              setStatus('ready');
              resolve(pyodide);
            })
            .catch((err: any) => {
              setStatus('error');
              reject(err);
            });
        };
        script.onerror = () => {
          setStatus('error');
          reject(new Error('Failed to load Pyodide CDN script. Check network connection.'));
        };
        document.head.appendChild(script);
      }
    };

    checkScript();
  });

  return pyodideLoadingPromise;
}

export interface RunPythonOptions {
  code: string;
  fileName?: string;
  files?: FileItem[];
  onStdout?: (text: string) => void;
  onStderr?: (text: string) => void;
  onRequestInput?: (promptText: string) => Promise<string>;
  onShowPlot?: (plotDataUrl: string) => void;
  onGuiUpdate?: (windowData: GuiWindow) => void;
  onFileCreatedOrUpdated?: (filename: string, content: string) => void;
}

// Global active GUI state tracked across Python execution
let activeGuiWindow: GuiWindow = {
  id: 'main_tk_win',
  title: 'Python Tkinter Window',
  elements: [],
  isOpen: false,
};

export function getActiveGuiWindow(): GuiWindow {
  return activeGuiWindow;
}

export async function runPythonCode(options: RunPythonOptions): Promise<any> {
  const {
    code,
    fileName = 'main.py',
    files = [],
    onStdout,
    onStderr,
    onRequestInput,
    onShowPlot,
    onGuiUpdate,
    onFileCreatedOrUpdated,
  } = options;

  const pyodide = await loadPyodideEngine();

  // Reset GUI Window state
  activeGuiWindow = {
    id: 'tk_win_' + Date.now(),
    title: 'Python Desktop GUI App',
    elements: [],
    isOpen: false,
  };

  // Set up stdout & stderr redirection
  pyodide.setStdout({
    batched: (str: string) => {
      if (str && onStdout) onStdout(str);
    },
  });

  pyodide.setStderr({
    batched: (str: string) => {
      if (str && onStderr) onStderr(str);
    },
  });

  // Attach JS global callbacks
  (window as any).__nbonline_input_handler = async (promptText: string) => {
    if (!onRequestInput) return '';
    const result = await onRequestInput(promptText || '');
    return String(result !== undefined ? result : '');
  };

  (window as any).__nbonline_show_plot = (dataUrl: string) => {
    if (onShowPlot) {
      onShowPlot(dataUrl);
    }
  };

  // GUI Bridge Event Handlers
  (window as any).__nbonline_gui_create = (title: string, geometryStr?: string) => {
    let width = 480;
    let height = 360;
    if (geometryStr) {
      const match = geometryStr.match(/^(\d+)x(\d+)/);
      if (match) {
        width = parseInt(match[1], 10);
        height = parseInt(match[2], 10);
      }
    }
    activeGuiWindow = {
      id: 'tk_win_' + Date.now(),
      title: title || 'Python Tkinter Window',
      geometry: { width, height },
      elements: [],
      isOpen: true,
    };
    if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
  };

  (window as any).__nbonline_gui_set_title = (title: string) => {
    activeGuiWindow.title = title;
    if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
  };

  const pyToJsObj = (val: any): any => {
    const raw =
      val && typeof val.toJs === 'function'
        ? val.toJs({ dict_converter: Object.fromEntries })
        : val;
    if (raw instanceof Map) {
      const obj: Record<string, any> = {};
      raw.forEach((v, k) => {
        obj[String(k)] = pyToJsObj(v);
      });
      return obj;
    }
    if (Array.isArray(raw)) {
      return raw.map(pyToJsObj);
    }
    return raw;
  };

  (window as any).open_py_dict = (val: any) => pyToJsObj(val);

  (window as any).__nbonline_gui_add_element = (elRaw: any) => {
    const jsEl = pyToJsObj(elRaw) || {};
    const elId = jsEl.id || 'el_' + Math.random().toString(36).substring(2, 9);
    const element: GuiElement = {
      ...jsEl,
      id: elId,
    };

    // Store in window elements
    const existingIdx = activeGuiWindow.elements.findIndex((e) => e.id === elId);
    if (existingIdx >= 0) {
      activeGuiWindow.elements[existingIdx] = element;
    } else {
      activeGuiWindow.elements.push(element);
    }

    if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
    return elId;
  };

  (window as any).__nbonline_gui_update_element = (elId: string, updatesRaw: any) => {
    const updates = pyToJsObj(updatesRaw) || {};
    const existing = activeGuiWindow.elements.find((e) => e.id === elId);
    if (existing) {
      Object.assign(existing, updates);
      if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
    }
  };

  (window as any).__nbonline_gui_render = () => {
    activeGuiWindow.isOpen = true;
    if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
  };

  (window as any).__nbonline_gui_close = () => {
    activeGuiWindow.isOpen = false;
    if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
  };

  (window as any).__nbonline_gui_show_dialog = (dialogDataRaw: any) => {
    const d = pyToJsObj(dialogDataRaw) || {};
    activeGuiWindow.dialog = {
      ...d,
      isOpen: true,
    };
    if (onGuiUpdate) onGuiUpdate({ ...activeGuiWindow });
  };

  // Sync workspace files to Pyodide Emscripten Virtual Filesystem
  try {
    try {
      pyodide.FS.mkdir('/workspace');
    } catch {
      // directory exists
    }

    files.forEach((file) => {
      if (file.name) {
        try {
          pyodide.FS.writeFile('/' + file.name, file.content || '');
          pyodide.FS.writeFile('/workspace/' + file.name, file.content || '');
        } catch {
          // ignore
        }
      }
    });
  } catch (err) {
    console.warn('Error syncing workspace files to Pyodide VFS:', err);
  }

  // Inject Comprehensive Python environment bridge (sys.path, matplotlib, Tkinter, ttk, messagebox, filedialog)
  const pythonBridgeCode = `
import sys
import os
import builtins
import js
import io
import base64
import asyncio

# Configure terminal color environment variables for Python color libraries (rich, termcolor, colorama, etc.)
os.environ["FORCE_COLOR"] = "1"
os.environ["CLICOLOR_FORCE"] = "1"
os.environ["TERM"] = "xterm-256color"
os.environ["COLORTERM"] = "truecolor"
os.environ["PYTHONIOENCODING"] = "utf-8"

# Terminal TTY emulation so color libraries (colorama, termcolor, rich) do not strip ANSI
try:
    sys.stdout.isatty = lambda: True
    sys.stderr.isatty = lambda: True
except Exception:
    pass

# Ensure root and /workspace are in sys.path
if '' not in sys.path:
    sys.path.insert(0, '')
if '/workspace' not in sys.path:
    sys.path.insert(0, '/workspace')

# Async input handler
async def _nbonline_async_input(prompt=""):
    prompt_str = str(prompt)
    val = await js.__nbonline_input_handler(prompt_str)
    return str(val)

builtins._nbonline_input = _nbonline_async_input
builtins.input = _nbonline_async_input

# Matplotlib auto-patch for interactive plot modal
def _patch_matplotlib():
    try:
        import matplotlib
        matplotlib.use('Agg')
        import matplotlib.pyplot as plt

        def _custom_show(*args, **kwargs):
            buf = io.BytesIO()
            plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
            buf.seek(0)
            b64_str = base64.b64encode(buf.read()).decode('utf-8')
            plt.close('all')
            js.__nbonline_show_plot("data:image/png;base64," + b64_str)

        plt.show = _custom_show
    except Exception:
        pass

_patch_matplotlib()

# ==========================================
# Comprehensive Python Tkinter WASM Engine
# ==========================================

# Variables
class Variable:
    def __init__(self, master=None, value=None, name=None):
        self._master = master
        self._value = value
        self._name = name or ("var_" + str(id(self)))
    def set(self, value):
        self._value = value
    def get(self):
        return self._value
    def __str__(self):
        return str(self._value)

class StringVar(Variable):
    def __init__(self, master=None, value="", name=None):
        super().__init__(master, str(value) if value is not None else "", name)
    def get(self):
        return str(self._value) if self._value is not None else ""

class IntVar(Variable):
    def __init__(self, master=None, value=0, name=None):
        super().__init__(master, int(value) if value is not None else 0, name)
    def get(self):
        try:
            return int(self._value)
        except:
            return 0

class DoubleVar(Variable):
    def __init__(self, master=None, value=0.0, name=None):
        super().__init__(master, float(value) if value is not None else 0.0, name)
    def get(self):
        try:
            return float(self._value)
        except:
            return 0.0

class BooleanVar(Variable):
    def __init__(self, master=None, value=False, name=None):
        super().__init__(master, bool(value) if value is not None else False, name)
    def get(self):
        return bool(self._value)

# Tk Root Window
class Tk:
    def __init__(self, className="Tk", screenName=None, baseName=None, sync=0, use=None):
        self.title_str = str(className)
        self.geometry_str = "480x360"
        js.__nbonline_gui_create(self.title_str, self.geometry_str)
        
    def title(self, string=None):
        if string is not None:
            self.title_str = str(string)
            js.__nbonline_gui_set_title(self.title_str)
        return self.title_str
        
    def geometry(self, newGeometry=None):
        if newGeometry:
            self.geometry_str = str(newGeometry)
        return self.geometry_str
        
    def resizable(self, width=None, height=None):
        pass
        
    def configure(self, **kwargs):
        pass
    config = configure
    
    def withdraw(self):
        js.__nbonline_gui_close()
        
    def deiconify(self):
        js.__nbonline_gui_render()
        
    def destroy(self):
        js.__nbonline_gui_close()
        
    def mainloop(self, n=0):
        js.__nbonline_gui_render()

class Toplevel(Tk):
    def __init__(self, master=None, **kwargs):
        super().__init__(className="Toplevel")

# Base Tkinter Widget
class Widget:
    def __init__(self, master=None, widgetName=None, **kwargs):
        self.master = master
        self.id = "el_" + str(id(self))
        self.kwargs = kwargs
        self.binds = {}
        
    def pack(self, **kwargs):
        self.kwargs.update(kwargs)
        self._sync()
        return self
        
    def grid(self, **kwargs):
        self.kwargs.update(kwargs)
        if 'row' in kwargs:
            self.kwargs['gridRow'] = kwargs['row']
        if 'column' in kwargs:
            self.kwargs['gridCol'] = kwargs['column']
        self._sync()
        return self
        
    def place(self, **kwargs):
        self.kwargs.update(kwargs)
        self._sync()
        return self
        
    def bind(self, sequence, func, add=None):
        cb_id = "bind_" + str(id(func))
        js.window[cb_id] = func
        self.binds[sequence] = cb_id
        
    def configure(self, **kwargs):
        self.kwargs.update(kwargs)
        self._sync()
    config = configure
    
    def cget(self, key):
        return self.kwargs.get(key)
    __getitem__ = cget
    
    def __setitem__(self, key, value):
        self.kwargs[key] = value
        self._sync()
        
    def _sync(self):
        pass

class Label(Widget):
    def __init__(self, master=None, text="", textvariable=None, bg=None, fg=None, font=None, **kwargs):
        super().__init__(master, **kwargs)
        self.text = text
        self.textvariable = textvariable
        self.bg = bg or kwargs.get('background')
        self.fg = fg or kwargs.get('foreground')
        self.font = font
        self._sync()
        
    def _sync(self):
        disp_text = str(self.textvariable.get()) if self.textvariable else str(self.text)
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "label",
            "text": disp_text,
            "bg": str(self.bg) if self.bg else "",
            "fg": str(self.fg) if self.fg else "",
            "font": str(self.font) if self.font else ""
        }))

class Button(Widget):
    def __init__(self, master=None, text="", command=None, bg=None, fg=None, font=None, **kwargs):
        super().__init__(master, **kwargs)
        self.text = text
        self.command = command
        self.bg = bg or kwargs.get('background')
        self.fg = fg or kwargs.get('foreground')
        self.font = font
        self._sync()
        
    def _sync(self):
        cmd_id = ""
        if self.command:
            cmd_id = "cmd_" + str(id(self.command))
            js.window[cmd_id] = self.command
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "button",
            "text": str(self.text),
            "cmdId": cmd_id,
            "bg": str(self.bg) if self.bg else "",
            "fg": str(self.fg) if self.fg else "",
            "font": str(self.font) if self.font else ""
        }))

class Entry(Widget):
    def __init__(self, master=None, textvariable=None, show=None, width=None, bg=None, fg=None, **kwargs):
        super().__init__(master, **kwargs)
        self.textvariable = textvariable
        self.show = show
        self.bg = bg
        self.fg = fg
        self._val = str(self.textvariable.get()) if self.textvariable else ""
        self._sync()
        
    def get(self):
        val = js.window["__nbonline_el_val_" + self.id]
        if val is not None:
            self._val = str(val)
            if self.textvariable:
                self.textvariable.set(self._val)
        return self._val
        
    def insert(self, index, string):
        self._val = str(string)
        if self.textvariable:
            self.textvariable.set(self._val)
        self._sync()
        
    def delete(self, first, last=None):
        self._val = ""
        if self.textvariable:
            self.textvariable.set("")
        self._sync()
        
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "entry",
            "value": self._val,
            "bg": str(self.bg) if self.bg else "",
            "fg": str(self.fg) if self.fg else ""
        }))

class Text(Widget):
    def __init__(self, master=None, height=None, width=None, bg=None, fg=None, **kwargs):
        super().__init__(master, **kwargs)
        self.content = ""
        self.bg = bg
        self.fg = fg
        self._sync()
        
    def insert(self, index, chars):
        self.content += str(chars)
        self._sync()
        
    def get(self, index1, index2=None):
        val = js.window["__nbonline_el_val_" + self.id]
        return str(val) if val is not None else self.content
        
    def delete(self, index1, index2=None):
        self.content = ""
        self._sync()
        
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "text",
            "value": self.content,
            "bg": str(self.bg) if self.bg else "",
            "fg": str(self.fg) if self.fg else ""
        }))

class Checkbutton(Widget):
    def __init__(self, master=None, text="", variable=None, command=None, onvalue=1, offvalue=0, **kwargs):
        super().__init__(master, **kwargs)
        self.text = text
        self.variable = variable
        self.command = command
        self.onvalue = onvalue
        self.offvalue = offvalue
        self._sync()
        
    def _sync(self):
        cmd_id = ""
        if self.command:
            cmd_id = "cmd_" + str(id(self.command))
            js.window[cmd_id] = self.command
        checked = bool(self.variable.get()) if self.variable else False
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "checkbox",
            "text": str(self.text),
            "checked": checked,
            "cmdId": cmd_id
        }))

class Radiobutton(Widget):
    def __init__(self, master=None, text="", variable=None, value=None, command=None, **kwargs):
        super().__init__(master, **kwargs)
        self.text = text
        self.variable = variable
        self.value = value
        self.command = command
        self._sync()
        
    def _sync(self):
        cmd_id = ""
        if self.command:
            cmd_id = "cmd_" + str(id(self.command))
            js.window[cmd_id] = self.command
        checked = (self.variable.get() == self.value) if self.variable else False
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "radio",
            "text": str(self.text),
            "value": str(self.value),
            "checked": checked,
            "cmdId": cmd_id
        }))

class Scale(Widget):
    def __init__(self, master=None, from_=0, to=100, orient="horizontal", label="", command=None, variable=None, **kwargs):
        super().__init__(master, **kwargs)
        self.from_ = from_
        self.to = to
        self.label = label
        self.command = command
        self.variable = variable
        self._val = self.from_
        self._sync()
        
    def get(self):
        val = js.window["__nbonline_el_val_" + self.id]
        return float(val) if val is not None else float(self._val)
        
    def set(self, value):
        self._val = float(value)
        if self.variable:
            self.variable.set(self._val)
        self._sync()
        
    def _sync(self):
        cmd_id = ""
        if self.command:
            cmd_id = "cmd_" + str(id(self.command))
            js.window[cmd_id] = self.command
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "scale",
            "from": float(self.from_),
            "to": float(self.to),
            "text": str(self.label),
            "value": float(self._val),
            "cmdId": cmd_id
        }))

class Listbox(Widget):
    def __init__(self, master=None, **kwargs):
        super().__init__(master, **kwargs)
        self.items = []
        self.selected_idx = 0
        self._sync()
        
    def insert(self, index, *elements):
        for el in elements:
            self.items.append(str(el))
        self._sync()
        
    def get(self, first, last=None):
        try:
            idx = int(first)
            return self.items[idx] if 0 <= idx < len(self.items) else ""
        except:
            return ""
            
    def curselection(self):
        val = js.window["__nbonline_el_val_" + self.id]
        return (int(val),) if val is not None else (0,)
        
    def size(self):
        return len(self.items)
        
    def delete(self, first, last=None):
        self.items = []
        self._sync()
        
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "listbox",
            "options": self.items,
            "selectedIdx": self.selected_idx
        }))

class Canvas(Widget):
    def __init__(self, master=None, width=300, height=200, bg="#ffffff", **kwargs):
        super().__init__(master, **kwargs)
        self.width = width
        self.height = height
        self.bg = bg
        self.items = []
        self._sync()
        
    def create_line(self, *coords, fill="black", width=1, **kwargs):
        item_id = len(self.items) + 1
        self.items.append({
            "id": item_id,
            "type": "line",
            "coords": list(coords),
            "fill": fill,
            "width": width
        })
        self._sync()
        return item_id
        
    def create_rectangle(self, *coords, fill="transparent", outline="black", width=1, **kwargs):
        item_id = len(self.items) + 1
        self.items.append({
            "id": item_id,
            "type": "rectangle",
            "coords": list(coords),
            "fill": fill,
            "outline": outline,
            "width": width
        })
        self._sync()
        return item_id
        
    def create_oval(self, *coords, fill="transparent", outline="black", width=1, **kwargs):
        item_id = len(self.items) + 1
        self.items.append({
            "id": item_id,
            "type": "oval",
            "coords": list(coords),
            "fill": fill,
            "outline": outline,
            "width": width
        })
        self._sync()
        return item_id
        
    def create_text(self, x, y, text="", fill="black", font=None, **kwargs):
        item_id = len(self.items) + 1
        self.items.append({
            "id": item_id,
            "type": "text",
            "coords": [x, y],
            "text": text,
            "fill": fill,
            "font": font
        })
        self._sync()
        return item_id
        
    def delete(self, tag_or_id):
        if tag_or_id == "all":
            self.items = []
        else:
            self.items = [i for i in self.items if i.get("id") != tag_or_id]
        self._sync()
        
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "canvas",
            "width": int(self.width),
            "height": int(self.height),
            "bg": str(self.bg),
            "canvasItems": self.items
        }))

class Frame(Widget):
    def __init__(self, master=None, bg=None, **kwargs):
        super().__init__(master, **kwargs)
        self.bg = bg
        self._sync()
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "frame",
            "bg": str(self.bg) if self.bg else ""
        }))

class LabelFrame(Widget):
    def __init__(self, master=None, text="", bg=None, **kwargs):
        super().__init__(master, **kwargs)
        self.text = text
        self.bg = bg
        self._sync()
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "labelframe",
            "text": str(self.text),
            "bg": str(self.bg) if self.bg else ""
        }))

class Message(Label):
    pass

class Scrollbar(Widget):
    pass

class Spinbox(Widget):
    def __init__(self, master=None, from_=0, to=10, textvariable=None, **kwargs):
        super().__init__(master, **kwargs)
        self.from_ = from_
        self.to = to
        self.textvariable = textvariable
        self._sync()
    def _sync(self):
        js.__nbonline_gui_add_element(js.open_py_dict({
            "id": self.id,
            "type": "spinbox",
            "from": float(self.from_),
            "to": float(self.to)
        }))

# Menu system
class Menu(Widget):
    def __init__(self, master=None, **kwargs):
        super().__init__(master, **kwargs)
        self.items = []
    def add_command(self, label="", command=None):
        cmd_id = ""
        if command:
            cmd_id = "cmd_" + str(id(command))
            js.window[cmd_id] = command
        self.items.append({"label": label, "cmdId": cmd_id})
    def add_separator(self):
        self.items.append({"isSeparator": True, "label": ""})
    def add_cascade(self, label="", menu=None):
        self.items.append({"label": label, "subItems": menu.items if menu else []})

# Dialogs & Messagebox
class _MessageBox:
    def showinfo(self, title, message):
        js.__nbonline_gui_show_dialog(js.open_py_dict({"type": "info", "title": str(title), "message": str(message)}))
    def showwarning(self, title, message):
        js.__nbonline_gui_show_dialog(js.open_py_dict({"type": "warning", "title": str(title), "message": str(message)}))
    def showerror(self, title, message):
        js.__nbonline_gui_show_dialog(js.open_py_dict({"type": "error", "title": str(title), "message": str(message)}))
    def askyesno(self, title, message):
        js.__nbonline_gui_show_dialog(js.open_py_dict({"type": "question", "title": str(title), "message": str(message)}))
        return True
    def askokcancel(self, title, message):
        return True
    def askretrycancel(self, title, message):
        return True

messagebox = _MessageBox()

class _FileDialog:
    def askopenfilename(self, **kwargs):
        return "data.csv"
    def asksaveasfilename(self, **kwargs):
        return "output.txt"
    def askdirectory(self, **kwargs):
        return "/workspace"

filedialog = _FileDialog()

# ttk Themed Widgets
class _TTK:
    Combobox = Widget
    Progressbar = Widget
    Notebook = Widget
    Treeview = Widget
    Button = Button
    Label = Label
    Entry = Entry
    Checkbutton = Checkbutton
    Radiobutton = Radiobutton
    Scale = Scale
    Frame = Frame
    LabelFrame = LabelFrame
    Scrollbar = Scrollbar

ttk = _TTK()

# Mock tkinter package in sys.modules
class _TkinterPackage:
    Tk = Tk
    Toplevel = Toplevel
    Label = Label
    Button = Button
    Entry = Entry
    Text = Text
    Checkbutton = Checkbutton
    Radiobutton = Radiobutton
    Scale = Scale
    Listbox = Listbox
    Canvas = Canvas
    Frame = Frame
    LabelFrame = LabelFrame
    Message = Message
    Scrollbar = Scrollbar
    Spinbox = Spinbox
    Menu = Menu
    StringVar = StringVar
    IntVar = IntVar
    DoubleVar = DoubleVar
    BooleanVar = BooleanVar
    messagebox = messagebox
    filedialog = filedialog
    ttk = ttk
    Widget = Widget
    END = "end"
    BOTH = "both"
    X = "x"
    Y = "y"
    LEFT = "left"
    RIGHT = "right"
    TOP = "top"
    BOTTOM = "bottom"
    HORIZONTAL = "horizontal"
    VERTICAL = "vertical"

sys.modules['tkinter'] = _TkinterPackage()
sys.modules['Tkinter'] = _TkinterPackage()
sys.modules['tkinter.messagebox'] = messagebox
sys.modules['tkinter.filedialog'] = filedialog
sys.modules['tkinter.ttk'] = ttk

# ==========================================
# Comprehensive colorama WASM Implementation
# ==========================================
class _AnsiFore:
    BLACK           = '\\033[30m'
    RED             = '\\033[31m'
    GREEN           = '\\033[32m'
    YELLOW          = '\\033[33m'
    BLUE            = '\\033[34m'
    MAGENTA         = '\\033[35m'
    CYAN            = '\\033[36m'
    WHITE           = '\\033[37m'
    RESET           = '\\033[39m'

    LIGHTBLACK_EX   = '\\033[90m'
    LIGHTRED_EX     = '\\033[91m'
    LIGHTGREEN_EX   = '\\033[92m'
    LIGHTYELLOW_EX  = '\\033[93m'
    LIGHTBLUE_EX    = '\\033[94m'
    LIGHTMAGENTA_EX = '\\033[95m'
    LIGHTCYAN_EX    = '\\033[96m'
    LIGHTWHITE_EX   = '\\033[97m'

class _AnsiBack:
    BLACK           = '\\033[40m'
    RED             = '\\033[41m'
    GREEN           = '\\033[42m'
    YELLOW          = '\\033[43m'
    BLUE            = '\\033[44m'
    MAGENTA         = '\\033[45m'
    CYAN            = '\\033[46m'
    WHITE           = '\\033[47m'
    RESET           = '\\033[49m'

    LIGHTBLACK_EX   = '\\033[100m'
    LIGHTRED_EX     = '\\033[101m'
    LIGHTGREEN_EX   = '\\033[102m'
    LIGHTYELLOW_EX  = '\\033[103m'
    LIGHTBLUE_EX    = '\\033[104m'
    LIGHTMAGENTA_EX = '\\033[105m'
    LIGHTCYAN_EX    = '\\033[106m'
    LIGHTWHITE_EX   = '\\033[107m'

class _AnsiStyle:
    BRIGHT    = '\\033[1m'
    DIM       = '\\033[2m'
    NORMAL    = '\\033[22m'
    RESET_ALL = '\\033[0m'

class _AnsiCursor:
    @staticmethod
    def UP(n=1): return f'\\033[{n}A'
    @staticmethod
    def DOWN(n=1): return f'\\033[{n}B'
    @staticmethod
    def FORWARD(n=1): return f'\\033[{n}C'
    @staticmethod
    def BACK(n=1): return f'\\033[{n}D'
    @staticmethod
    def POS(x=1, y=1): return f'\\033[{y};{x}H'

Fore = _AnsiFore()
Back = _AnsiBack()
Style = _AnsiStyle()
Cursor = _AnsiCursor()

def _colorama_init(autoreset=False, convert=None, strip=False, wrap=True):
    if not getattr(sys.stdout, '_nbonline_orig_write', None):
        sys.stdout._nbonline_orig_write = sys.stdout.write
    if autoreset:
        if not getattr(sys.stdout, '_nbonline_autoreset_active', False):
            _orig_write = sys.stdout._nbonline_orig_write
            def _autoreset_write(s):
                res = _orig_write(s)
                if s and ('\\n' in str(s)):
                    _orig_write(Style.RESET_ALL)
                return res
            sys.stdout.write = _autoreset_write
            sys.stdout._nbonline_autoreset_active = True
    else:
        _colorama_deinit()

def _colorama_deinit():
    if getattr(sys.stdout, '_nbonline_orig_write', None):
        sys.stdout.write = sys.stdout._nbonline_orig_write
        sys.stdout._nbonline_autoreset_active = False

def _colorama_reinit():
    pass

from contextlib import contextmanager as _ctx_cm
@_ctx_cm
def _colorama_text():
    try:
        yield
    finally:
        sys.stdout.write(Style.RESET_ALL)

class _ColoramaPackage:
    Fore = Fore
    Back = Back
    Style = Style
    Cursor = Cursor
    AnsiFore = _AnsiFore
    AnsiBack = _AnsiBack
    AnsiStyle = _AnsiStyle
    AnsiCursor = _AnsiCursor
    init = staticmethod(_colorama_init)
    deinit = staticmethod(_colorama_deinit)
    reinit = staticmethod(_colorama_reinit)
    colorama_text = staticmethod(_colorama_text)
    AnsiToWin32 = object

sys.modules['colorama'] = _ColoramaPackage()
sys.modules['colorama.ansi'] = _ColoramaPackage()
sys.modules['colorama.initialise'] = _ColoramaPackage()
sys.modules['colorama.ansitowin32'] = _ColoramaPackage()
sys.modules['colorama.winterm'] = _ColoramaPackage()

# ==========================================
# Comprehensive termcolor WASM Implementation
# ==========================================
_TC_ATTRIBUTES = {
    'bold': 1, 'dark': 2, 'underline': 4, 'blink': 5,
    'reverse': 7, 'concealed': 8, 'strike': 9,
}
_TC_HIGHLIGHTS = {
    'on_black': 40, 'on_grey': 40, 'on_red': 41, 'on_green': 42,
    'on_yellow': 43, 'on_blue': 44, 'on_magenta': 45, 'on_cyan': 46,
    'on_white': 47, 'on_light_grey': 100, 'on_dark_grey': 100,
    'on_light_red': 101, 'on_light_green': 102, 'on_light_yellow': 103,
    'on_light_blue': 104, 'on_light_magenta': 105, 'on_light_cyan': 106,
    'on_light_white': 107,
}
_TC_COLORS = {
    'black': 30, 'grey': 30, 'red': 31, 'green': 32, 'yellow': 33,
    'blue': 34, 'magenta': 35, 'cyan': 36, 'white': 37,
    'light_grey': 90, 'dark_grey': 90, 'light_red': 91,
    'light_green': 92, 'light_yellow': 93, 'light_blue': 94,
    'light_magenta': 95, 'light_cyan': 96, 'light_white': 97,
}
_TC_RESET = '\\033[0m'

def _termcolor_colored(text, color=None, on_color=None, attrs=None, no_color=None, force_color=True):
    res = str(text)
    codes = []
    if color is not None:
        c = _TC_COLORS.get(str(color).lower())
        if c: codes.append(str(c))
    if on_color is not None:
        h = _TC_HIGHLIGHTS.get(str(on_color).lower())
        if h: codes.append(str(h))
    if attrs is not None:
        if isinstance(attrs, str): attrs = [attrs]
        for a in attrs:
            ac = _TC_ATTRIBUTES.get(str(a).lower())
            if ac: codes.append(str(ac))
    if codes:
        return f"\\033[{';'.join(codes)}m{res}{_TC_RESET}"
    return res

def _termcolor_cprint(text, color=None, on_color=None, attrs=None, **kwargs):
    print(_termcolor_colored(text, color=color, on_color=on_color, attrs=attrs), **kwargs)

class _TermcolorPackage:
    colored = staticmethod(_termcolor_colored)
    cprint = staticmethod(_termcolor_cprint)
    ATTRIBUTES = _TC_ATTRIBUTES
    HIGHLIGHTS = _TC_HIGHLIGHTS
    COLORS = _TC_COLORS
    RESET = _TC_RESET

sys.modules['termcolor'] = _TermcolorPackage()
sys.modules['termcolor.termcolor'] = _TermcolorPackage()

# ==========================================
# Comprehensive crayons WASM Implementation
# ==========================================
class _CrayonString:
    def __init__(self, color_code, text, bold=False):
        self.color_code = color_code
        self.text = str(text)
        self.bold = bold
    def __str__(self):
        b = '\\033[1m' if self.bold else ''
        return f"{b}{self.color_code}{self.text}\\033[0m"
    def __repr__(self):
        return self.__str__()
    def __add__(self, other):
        return str(self) + str(other)
    def __radd__(self, other):
        return str(other) + str(self)

class _CrayonsPackage:
    @staticmethod
    def red(s, bold=False): return _CrayonString('\\033[31m', s, bold)
    @staticmethod
    def green(s, bold=False): return _CrayonString('\\033[32m', s, bold)
    @staticmethod
    def yellow(s, bold=False): return _CrayonString('\\033[33m', s, bold)
    @staticmethod
    def blue(s, bold=False): return _CrayonString('\\033[34m', s, bold)
    @staticmethod
    def magenta(s, bold=False): return _CrayonString('\\033[35m', s, bold)
    @staticmethod
    def cyan(s, bold=False): return _CrayonString('\\033[36m', s, bold)
    @staticmethod
    def white(s, bold=False): return _CrayonString('\\033[37m', s, bold)
    @staticmethod
    def black(s, bold=False): return _CrayonString('\\033[30m', s, bold)
    @staticmethod
    def normal(s, bold=False): return _CrayonString('', s, bold)
    @staticmethod
    def clean(s):
        import re as _re
        return _re.sub(r'\\033\\[[0-9;]*m', '', str(s))
    @staticmethod
    def disable(): pass

sys.modules['crayons'] = _CrayonsPackage()

# ==========================================
# Comprehensive colors/ansicolors Engine
# ==========================================
class _ColorsPackage:
    @staticmethod
    def color(s, fg=None, bg=None, style=None):
        return _termcolor_colored(s, color=fg, on_color=f"on_{bg}" if bg else None, attrs=[style] if style else None)
    @staticmethod
    def red(s): return _termcolor_colored(s, 'red')
    @staticmethod
    def green(s): return _termcolor_colored(s, 'green')
    @staticmethod
    def yellow(s): return _termcolor_colored(s, 'yellow')
    @staticmethod
    def blue(s): return _termcolor_colored(s, 'blue')
    @staticmethod
    def magenta(s): return _termcolor_colored(s, 'magenta')
    @staticmethod
    def cyan(s): return _termcolor_colored(s, 'cyan')
    @staticmethod
    def white(s): return _termcolor_colored(s, 'white')
    @staticmethod
    def bold(s): return _termcolor_colored(s, attrs=['bold'])
    @staticmethod
    def underline(s): return _termcolor_colored(s, attrs=['underline'])

sys.modules['colors'] = _ColorsPackage()
sys.modules['ansicolors'] = _ColorsPackage()

# ==========================================
# Comprehensive rich WASM Implementation
# ==========================================
import re as _rich_re

_RICH_TAG_MAP = {
    'bold': '\\033[1m', 'b': '\\033[1m',
    'dim': '\\033[2m', 'd': '\\033[2m',
    'italic': '\\033[3m', 'i': '\\033[3m',
    'underline': '\\033[4m', 'u': '\\033[4m',
    'strike': '\\033[9m', 's': '\\033[9m',
    'reverse': '\\033[7m',
    'red': '\\033[31m', 'green': '\\033[32m', 'yellow': '\\033[33m',
    'blue': '\\033[34m', 'magenta': '\\033[35m', 'cyan': '\\033[36m',
    'white': '\\033[37m', 'black': '\\033[30m',
    'bright_red': '\\033[91m', 'bright_green': '\\033[92m',
    'bright_yellow': '\\033[93m', 'bright_blue': '\\033[94m',
    'bright_magenta': '\\033[95m', 'bright_cyan': '\\033[96m',
    'bright_white': '\\033[97m', 'bright_black': '\\033[90m',
    'on red': '\\033[41m', 'on green': '\\033[42m', 'on yellow': '\\033[43m',
    'on blue': '\\033[44m', 'on magenta': '\\033[45m', 'on cyan': '\\033[46m',
    'on white': '\\033[47m', 'on black': '\\033[40m',
}

def _rich_parse_markup(text):
    s = str(text)
    def _repl_open(m):
        tag = m.group(1).strip()
        if tag in ('/', 'reset'):
            return '\\033[0m'
        parts = tag.split()
        codes = []
        i = 0
        while i < len(parts):
            p = parts[i]
            if p == 'on' and i + 1 < len(parts):
                bg = f"on {parts[i+1]}"
                if bg in _RICH_TAG_MAP:
                    codes.append(_RICH_TAG_MAP[bg])
                i += 2
                continue
            if p in _RICH_TAG_MAP:
                codes.append(_RICH_TAG_MAP[p])
            i += 1
        return ''.join(codes) if codes else m.group(0)

    def _repl_close(m):
        return '\\033[0m'

    s = _rich_re.sub(r'\\[/([^\\]]*)\\]', _repl_close, s)
    s = _rich_re.sub(r'\\[([a-zA-Z0-9_\\s]+)\\]', _repl_open, s)
    return s

class _RichTable:
    def __init__(self, *headers, title=None, title_style=None, show_header=True, header_style="bold cyan", border_style="dim", **kwargs):
        self.title = title
        self.title_style = title_style
        self.show_header = show_header
        self.header_style = header_style
        self.border_style = border_style
        self.columns = []
        self.rows = []
        for h in headers:
            self.add_column(str(h))

    def add_column(self, header="", footer="", style=None, justify="left", width=None, no_wrap=False, **kwargs):
        self.columns.append({
            "header": str(header),
            "style": style,
            "justify": justify,
            "width": width,
        })

    def add_row(self, *renderables, style=None, **kwargs):
        self.rows.append([str(r) for r in renderables])

    def add_section(self):
        self.rows.append(None)

    def _style_cell(self, text, style, width, justify):
        raw = str(text)
        if justify == "right":
            padded = raw.rjust(width)
        elif justify == "center":
            padded = raw.center(width)
        else:
            padded = raw.ljust(width)
        if style:
            return _rich_parse_markup(f"[{style}]{padded}[/{style}]")
        return padded

    def _render(self):
        col_count = max(len(self.columns), max((len(r) for r in self.rows if r is not None), default=0))
        if col_count == 0:
            return ""
        while len(self.columns) < col_count:
            self.columns.append({"header": "", "style": None, "justify": "left", "width": None})

        widths = []
        for idx, col in enumerate(self.columns):
            w = len(col["header"])
            for r in self.rows:
                if r is not None and idx < len(r):
                    w = max(w, len(r[idx]))
            if col["width"] is not None:
                w = max(w, int(col["width"]))
            widths.append(max(w, 1))

        top = "┏" + "┳".join("━" * (w + 2) for w in widths) + "┓"
        mid = "┡" + "╇".join("━" * (w + 2) for w in widths) + "┩"
        sec = "├" + "┼".join("─" * (w + 2) for w in widths) + "┤"
        bot = "└" + "┴".join("─" * (w + 2) for w in widths) + "┘"

        lines = []
        if self.title:
            total_w = sum(w + 3 for w in widths) + 1
            t_txt = str(self.title).center(total_w)
            lines.append(_rich_parse_markup(f"[{self.title_style}]{t_txt}[/{self.title_style}]") if self.title_style else t_txt)

        lines.append(top)
        if self.show_header:
            hdr_cells = [
                " " + self._style_cell(self.columns[i]["header"], self.header_style, widths[i], self.columns[i]["justify"]) + " "
                for i in range(col_count)
            ]
            lines.append("┃" + "┃".join(hdr_cells) + "┃")
            lines.append(mid)

        for r in self.rows:
            if r is None:
                lines.append(sec)
                continue
            row_cells = []
            for i in range(col_count):
                val = r[i] if i < len(r) else ""
                row_cells.append(" " + self._style_cell(val, self.columns[i]["style"], widths[i], self.columns[i]["justify"]) + " ")
            lines.append("│" + "│".join(row_cells) + "│")

        lines.append(bot)
        return "\\n".join(lines)

    def __str__(self):
        return self._render()

def _rich_render_arg(a):
    if hasattr(a, '_render') and callable(a._render):
        return a._render()
    return _rich_parse_markup(a)

def _rich_print(*args, **kwargs):
    parsed = [_rich_render_arg(a) for a in args]
    print(*parsed, **kwargs)

class _RichConsole:
    def __init__(self, *args, **kwargs):
        pass
    def print(self, *args, **kwargs):
        style = kwargs.pop('style', None)
        if style:
            styled_args = [a._render() if hasattr(a, '_render') else f"[{style}]{a}[/{style}]" for a in args]
            _rich_print(*styled_args, **kwargs)
        else:
            _rich_print(*args, **kwargs)
    def log(self, *args, **kwargs):
        _rich_print("[dim cyan][LOG][/dim cyan]", *args, **kwargs)
    def rule(self, title="", **kwargs):
        t = f" {title} " if title else ""
        line = "─" * max(10, 30 - len(t) // 2)
        _rich_print(f"[cyan]{line}{t}{line}[/cyan]")
    def status(self, status_text, **kwargs):
        from contextlib import contextmanager as _cm_st
        @_cm_st
        def _st():
            _rich_print(f"[dim yellow]⏳ {status_text}...[/dim yellow]")
            yield
            _rich_print(f"[green]✔ Done: {status_text}[/green]")
        return _st()

class _RichPackage:
    print = staticmethod(_rich_print)
    Console = _RichConsole
    console = _RichConsole()

class _RichConsoleModule:
    Console = _RichConsole

class _RichTableModule:
    Table = _RichTable

sys.modules['rich'] = _RichPackage()
sys.modules['rich.console'] = _RichConsoleModule()
sys.modules['rich.table'] = _RichTableModule()
`;

  try {
    // Run setup python code
    await pyodide.runPythonAsync(pythonBridgeCode);

    // Ensure micropip is pre-loaded if micropip or requests or pip commands are present
    if (code.includes('micropip') || code.includes('requests') || code.includes('pip')) {
      await ensureMicropipLoaded(pyodide);
    }

    // Auto-detect and load popular Python packages
    if (code.includes('matplotlib')) {
      if (onStdout) onStdout('[NBonline] Loading matplotlib package...\n');
      await installPyodidePackage('matplotlib');
      await pyodide.runPythonAsync(pythonBridgeCode);
    }
    if (code.includes('numpy')) {
      await installPyodidePackage('numpy');
    }
    if (code.includes('pandas')) {
      await installPyodidePackage('pandas');
    }
    if (code.includes('scipy')) {
      await installPyodidePackage('scipy');
    }
    if (code.includes('sympy')) {
      await installPyodidePackage('sympy');
    }
    if (code.includes('sqlite3')) {
      await installPyodidePackage('sqlite3');
    }
    if (code.includes('requests')) {
      await installPyodidePackage('requests');
    }

    const hasInputCall = /\binput\s*\(/.test(code);

    let result: any;
    if (hasInputCall) {
      // Safe transform with await input wrapper
      try {
        const transformedCode = code.replace(/\binput\s*\(([^)]*)\)/g, '(await _nbonline_input($1))');
        result = await pyodide.runPythonAsync(transformedCode);
      } catch {
        result = await pyodide.runPythonAsync(code);
      }
    } else {
      result = await pyodide.runPythonAsync(code);
    }

    // Sync any newly created or modified files in Pyodide VFS back to workspace
    if (onFileCreatedOrUpdated) {
      try {
        const rootFiles = pyodide.FS.readdir('/');
        for (const fname of rootFiles) {
          if (
            fname !== '.' &&
            fname !== '..' &&
            fname !== 'workspace' &&
            fname !== 'tmp' &&
            fname !== 'dev' &&
            fname !== 'proc' &&
            fname !== 'lib' &&
            fname !== 'home'
          ) {
            try {
              const stat = pyodide.FS.stat('/' + fname);
              if (pyodide.FS.isFile(stat.mode)) {
                const content = pyodide.FS.readFile('/' + fname, { encoding: 'utf8' });
                onFileCreatedOrUpdated(fname, content);
              }
            } catch {
              // ignore
            }
          }
        }
      } catch {
        // ignore
      }
    }

    return result;
  } catch (err: any) {
    const formatted = formatPythonError(err, code, fileName);
    const textOutput = formatErrorForTerminal(formatted);
    if (onStderr) onStderr(textOutput);
    throw err;
  }
}

export async function ensureMicropipLoaded(engineInstance?: any): Promise<any> {
  const engine = engineInstance || (await loadPyodideEngine());
  try {
    if (!engine._micropipLoaded) {
      await engine.loadPackage('micropip');
      engine._micropipLoaded = true;
    }
  } catch (err) {
    console.warn('Failed to pre-load micropip package:', err);
  }
  return engine;
}

export async function installPyodidePackage(packageName: string, onOutput?: (msg: string) => void): Promise<void> {
  const pyodide = await loadPyodideEngine();
  const pkg = packageName.trim().toLowerCase();
  if (!pkg) return;

  if (onOutput) onOutput(`[PIP] Preparing installation for "${pkg}"...`);

  // Always ensure micropip JS package is loaded first
  await ensureMicropipLoaded(pyodide);

  if (pkg === 'micropip') {
    if (onOutput) onOutput(`[PIP] "micropip" is already active in WASM runtime.`);
    return;
  }

  // First try core Pyodide wheel loader
  try {
    if (onOutput) onOutput(`[PIP] Checking core Pyodide wheel repository for "${pkg}"...`);
    await pyodide.loadPackage(pkg);
    if (onOutput) onOutput(`[PIP] Installed "${pkg}" via Pyodide core wheel repository.`);
    return;
  } catch {
    if (onOutput) onOutput(`[PIP] "${pkg}" not in standard core wheels. Fetching from PyPI via micropip...`);
  }

  // Fallback to micropip in Python
  try {
    const installScript = `
import micropip
await micropip.install('${pkg}')
`;
    await pyodide.runPythonAsync(installScript);
    if (onOutput) onOutput(`[PIP] Installed "${pkg}" successfully via micropip.`);
  } catch (err: any) {
    const errorMsg = err?.message || String(err);
    if (onOutput) onOutput(`[ERROR] Failed to install "${pkg}": ${errorMsg}`);
    throw new Error(errorMsg);
  }
}
