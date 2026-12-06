import { FileItem } from '../types';

/**
 * Filter all HTML files available in the workspace.
 */
export function getWorkspaceHtmlFiles(files: FileItem[]): FileItem[] {
  return files.filter(
    (f) =>
      f.language === 'html' ||
      f.name.toLowerCase().endsWith('.html') ||
      f.name.toLowerCase().endsWith('.htm')
  );
}

/**
 * Clean and match a relative link/src to a workspace file.
 * Handles paths like: "about.html", "./about.html", "/about.html", "css/style.css"
 */
export function findMatchingWorkspaceFile(
  relPath: string,
  allFiles: FileItem[]
): FileItem | undefined {
  if (!relPath) return undefined;
  
  // Strip URL params and anchors: "about.html?id=1#top" -> "about.html"
  const clean = relPath.trim().replace(/^(\.\/|\/)/, '').split('?')[0].split('#')[0].toLowerCase();
  if (!clean) return undefined;

  const fileNameOnly = clean.split('/').pop() || clean;

  // 1. Exact match on full name
  let matched = allFiles.find((f) => f.name.toLowerCase() === clean);
  if (matched) return matched;

  // 2. Match by filename only (flat workspace lookup)
  matched = allFiles.find((f) => f.name.toLowerCase() === fileNameOnly);
  if (matched) return matched;

  // 3. Match without extension if .html is omitted
  if (!clean.endsWith('.html') && !clean.endsWith('.htm')) {
    matched = allFiles.find(
      (f) =>
        f.name.toLowerCase() === `${clean}.html` ||
        f.name.toLowerCase() === `${fileNameOnly}.html`
    );
    if (matched) return matched;
  }

  return undefined;
}

export interface PreviewBundleOptions {
  enableNavigationInterceptor?: boolean;
  enableConsoleInterceptor?: boolean;
  activeHtmlFileId?: string;
}

/**
 * Bundles the selected HTML file with its locally referenced assets (CSS, JS, SVG images)
 * without cross-page pollution or duplicate DOCTYPE tags.
 */
export function buildPreviewHtml(
  targetFile: FileItem,
  allFiles: FileItem[],
  options: PreviewBundleOptions = {}
): string {
  const {
    enableNavigationInterceptor = true,
    enableConsoleInterceptor = true,
  } = options;

  let content = targetFile.content || '';

  // 1. Resolve & inline <link rel="stylesheet" href="...">
  content = content.replace(
    /<link\s+([^>]*?)href=["']([^"']+)["']([^>]*?)>/gi,
    (fullMatch, pre, href, post) => {
      const combinedAttrs = `${pre} ${post}`;
      // Check if it's a stylesheet link
      if (!/rel=["']stylesheet["']/i.test(combinedAttrs)) {
        return fullMatch;
      }
      // Leave external CDN links intact (http, https, //)
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
        return fullMatch;
      }

      const matchedCss = findMatchingWorkspaceFile(href, allFiles);
      if (matchedCss) {
        return `<style data-workspace-file="${matchedCss.name}">\n/* Inlined from workspace: ${matchedCss.name} */\n${matchedCss.content}\n</style>`;
      }
      return fullMatch;
    }
  );

  // Also handle reversed order: <link rel="stylesheet" ... href="...">
  content = content.replace(
    /<link\s+([^>]*?)rel=["']stylesheet["']([^>]*?)href=["']([^"']+)["']([^>]*?)>/gi,
    (fullMatch, pre, mid, href) => {
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
        return fullMatch;
      }
      const matchedCss = findMatchingWorkspaceFile(href, allFiles);
      if (matchedCss) {
        return `<style data-workspace-file="${matchedCss.name}">\n/* Inlined from workspace: ${matchedCss.name} */\n${matchedCss.content}\n</style>`;
      }
      return fullMatch;
    }
  );

  // 2. Resolve & inline <script src="..."></script>
  content = content.replace(
    /<script\s+([^>]*?)src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (fullMatch, pre, src, post) => {
      // Leave external CDN scripts intact
      if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('//')) {
        return fullMatch;
      }

      const matchedJs = findMatchingWorkspaceFile(src, allFiles);
      if (matchedJs) {
        return `<script ${pre} ${post} data-workspace-file="${matchedJs.name}">\n/* Inlined from workspace: ${matchedJs.name} */\n${matchedJs.content}\n</script>`;
      }
      return fullMatch;
    }
  );

  // 3. Resolve & inline relative <img src="..."> if workspace image/SVG exists
  content = content.replace(
    /<img\s+([^>]*?)src=["']([^"']+)["']([^>]*)>/gi,
    (fullMatch, pre, src, post) => {
      if (
        src.startsWith('http://') ||
        src.startsWith('https://') ||
        src.startsWith('data:') ||
        src.startsWith('//')
      ) {
        return fullMatch;
      }

      const matchedImg = findMatchingWorkspaceFile(src, allFiles);
      if (matchedImg) {
        if (matchedImg.name.toLowerCase().endsWith('.svg')) {
          const svgDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(matchedImg.content)}`;
          return `<img ${pre} src="${svgDataUrl}" ${post}>`;
        } else if (matchedImg.content && matchedImg.content.startsWith('data:image/')) {
          return `<img ${pre} src="${matchedImg.content}" ${post}>`;
        }
      }
      return fullMatch;
    }
  );

  // 4. Client-side script to intercept relative link navigations and forward console logs
  const scriptsToInject: string[] = [];

  if (enableNavigationInterceptor) {
    scriptsToInject.push(`
    // Intercept internal page navigations for multi-page workspace preview
    document.addEventListener('click', function(e) {
      var a = e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href) return;
      
      // External links open in new tab
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        return;
      }
      // Ignore anchors or non-HTTP protocols
      if (href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }
      
      e.preventDefault();
      window.parent.postMessage({ type: 'NB_HTML_PREVIEW_NAVIGATE', href: href }, '*');
    }, true);

    // Form submission navigation
    document.addEventListener('submit', function(e) {
      var form = e.target;
      var action = form.getAttribute('action');
      if (action && !action.startsWith('http://') && !action.startsWith('https://') && !action.startsWith('//') && !action.startsWith('#')) {
        e.preventDefault();
        window.parent.postMessage({ type: 'NB_HTML_PREVIEW_NAVIGATE', href: action }, '*');
      }
    }, true);
    `);
  }

  if (enableConsoleInterceptor) {
    scriptsToInject.push(`
    // Intercept console outputs and error events
    (function() {
      function formatArg(item) {
        if (item === null) return 'null';
        if (item === undefined) return 'undefined';
        if (typeof item === 'object') {
          try { return JSON.stringify(item, null, 2); } catch(_) { return Object.prototype.toString.call(item); }
        }
        return String(item);
      }
      function send(type, args) {
        try {
          var text = Array.prototype.slice.call(args).map(formatArg).join(' ');
          window.parent.postMessage({ type: 'NB_HTML_PREVIEW_CONSOLE', logType: type, message: text }, '*');
        } catch(err) {}
      }
      var _log = console.log, _warn = console.warn, _error = console.error, _info = console.info;
      console.log = function() { send('log', arguments); if (_log) _log.apply(console, arguments); };
      console.warn = function() { send('warn', arguments); if (_warn) _warn.apply(console, arguments); };
      console.error = function() { send('error', arguments); if (_error) _error.apply(console, arguments); };
      console.info = function() { send('info', arguments); if (_info) _info.apply(console, arguments); };

      window.onerror = function(message, source, lineno, colno) {
        var errText = String(message) + (lineno ? ' (Line ' + lineno + (colno ? ':' + colno : '') + ')' : '');
        send('error', [errText]);
        return false;
      };

      window.addEventListener('unhandledrejection', function(event) {
        var reason = event.reason ? (event.reason.message || String(event.reason)) : 'Unhandled Promise Rejection';
        send('error', ['Unhandled Rejection: ' + reason]);
      });
    })();
    `);
  }

  const helperScriptTag = scriptsToInject.length > 0
    ? `\n<script data-nbonline-preview="helper">\n${scriptsToInject.join('\n')}\n</script>\n`
    : '';

  // 5. Inject into document structure
  const hasHeadClose = /<\/head>/i.test(content);
  const hasHtmlOpen = /<html[^>]*>/i.test(content);
  const hasBodyClose = /<\/body>/i.test(content);

  if (hasHeadClose) {
    content = content.replace(/<\/head>/i, `${helperScriptTag}</head>`);
  } else if (hasHtmlOpen) {
    content = content.replace(/<html[^>]*>/i, `$&<head>${helperScriptTag}</head>`);
  } else if (hasBodyClose) {
    content = content.replace(/<\/body>/i, `${helperScriptTag}</body>`);
  } else {
    // Snippet: Wrap in valid HTML5
    content = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${targetFile.name}</title>
  ${helperScriptTag}
</head>
<body style="margin: 0; padding: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  ${content}
</body>
</html>`;
  }

  return content;
}

