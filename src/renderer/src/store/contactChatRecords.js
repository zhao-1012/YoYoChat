import { defineStore } from 'pinia'
import messageApi from '../apis/userMessage'


export const contactChatRecords = defineStore('contactChatRecords', {
  state: () => ({
    // Map<userId, messageList>
    chatMap: new Map(),
    // Map<userId, 是否正在加载>
    loadingMap: new Map(),
    // Map<userId, 是否全部加载完>
    finishedMap: new Map(),
    pageSize: 20
  }),

  actions: {
    async loadMessages(contactId, page = 1) {
      if (this.loadingMap.get(contactId) || this.finishedMap.get(contactId)) return

      this.loadingMap.set(contactId, true)

      try {
        const res = await messageApi.getContactChatRecords(page, this.pageSize, contactId)
        const list = res.data.list || []

        if (list.length < this.pageSize) {
          this.finishedMap.set(contactId, true)
        }

        const oldList = this.chatMap.get(contactId) || []
        // 插入到前面（旧的在前，新的在后）
        this.chatMap.set(contactId, [...list.reverse(), ...oldList])
      } finally {
        this.loadingMap.set(contactId, false)
      }
    },

    clearMessages(contactId) {
      this.chatMap.set(contactId, [])
      this.loadingMap.set(contactId, false)
      this.finishedMap.set(contactId, false)
    },

    /**
     * 添加新消息
     * @param contactId
     * @param message
     */
    addMessage(contactId, message) {
      const oldList = this.chatMap.get(contactId) || []
      this.chatMap.set(contactId, [...oldList, message])
    }

  }
})
