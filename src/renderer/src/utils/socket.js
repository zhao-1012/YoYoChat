import { ElNotification } from 'element-plus'
import { notificationStore } from '../store/notification'
import { chatContactsStore } from '../store/chatContacts'
import { contactChatRecords } from '../store/contactChatRecords'
import notifMp3 from '../assets/sounds/notify.mp3'
import { getCurrentDateTime } from './dateTimeUtils'

let socket = null
let heartbeatInterval = null

export function connectWebSocket(token) {
  const notifStore = notificationStore()
  const contactChatListStore = chatContactsStore()
  const contactChatRecordsStore = contactChatRecords()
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
    try {
      const msg = JSON.parse(event.data)
      console.log('收到消息：', msg)

      switch (msg.type) {
        case 1001: // 好友请求
          handleFriendRequest(msg.data, notifStore)
          break
        case 1002: // 添加成功
          friendAdded(msg.data)
          break
        case 1003: //好友申请结果
          friendRequestResult(msg.data, notifStore)
          break
        case 2001: // 私聊消息
          contactMessageHandler(msg.data, contactChatListStore, contactChatRecordsStore)
          break
        case 2002: //私聊消息回调
          contactMessageCallback(msg.data, contactChatListStore, contactChatRecordsStore)
          break
        // 可扩展更多类型...
        case 9999: // 服务端心跳回复
          console.log('收到服务端心跳回应：', msg.data)
          break
        default:
          console.log('未处理的消息类型:', msg.type)
      }
    } catch (e) {
      console.error('解析消息失败:', e)
    }
  }

  socket.onclose = () => {
    console.warn('WebSocket 连接关闭')
  }

  socket.onerror = (error) => {
    console.error('WebSocket 错误:', error)
  }
}

/**
 * 开始心跳
 */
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

/**
 * 停止心跳
 */
function stopHeartbeat() {
  clearInterval(heartbeatInterval)
  heartbeatInterval = null
}

/**
 * 发送消息
 * @param message
 */
export function sendMessage(message) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(message)
  } else {
    console.warn('WebSocket 未连接，消息未发送')
  }
}

/**
 * 联系人消息
 * @param data  消息数据
 * @param contactChatListStore  联系人聊天列表 store
 * @param contactChatRecordsStore 联系人聊天记录 store
 */
function contactMessageHandler(data, contactChatListStore, contactChatRecordsStore) {
  console.log('收到消息：', data)
  // 更新联系人聊天列表最新消息
  contactChatListStore.updateLastMessage(data.fromUserId, data.content, data.contentType, data.sendTime)

  // 更新聊天记录
  contactChatRecordsStore.addMessage(data.fromUserId, data)

  ElNotification({
    title: '消息通知',
    message: '收到一条联系人消息',
    duration: 3000
  })
  playSound()
}

/**
 * 联系人消息回调
 * @param data  回调消息数据
 * @param contactChatListStore  联系人聊天列表 store
 * @param contactChatRecordsStore 联系人聊天记录 store
 */
function contactMessageCallback(data, contactChatListStore, contactChatRecordsStore) {
  console.log('收到消息回调：', data)
  // 收到消息回调时，更新联系人聊天列表最新消息，更新聊天记录

  //更新联系人聊天列表最新消息
  contactChatListStore.updateLastMessage(data.toUserId, data.content, data.contentType, data.sendTime)

  // 更新聊天记录
  contactChatRecordsStore.addMessage(data.toUserId, data)
}

/**
 * 好友请求
 * @param data
 * @param store
 */
function handleFriendRequest(data, store) {
  store.setUnreadMark('contact', true)
  ElNotification({
    title: '好友请求',
    message: `${data.nickName} 请求添加你为好友`,
    duration: 5000
  })
  playSound()
}

/**
 * 好友请求结果通知
 * @param data
 * @param store
 */
function friendRequestResult(data, store) {
  store.setUnreadMark('contact', true)
  ElNotification({
    title: '好友通知',
    message: `${data.nickName} ${data.result_type === 1 ? '同意' : '拒绝'}了你的好友申请`,
    duration: 5000
  })
  playSound()
}

/**
 * 成功添加好友通知
 * @param data
 */
function friendAdded(data) {
  ElNotification({
    title: '好友通知',
    message: `${data.nickName} 已添加你为好友`,
    duration: 5000
  })
  playSound()
}


/**
 * 播放提示音
 */
function playSound() {
  const audio = new Audio(notifMp3)
  audio.play().catch(e => {
    console.warn('播放提示音失败：', e)
  })
}
