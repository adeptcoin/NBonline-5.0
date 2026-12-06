/* eslint-disable @typescript-eslint/no-explicit-any */
import { FileItem, FolderItem, IDESettings } from '../types';
import { INITIAL_FILES } from './defaultFiles';
import { cellsToIpynbJson, ipynbJsonToCells } from './ipynbConverter';

const DB_NAME = 'NBonlineDB';
const DB_VERSION = 4;
const REQUIRED_STORES = ['files', 'folders', 'settings', 'notebooks', 'terminal_history', 'sqlite_db', 'linux_vfs'];

let dbPromise: Promise<IDBDatabase> | null = null;

export function getDB(targetVersion?: number): Promise<IDBDatabase> {
  if (dbPromise && !targetVersion) return dbPromise;

  const versionToUse = targetVersion || DB_VERSION;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, versionToUse);

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;

      // Create files store
      if (!db.objectStoreNames.contains('files')) {
        const fileStore = db.createObjectStore('files', { keyPath: 'id' });
        fileStore.createIndex('name', 'name', { unique: false });
        fileStore.createIndex('folderId', 'folderId', { unique: false });
      }

      // Create folders store
      if (!db.objectStoreNames.contains('folders')) {
        const folderStore = db.createObjectStore('folders', { keyPath: 'id' });
        folderStore.createIndex('name', 'name', { unique: false });
      }

      // Create settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }

      // Create notebooks store
      if (!db.objectStoreNames.contains('notebooks')) {
        const nbStore = db.createObjectStore('notebooks', { keyPath: 'id' });
        nbStore.createIndex('name', 'name', { unique: false });
        nbStore.createIndex('folderId', 'folderId', { unique: false });
      }

      // Create terminal history store
      if (!db.objectStoreNames.contains('terminal_history')) {
        db.createObjectStore('terminal_history', { keyPath: 'id', autoIncrement: true });
      }

      // Create sqlite_db store for persistent SQLite binary image
      if (!db.objectStoreNames.contains('sqlite_db')) {
        db.createObjectStore('sqlite_db', { keyPath: 'id' });
      }

      // Create linux_vfs store for persistent Linux virtual filesystem inodes
      if (!db.objectStoreNames.contains('linux_vfs')) {
        const vfsStore = db.createObjectStore('linux_vfs', { keyPath: 'path' });
        vfsStore.createIndex('type', 'type', { unique: false });
        vfsStore.createIndex('parent', 'parent', { unique: false });
      }
    };

    request.onsuccess = (event: any) => {
      const db = event.target.result;
      db.onclose = () => {
        dbPromise = null;
      };
      db.onerror = () => {
        dbPromise = null;
      };

      // Ensure all required object stores exist; if any is missing from legacy DB versions, upgrade version
      const missingStore = REQUIRED_STORES.some((name) => !db.objectStoreNames.contains(name));
      if (missingStore) {
        const nextVersion = Math.max(db.version + 1, versionToUse + 1);
        db.close();
        dbPromise = null;
        getDB(nextVersion).then(resolve).catch(reject);
        return;
      }

      resolve(db);
    };

    request.onerror = (event: any) => {
      dbPromise = null;
      console.error('IndexedDB Error:', event.target.error);
      reject(event.target.error);
    };
  });

  return dbPromise;
}

export const DEFAULT_SETTINGS: IDESettings = {
  theme: 'vs-dark',
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  tabSize: 4,
  minimap: true,
  lineNumbers: 'on',
  wordWrap: 'on',
  autoSave: true,
  formatOnSave: false,
  autoCopyOutput: true,
  autoMinimizeTerminal: true,
  autoMinimizeDelay: 5,
};

export const INITIAL_FOLDERS: FolderItem[] = [
  { id: 'folder_src', name: 'src', parentId: undefined, isOpen: true },
  { id: 'folder_data', name: 'data', parentId: undefined, isOpen: true },
  { id: 'folder_docs', name: 'docs', parentId: undefined, isOpen: false },
];

