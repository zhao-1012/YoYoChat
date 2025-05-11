let socket = null
let heartbeatInterval = null

export function connectWebSocket(token) {
  socket = new WebSocket('ws://localhost:8090/ws')

  socket.onopen = () => {
    console.log('WebSocket 连接成功')
    // 发送鉴权 token
    const authMessage = JSON.stringify({
      type: 'auth',
      token: token
    })
    socket.send(authMessage)
    console.log('已发送鉴权 token')

    // 启动心跳检测
    startHeartbeat()
  }

  socket.onmessage = (event) => {
    console.log('收到消息:', event.data)
  }

  socket.onclose = () => {
    console.warn('WebSocket 连接关闭')
  }

  socket.onerror = (error) => {
    console.error('WebSocket 错误:', error)
  }
}

function startHeartbeat() {
  heartbeatInterval = setInterval(() => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      const heartbeatMessage = JSON.stringify({
        type: 'heartbeat',
        content: 'ping'
      })
      console.log('发送心跳')
      socket.send(heartbeatMessage)
    }
  }, 30000) // 每 30 秒一次
}

function stopHeartbeat() {
  clearInterval(heartbeatInterval)
  heartbeatInterval = null
}

export function sendMessage(message) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(message)
  } else {
    console.warn('WebSocket 未连接，消息未发送')
  }
}
