# Privacy Policy — NBonline Studios

**Last Updated:** July 2026  
**Effective Date:** July 1, 2026  
**Publisher:** NBonline Studios (Independent Non-Profit Web Service Platform)  
**Contact:** [hello.nbonline@outlook.com](mailto:hello.nbonline@outlook.com) | [legal.nbonline@outlook.com](mailto:legal.nbonline@outlook.com)

---

## 🔒 1. Our Privacy Commitment

At **NBonline Studios**, we believe privacy is a fundamental human right. Traditional cloud IDEs and data science platforms send your code, datasets, and personal credentials to remote virtual servers, where they may be logged, analyzed, or stored indefinitely.

**NBonline is fundamentally architected differently.** By leveraging client-side WebAssembly technology (Pyodide), NBonline executes your code and processes your data directly inside your browser on your own machine. We do not operate code-execution servers, we do not monitor your sessions, and we have zero access to what you create or compute.

---

## 🚫 2. Information We Do Not Collect

Because NBonline operates client-side, we strictly adhere to a **zero-telemetry, zero-collection policy**:

- **No Code or Notebook Collection:** We do not receive, inspect, log, or store your Python scripts, Jupyter Notebooks (`.ipynb`), Markdown files, or project code.
- **No Dataset or File Harvesting:** Any CSV, JSON, image, database, or binary file you upload into the virtual file system remains strictly in your local browser sandbox.
- **No Personal Identifiable Information (PII):** We do not require account registration, passwords, email addresses, names, or phone numbers to use the core IDE or Notebook features.
- **No Tracking Cookies or Analytics:** We do not employ third-party advertising trackers, Google Analytics, telemetry beacons, or session recording tools (such as Hotjar or FullStory).
- **No IP Address Logging:** Our static web hosting does not maintain identifiable user logs of browsing activity or execution sessions.

---

## 💾 3. Local Storage & Client-Side Data

NBonline utilizes standard web browser storage APIs (**localStorage** and **IndexedDB**) solely to enable persistent functionality between browser sessions on your local device:

### What Is Stored Locally:
1. **Notebooks & Workspace Files:** Code cells, markdown cells, and files saved within the virtual file system (VFS).
2. **User Interface Preferences:** Selected editor theme (Dark, Light, High Contrast), font sizes, editor keybindings (Standard vs. Vim mode), and autosave configuration.
3. **Execution State & History:** Local cell outputs, snapshot histories, and command palette recents.
4. **Locally Cached Packages & Models:** Downloaded Pyodide packages, micropip wheels, and cached model weights (Transformers.js / WebLLM) to accelerate subsequent load times.

### User Control & Data Deletion:
- Your local data never leaves your browser.
- You maintain 100% control over your data. You can delete all locally stored projects and settings at any time by:
  - Using the **Clear Workspace / Factory Reset** button inside the NBonline Settings panel.
  - Or clearing your browser's site data/cookies for the NBonline domain via your browser settings.

---

## 🌐 4. Third-Party Services & CDNs

To deliver a rich, modern development experience without bundling hundreds of gigabytes of libraries, NBonline dynamically fetches certain open-source assets from public content delivery networks (CDNs):

| Resource | Provider | Purpose | Data Transmitted |
| :--- | :--- | :--- | :--- |
| **Typography** | Google Fonts | Rendering JetBrains Mono and Geist fonts | Standard HTTP request headers (IP address, User-Agent) cached by browser |
| **Python WASM Packages** | JSDelivr / Pyodide CDN | Downloading pre-compiled Python 3.11 wheels (NumPy, PyTorch, Pandas) | Standard static asset request; no user code transmitted |
| **Static Web Hosting** | Firebase / Netlify | Delivering static HTML, CSS, and JS application bundles | Standard CDN edge access logs |

These external services operate under industry-standard caching practices and their own respective privacy policies.

---

## 🤖 5. Artificial Intelligence & Copilot Privacy

NBonline offers both client-side and cloud-based AI assistance. You have complete transparency and control over how AI models interact with your code:

### 1. In-Browser Local AI (Transformers.js & WebLLM)
- Models run **100% on your local hardware** using browser WebAssembly and WebGPU.
- No network requests are made during inference.
- Your code, prompts, and completions never leave your device.

### 2. Cloud AI Integration (Groq LLaMA 3.3)
- If you choose to enable Groq cloud acceleration, you provide your own personal API key.
- Your API key is stored strictly in your browser's local storage and is never transmitted to NBonline Studios.
- When you explicitly trigger an AI action (e.g., "Explain Code", "Fix Error", or "Generate Unit Tests"), only the active cell code and user prompt are transmitted directly from your browser to Groq's secure API endpoint.
- Groq processes requests according to their developer API terms and does not use API payload data to train public models.

---

## 👶 6. Children's Privacy (COPPA Compliance)

NBonline is a general-purpose programming tool and educational resource. It is not directed to children under the age of 13. Because NBonline does not collect any personal data from any user, we do not knowingly solicit or collect personal information from children under 13.

If a parent or guardian discovers that an underage child has provided personal information to third-party CDNs through their browser, they may contact us or clear their browser cache and history.

---

## 🔄 7. Changes to This Privacy Policy

We may periodically revise this Privacy Policy to reflect platform enhancements or changes in regulatory standards. When updates occur, the "Last Updated" date at the top of this document will be revised.

Because we do not collect user emails, we recommend checking this document periodically. Continued use of NBonline after policy modifications signifies your understanding and acceptance of the revised terms.

---

## 📬 8. Contact & Data Protection Officer

For privacy inquiries, technical audits, or questions regarding data protection, please contact:

- **General Inquiries & Support:** [hello.nbonline@outlook.com](mailto:hello.nbonline@outlook.com)
- **Privacy & Legal Affairs:** [legal.nbonline@outlook.com](mailto:legal.nbonline@outlook.com)

*NBonline Studios — Independent Non-Profit Web Service Platform*  
*© 2026 NBonline Studios. All rights reserved.*