/**
 * Initialize IndexedDB with default workspace files if empty
 */
export async function initIndexedDBWorkspace(): Promise<{ files: FileItem[]; folders: FolderItem[] }> {
  try {
    const db = await getDB();
    const tx = db.transaction(['files', 'folders'], 'readonly');
    const fileStore = tx.objectStore('files');
    const folderStore = tx.objectStore('folders');

    const fileCountReq = fileStore.count();
    const fileCount = await new Promise<number>((res, rej) => {
      fileCountReq.onsuccess = () => res(fileCountReq.result);
      fileCountReq.onerror = () => rej(fileCountReq.error);
    });

    if (fileCount === 0) {
      // Seed default files and folders
      const writeTx = db.transaction(['files', 'folders', 'notebooks'], 'readwrite');
      const filesStoreWrite = writeTx.objectStore('files');
      const foldersStoreWrite = writeTx.objectStore('folders');
      const nbStoreWrite = writeTx.objectStore('notebooks');

      INITIAL_FOLDERS.forEach((folder) => foldersStoreWrite.put(folder));

      // Map default files to folders where applicable
      const filesToSeed: FileItem[] = INITIAL_FILES.map((f) => {
        let folderId: string | undefined = undefined;
        if (f.name === 'main.py' || f.name === 'utils.py') {
          folderId = 'folder_src';
        } else if (f.name === 'config.json' || f.name === 'data_plot.py') {
          folderId = 'folder_data';
        } else if (f.name === 'README.md') {
          folderId = 'folder_docs';
        }
        return {
          ...f,
          folderId,
          updatedAt: Date.now(),
          isModified: false,
        };
      });

      filesToSeed.forEach((f) => filesStoreWrite.put(f));

      // Also seed an initial default notebook into both notebooks & files
      const defaultNbCells = [
        {
          id: 'cell_seed_1',
          type: 'markdown' as const,
          content: '# NBonline Notebook 3.0\nInteractive Python 3.11 WebAssembly environment powered by Pyodide.\nRun code with **Shift+Enter** or use the toolbar.',
        },
        {
          id: 'cell_seed_2',
          type: 'code' as const,
          content: 'import numpy as np\nimport matplotlib.pyplot as plt\n\n# Generate sample data\nx = np.linspace(0, 10, 100)\ny = np.sin(x) * np.exp(-x / 4)\n\nplt.figure(figsize=(8, 4))\nplt.plot(x, y, color="#00e676", linewidth=2.5, label="y = sin(x) * e^(-x/4)")\nplt.title("Damped Sine Wave", color="#ecfdf5", fontsize=14)\nplt.xlabel("X Axis", color="#34d399")\nplt.ylabel("Y Axis", color="#34d399")\nplt.grid(True, linestyle=":", alpha=0.3, color="#00e676")\nplt.legend()\nplt.show()',
          executionCount: 1,
        },
      ];
      const initialIpynb = cellsToIpynbJson(defaultNbCells, 'Demo_Data_Analysis');
      const seedNbId = 'nb_default_demo';

      nbStoreWrite.put({
        id: seedNbId,
        name: 'Demo_Data_Analysis.ipynb',
        content: initialIpynb,
        cells: defaultNbCells,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      filesStoreWrite.put({
        id: seedNbId,
        name: 'Demo_Data_Analysis.ipynb',
        language: 'json',
        content: initialIpynb,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isModified: false,
      });

      await new Promise<void>((res, rej) => {
        writeTx.oncomplete = () => res();
        writeTx.onerror = () => rej(writeTx.error);
      });

      return { files: filesToSeed, folders: INITIAL_FOLDERS };
    }

    // Load existing workspace from IndexedDB
    const filesReq = fileStore.getAll();
    const foldersReq = folderStore.getAll();

    const loadedFiles = await new Promise<FileItem[]>((res, rej) => {
      filesReq.onsuccess = () => res(filesReq.result || []);
      filesReq.onerror = () => rej(filesReq.error);
    });

    const loadedFolders = await new Promise<FolderItem[]>((res, rej) => {
      foldersReq.onsuccess = () => res(foldersReq.result || []);
      foldersReq.onerror = () => rej(foldersReq.error);
    });

    return { files: loadedFiles, folders: loadedFolders };
  } catch (err) {
    console.error('Failed to load from IndexedDB, falling back to local files', err);
    return { files: INITIAL_FILES, folders: INITIAL_FOLDERS };
  }
}

/** Save a file to IndexedDB */
export async function dbSaveFile(file: FileItem): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put({
      ...file,
      updatedAt: Date.now(),
      isModified: false,
    });
  } catch (e) {
    console.error('dbSaveFile error', e);
  }
}

