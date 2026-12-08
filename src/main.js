const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// Ignore Windows system proxy settings (a common cause of browsers failing
// while ping works). If your network really needs a proxy, delete this line.
app.commandLine.appendSwitch('no-proxy-server');
// Some networks block QUIC/UDP, which makes Chromium-based pages hang.
app.commandLine.appendSwitch('disable-quic');

// Look like a normal Chrome browser
app.userAgentFallback = app.userAgentFallback
  .replace(/\sElectron\/\S+/, '')
  .replace(/\ssimple-webview-browser\/\S+/i, '')
  .replace(/\sSimple\sWebView\/\S+/i, '');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 600,
    minHeight: 400,
    title: 'Simple WebView',
    autoHideMenuBar: true,
    webPreferences: {
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
}

// Open target=_blank links / popups inside the same webview
app.on('web-contents-created', (_e, contents) => {
  if (contents.getType() === 'webview') {
    contents.setWindowOpenHandler(({ url }) => {
      contents.loadURL(url);
      return { action: 'deny' };
    });
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
