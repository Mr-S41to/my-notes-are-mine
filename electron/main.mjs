import { app, BrowserWindow } from 'electron';
import serve from 'electron-serve';
import { fileURLToPath } from 'node:url';

const loadApp = serve({ directory: fileURLToPath(new URL('../web-build', import.meta.url)) });

async function openWindow() {
  const window = new BrowserWindow({ width: 1100, height: 760, minWidth: 360, minHeight: 480 });
  await loadApp(window);
}

app.whenReady().then(openWindow);
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) void openWindow();
});
app.on('window-all-closed', () => app.quit());