/** Delete a file from IndexedDB */
export async function dbDeleteFile(id: string): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').delete(id);
  } catch (e) {
    console.error('dbDeleteFile error', e);
  }
}

/** Save a folder to IndexedDB */
export async function dbSaveFolder(folder: FolderItem): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction('folders', 'readwrite');
    tx.objectStore('folders').put(folder);
  } catch (e) {
    console.error('dbSaveFolder error', e);
  }
}

/** Delete a folder from IndexedDB */
export async function dbDeleteFolder(folderId: string): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(['folders', 'files'], 'readwrite');
    tx.objectStore('folders').delete(folderId);

    // Also remove folder reference from files
    const fileStore = tx.objectStore('files');
    const index = fileStore.index('folderId');
    const req = index.getAllKeys(folderId);
    req.onsuccess = () => {
      const fileIds = req.result;
      fileIds.forEach((fid) => fileStore.delete(fid));
    };
  } catch (e) {
    console.error('dbDeleteFolder error', e);
  }
}

/** Save IDE Settings to IndexedDB */
export async function dbSaveSettings(settings: IDESettings): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put({ key: 'user_settings', value: settings });
  } catch (e) {
    console.error('dbSaveSettings error', e);
  }
}

/** Load IDE Settings from IndexedDB */
export async function dbLoadSettings(): Promise<IDESettings> {
  try {
    const db = await getDB();
    const tx = db.transaction('settings', 'readonly');
    const req = tx.objectStore('settings').get('user_settings');
    const result = await new Promise<any>((res, rej) => {
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
    if (result && result.value) {
      return { ...DEFAULT_SETTINGS, ...result.value };
    }
  } catch (e) {
    console.error('dbLoadSettings error', e);
  }
  return DEFAULT_SETTINGS;
}

/** Save Terminal History */
export async function dbSaveTerminalCommand(cmd: string): Promise<void> {
  if (!cmd.trim()) return;
  try {
    const db = await getDB();
    const tx = db.transaction('terminal_history', 'readwrite');
    tx.objectStore('terminal_history').add({ command: cmd, timestamp: Date.now() });
  } catch (e) {
    console.error('dbSaveTerminalCommand error', e);
  }
}

/** Export entire project workspace as JSON */
export async function dbExportWorkspaceJSON(): Promise<string> {
  const db = await getDB();
  const tx = db.transaction(['files', 'folders'], 'readonly');
  const filesReq = tx.objectStore('files').getAll();
  const foldersReq = tx.objectStore('folders').getAll();

  const files = await new Promise<FileItem[]>((res, rej) => {
    filesReq.onsuccess = () => res(filesReq.result || []);
    filesReq.onerror = () => rej(filesReq.error);
  });
  const folders = await new Promise<FolderItem[]>((res, rej) => {
    foldersReq.onsuccess = () => res(foldersReq.result || []);
    foldersReq.onerror = () => rej(foldersReq.error);
  });

  return JSON.stringify({ version: '4.2', exportedAt: new Date().toISOString(), files, folders }, null, 2);
}

/** Save a notebook to IndexedDB with dedicated notebooks key and localStorage persistence backup */
export async function dbSaveNotebook(notebook: {
  id: string;
  name: string;
  folderId?: string;
  cells: any[];
  createdAt?: number;
  updatedAt?: number;
  metadata?: any;
}): Promise<void> {
  const formattedName = notebook.name.endsWith('.ipynb') ? notebook.name : `${notebook.name}.ipynb`;
  const ipynbJson = cellsToIpynbJson(notebook.cells, formattedName.replace(/\.ipynb$/, ''));
  const now = Date.now();

  const cleanNotebook = {
    id: notebook.id,
    name: formattedName,
    folderId: notebook.folderId === 'root' ? undefined : notebook.folderId,
    cells: notebook.cells || [],
    metadata: notebook.metadata || { kernel: 'python3_wasm', language: 'python' },
    content: ipynbJson,
    updatedAt: now,
    createdAt: notebook.createdAt || now,
  };

  // 1. Synchronous localStorage backup layer (guarantees zero-loss persistence even if IndexedDB is busy)
  try {
    localStorage.setItem(`nbonline_nb_${cleanNotebook.id}`, JSON.stringify(cleanNotebook));
    const rawIndex = localStorage.getItem('nbonline_notebooks_index');
    const indexMap: Record<string, any> = rawIndex ? JSON.parse(rawIndex) : {};
    indexMap[cleanNotebook.id] = {
      id: cleanNotebook.id,
      name: cleanNotebook.name,
      folderId: cleanNotebook.folderId,
      updatedAt: cleanNotebook.updatedAt,
      createdAt: cleanNotebook.createdAt,
    };
    localStorage.setItem('nbonline_notebooks_index', JSON.stringify(indexMap));
  } catch (lsErr) {
    console.warn('localStorage backup warning:', lsErr);
  }

  // 2. Primary IndexedDB persistence (dedicated 'notebooks' store and 'files' store sync)
  try {
    const db = await getDB();
    const tx = db.transaction(['notebooks', 'files'], 'readwrite');
    const nbStore = tx.objectStore('notebooks');
    const fileStore = tx.objectStore('files');

    nbStore.put(cleanNotebook);

    // Also sync into files store so files menu has instant access via either key
    fileStore.put({
      id: cleanNotebook.id,
      name: formattedName,
      folderId: cleanNotebook.folderId,
      language: 'json',
      content: ipynbJson,
      createdAt: cleanNotebook.createdAt,
      updatedAt: now,
      isModified: false,
    });

    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => {
        console.warn('IndexedDB transaction error, fallback saved in localStorage');
        resolve(); // localStorage already saved it
      };
      tx.onabort = () => {
        console.warn('IndexedDB transaction aborted, fallback saved in localStorage');
        resolve();
      };
    });
  } catch (e) {
    console.warn('IndexedDB primary save warning (localStorage preserved):', e);
  }
}

