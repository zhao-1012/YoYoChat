import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/yoyochat.ico?asset'

function createWindow() {
  // 创建浏览器窗口
  const mainWindow = new BrowserWindow({
    width: 350, // 宽度
    height: 490, // 高度
    resizable: false, // 禁止用户改变窗口大小
    frame: true, // 是否带有原生边框/标题栏（false 无边框）
    titleBarStyle: 'hidden', // 隐藏标题栏样式 (macOS)
    transparent: true, // 窗口是否透明
    maximizable: false, // 禁用双击最大化
    minimizable: false, // 禁用双击最小化（可选）
    icon: join(__dirname, '../../resources/yoyochat.ico'),
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: true,
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  /*mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })*/

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  //基于 electron-vite cli 的渲染器的 HMR。加载远程 URL 进行开发，或加载本地 html 文件进行生产。
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // 开发环境：加载 Vite 开发服务器
  /*if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173') // 默认 Vite 端口
  }
  // 生产环境：加载打包后的文件
  else {
    mainWindow.loadFile('../renderer/index.html')
  }*/

}

/**
 当 Electron 完成时，将调用此方法初始化并准备好创建浏览器窗口。某些 API 只能在此事件发生后使用。
 */
app.whenReady().then(() => {
  // 为 Windows 设置应用用户模型 ID
  electronApp.setAppUserModelId('com.electron')

  /*在开发中默认按 F12 打开或关闭 DevTools，在生产中忽略 CommandOrControl + R。
  查看 https://github.com/alex8088/electron-toolkit/tree/master/packages/utils*/
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    //在 macOS 上，当单击 Dock 图标并且没有打开其他窗口时，通常会在应用程序中重新创建一个窗口
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })

  // 最小化窗口
  ipcMain.on('minimize-window', () => {
    const win = BrowserWindow.getFocusedWindow()
    if (win) win.minimize()
  })

  // 关闭应用或者关闭窗口
  ipcMain.on('close-or-quit', (event, content) => {
    console.log('close-or-quit：', content)
    closeOrQuit(content)
  })

  // 监听来自渲染进程的尺寸信息
  ipcMain.on('resize-window-to-component', (event, { width, height }) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win && width && height) {
      win.setContentSize(width, height)
      win.center()
      win.show()
    } else {
      console.log('[Main] 获取窗口失败或尺寸无效')
    }
  })


})

function closeOrQuit(param) {
  const win = BrowserWindow.getFocusedWindow()
  if (win) win.close()
  switch (param) {
    case 'close':
      if (win) win.close();
      break;
    case 'quit':
      app.quit();
      break;
    default:
      console.warn(`Unknown action: ${param}`);
  }

}

/**
当所有窗口都关闭时退出，macOS 除外。应用程序及其菜单栏通常会保持活动状态，直到用户使用 Cmd + Q 显式退出。
*/
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