/**
 * Generates an empty starter HTML file with responsive design & interactive button.
 */
export function getStarterHtmlContent(title = 'index.html'): string {
  const pageName = title.replace(/\.html$/i, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageName.charAt(0).toUpperCase() + pageName.slice(1)} - NBonline 5.1</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #091522 0%, #0d2033 100%);
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .card {
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(56, 189, 248, 0.25);
      border-radius: 16px;
      padding: 2.5rem;
      max-width: 480px;
      width: 100%;
      text-align: center;
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 25px rgba(56, 189, 248, 0.1);
      backdrop-filter: blur(12px);
    }
    h1 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #38bdf8;
      margin-bottom: 0.75rem;
    }
    p {
      color: #94a3b8;
      font-size: 0.95rem;
      line-height: 1.6;
      margin-bottom: 1.5rem;
    }
    .btn {
      background: #0284c7;
      color: #ffffff;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 4px 12px rgba(2, 132, 199, 0.35);
    }
    .btn:hover {
      background: #0369a1;
      transform: translateY(-1px);
    }
    .nav-links {
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: center;
      gap: 1rem;
      font-size: 0.85rem;
    }
    .nav-links a {
      color: #38bdf8;
      text-decoration: none;
    }
    .nav-links a:hover {
      text-decoration: underline;
    }
    #status {
      margin-top: 1rem;
      font-size: 0.85rem;
      color: #4ade80;
      font-family: monospace;
      min-height: 1.25rem;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>${pageName.charAt(0).toUpperCase() + pageName.slice(1)}</h1>
    <p>Welcome to your live web page running in <strong>NBonline 5.1</strong>. Edit HTML, CSS, or JavaScript in the editor to see real-time updates.</p>
    <button class="btn" onclick="handleClick()">Click to Test JavaScript</button>
    <div id="status"></div>
    <div class="nav-links">
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
    </div>
  </div>

  <script>
    let clicks = 0;
    function handleClick() {
      clicks++;
      const time = new Date().toLocaleTimeString();
      document.getElementById('status').innerText = '✓ Click count: ' + clicks + ' (last at ' + time + ')';
      console.log('Button clicked on ${title}: count =', clicks);
    }
  </script>
</body>
</html>
`;
}
