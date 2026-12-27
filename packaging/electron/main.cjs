const { app, BrowserWindow, Menu, shell } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, 'app');
const PREFERRED_PORT = 43919;

app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

let server = null;
let mainWindow = null;

function createStaticServer() {
  const srv = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/' || relPath === '') relPath = '/index.html';

    const resolved = path.normalize(path.join(APP_DIR, relPath));
    if (resolved !== APP_DIR && !resolved.startsWith(APP_DIR + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    let filePath = resolved;
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(APP_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const isImmutableAsset = relPath.startsWith('/assets/');
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': isImmutableAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve, reject) => {
    srv.once('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        srv.listen(0, '127.0.0.1', () => resolve(srv));
      } else {
        reject(err);
      }
    });
    srv.listen(PREFERRED_PORT, '127.0.0.1', () => resolve(srv));
  });
}

function setupAppMenu() {
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: app.name,
          submenu: [
            { role: 'hide' },
            { role: 'hideOthers' },
            { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' },
          ],
        },
        {
          label: 'View',
          submenu: [
            { role: 'togglefullscreen' },
            { role: 'minimize' },
            { role: 'close' },
          ],
        },
      ])
    );
  } else {
    Menu.setApplicationMenu(null);
  }
}

async function createMainWindow() {
  server = await createStaticServer();
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : PREFERRED_PORT;

  setupAppMenu();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 640,
    minHeight: 480,
    title: 'SOUL BREAKER',
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    const isWinLinuxFullscreen =
      input.key === 'F11' || (input.key === 'Enter' && input.alt);
    const isMacFullscreen =
      process.platform === 'darwin' && input.meta && input.control && input.key.toLowerCase() === 'f';
    if (input.type === 'keyDown' && (isWinLinuxFullscreen || isMacFullscreen)) {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  await mainWindow.loadURL(`http://127.0.0.1:${port}/`);
}

app.whenReady().then(() => {
  void createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  if (server) {
    server.close();
    server = null;
  }
});