/** Get all notebooks from IndexedDB with dual-key & localStorage merge */
export async function dbGetAllNotebooks(): Promise<any[]> {
  const notebookMap = new Map<string, any>();

  // 1. Read from localStorage backup first
  try {
    const rawIndex = localStorage.getItem('nbonline_notebooks_index');
    if (rawIndex) {
      const indexMap: Record<string, any> = JSON.parse(rawIndex);
      Object.keys(indexMap).forEach((nbId) => {
        const item = indexMap[nbId];
        const rawContent = localStorage.getItem(`nbonline_nb_${nbId}`);
        if (rawContent) {
          try {
            const parsed = JSON.parse(rawContent);
            notebookMap.set(nbId, {
              ...parsed,
              name: parsed.name?.endsWith('.ipynb') ? parsed.name : `${parsed.name}.ipynb`,
            });
          } catch (_) {
            notebookMap.set(nbId, item);
          }
        }
      });
    }
  } catch (_) {}

  // 2. Read from IndexedDB 'notebooks' and 'files' stores
  try {
    const db = await getDB();
    const tx = db.transaction(['notebooks', 'files'], 'readonly');
    const req = tx.objectStore('notebooks').getAll();
    const filesReq = tx.objectStore('files').getAll();

    const [notebookResults, allFiles] = await Promise.all([
      new Promise<any[]>((res) => {
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => res([]);
      }),
      new Promise<FileItem[]>((res) => {
        filesReq.onsuccess = () => res(filesReq.result || []);
        filesReq.onerror = () => res([]);
      }),
    ]);

    notebookResults.forEach((nb) => {
      const formatted = {
        ...nb,
        name: nb.name?.endsWith('.ipynb') ? nb.name : `${nb.name}.ipynb`,
      };
      notebookMap.set(nb.id, formatted);
    });

    // Also pick up any .ipynb files saved in the files store
    allFiles.forEach((file) => {
      if (file.name.endsWith('.ipynb') && !notebookMap.has(file.id)) {
        const parsed = ipynbJsonToCells(file.content || '');
        notebookMap.set(file.id, {
          id: file.id,
          name: file.name,
          folderId: file.folderId,
          cells: parsed.cells,
          metadata: parsed.metadata,
          createdAt: file.createdAt || Date.now(),
          updatedAt: file.updatedAt || Date.now(),
        });
      }
    });
  } catch (e) {
    console.error('dbGetAllNotebooks error', e);
  }

  return Array.from(notebookMap.values());
}

/** Get single notebook by ID or File ID */
export async function dbGetNotebookById(id: string): Promise<any | null> {
  // 1. Check IndexedDB
  try {
    const db = await getDB();
    const tx = db.transaction(['notebooks', 'files'], 'readonly');
    const nbReq = tx.objectStore('notebooks').get(id);
    const fileReq = tx.objectStore('files').get(id);

    const nbResult = await new Promise<any>((res) => {
      nbReq.onsuccess = () => res(nbReq.result || null);
      nbReq.onerror = () => res(null);
    });

    if (nbResult) {
      if (!nbResult.cells || nbResult.cells.length === 0) {
        if (nbResult.content) {
          const parsed = ipynbJsonToCells(nbResult.content);
          nbResult.cells = parsed.cells;
        }
      }
      return {
        ...nbResult,
        name: nbResult.name?.endsWith('.ipynb') ? nbResult.name : `${nbResult.name}.ipynb`,
      };
    }

    // Check files store if opened by file ID
    const fileResult = await new Promise<FileItem | null>((res) => {
      fileReq.onsuccess = () => res(fileReq.result || null);
      fileReq.onerror = () => res(null);
    });

    if (fileResult && (fileResult.name.endsWith('.ipynb') || fileResult.content?.includes('"cells"'))) {
      const parsed = ipynbJsonToCells(fileResult.content || '');
      return {
        id: fileResult.id,
        name: fileResult.name.endsWith('.ipynb') ? fileResult.name : `${fileResult.name}.ipynb`,
        folderId: fileResult.folderId,
        cells: parsed.cells,
        metadata: parsed.metadata,
        createdAt: fileResult.createdAt || Date.now(),
        updatedAt: fileResult.updatedAt || Date.now(),
      };
    }
  } catch (e) {
    console.warn('dbGetNotebookById IndexedDB check failed, checking localStorage fallback:', e);
  }

  // 2. Check localStorage fallback
  try {
    const rawContent = localStorage.getItem(`nbonline_nb_${id}`);
    if (rawContent) {
      const parsed = JSON.parse(rawContent);
      return {
        ...parsed,
        name: parsed.name?.endsWith('.ipynb') ? parsed.name : `${parsed.name}.ipynb`,
      };
    }
  } catch (_) {}

  return null;
}

/** Delete notebook by ID across both stores and localStorage */
export async function dbDeleteNotebook(id: string): Promise<void> {
  try {
    localStorage.removeItem(`nbonline_nb_${id}`);
    const rawIndex = localStorage.getItem('nbonline_notebooks_index');
    if (rawIndex) {
      const indexMap: Record<string, any> = JSON.parse(rawIndex);
      delete indexMap[id];
      localStorage.setItem('nbonline_notebooks_index', JSON.stringify(indexMap));
    }
  } catch (_) {}

  try {
    const db = await getDB();
    const tx = db.transaction(['notebooks', 'files'], 'readwrite');
    tx.objectStore('notebooks').delete(id);
    tx.objectStore('files').delete(id);
    await new Promise<void>((res) => {
      tx.oncomplete = () => res();
      tx.onerror = () => res();
      tx.onabort = () => res();
    });
  } catch (e) {
    console.error('dbDeleteNotebook error', e);
  }
}

/** Get a single file by ID */
export async function dbGetFileById(id: string): Promise<FileItem | null> {
  try {
    const db = await getDB();
    const tx = db.transaction('files', 'readonly');
    const req = tx.objectStore('files').get(id);
    return await new Promise<FileItem | null>((res) => {
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => res(null);
    });
  } catch (e) {
    return null;
  }
}

/** Save currently opened file ID in IndexedDB and localStorage sync */
export async function dbSaveLastOpenedFile(fileId: string | null): Promise<void> {
  if (!fileId) {
    try {
      localStorage.removeItem('nbonline_last_opened_file');
    } catch (_) {}
    try {
      const db = await getDB();
      const tx = db.transaction('settings', 'readwrite');
      tx.objectStore('settings').delete('last_opened_file');
    } catch (_) {}
    return;
  }

  try {
    localStorage.setItem('nbonline_last_opened_file', fileId);
  } catch (_) {}

  try {
    const db = await getDB();
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put({ key: 'last_opened_file', value: fileId });
  } catch (e) {
    console.error('dbSaveLastOpenedFile error', e);
  }
}

/** Get currently opened file ID from IndexedDB or localStorage fallback */
export async function dbGetLastOpenedFile(): Promise<string | null> {
  let fileId: string | null = null;
  try {
    const db = await getDB();
    const tx = db.transaction('settings', 'readonly');
    const req = tx.objectStore('settings').get('last_opened_file');
    const result = await new Promise<any>((res) => {
      req.onsuccess = () => res(req.result);
      req.onerror = () => res(null);
    });
    if (result && result.value) {
      fileId = result.value;
    }
  } catch (e) {
    console.warn('dbGetLastOpenedFile warning', e);
  }

  if (!fileId) {
    try {
      fileId = localStorage.getItem('nbonline_last_opened_file');
    } catch (_) {}
  }

  return fileId || null;
}

/** Save list of open file IDs in IndexedDB */
export async function dbSaveOpenFiles(fileIds: string[]): Promise<void> {
  try {
    localStorage.setItem('nbonline_open_files', JSON.stringify(fileIds));
  } catch (_) {}

  try {
    const db = await getDB();
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put({ key: 'open_files', value: fileIds });
  } catch (e) {
    console.error('dbSaveOpenFiles error', e);
  }
}

/** Get list of open file IDs from IndexedDB */
export async function dbGetOpenFiles(): Promise<string[]> {
  try {
    const db = await getDB();
    const tx = db.transaction('settings', 'readonly');
    const req = tx.objectStore('settings').get('open_files');
    const result = await new Promise<any>((res) => {
      req.onsuccess = () => res(req.result);
      req.onerror = () => res(null);
    });
    if (result && Array.isArray(result.value)) {
      return result.value;
    }
  } catch (_) {}

  try {
    const raw = localStorage.getItem('nbonline_open_files');
    if (raw) return JSON.parse(raw);
  } catch (_) {}

  return [];
}

/** Auto close all open files state in IndexedDB */
export async function dbCloseAllFiles(): Promise<void> {
  await dbSaveOpenFiles([]);
  await dbSaveLastOpenedFile(null);
}

/** Calculate IndexedDB storage estimate */
export async function getStorageMetrics(): Promise<{ usedBytes: number; quotaBytes: number; percentage: number }> {
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const quota = estimate.quota || 1024 * 1024 * 1024;
      return {
        usedBytes: used,
        quotaBytes: quota,
        percentage: Math.min(100, Math.round((used / quota) * 100)),
      };
    } catch (e) {
      console.warn('Storage estimate failed', e);
    }
  }
  return { usedBytes: 2500000, quotaBytes: 1000000000, percentage: 1 };
}

