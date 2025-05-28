import { defineStore } from 'pinia'
import messageApi from '../apis/userMessage'

export const chatContactsStore = defineStore('chatContacts', {
  state: () => ({
    contactList: [],
    total: 0,
    pageNum: 1,
    pageSize: 10,
    loading: false,
    finished: false
  }),
  actions: {
    /**
     * 加载下一页
     * @returns {Promise<void>}
     */
    async loadNextPage() {
      if (this.loading || this.finished) return
      this.loading = true

      const res = await messageApi.getContactChatList(this.pageNum, this.pageSize)
      const { list, total } = res.data

      this.contactList.push(...list)
      this.total = total
      this.pageNum++

      if (this.contactList.length >= this.total) {
        this.finished = true
      }
      this.loading = false
    },
    /**
     * 重置和加载
     * @returns {Promise<void>}
     */
    async resetAndLoad() {
      this.contactList = []
      this.pageNum = 1
      this.finished = false
      await this.loadNextPage()
    },

    /**
     * 更新联系人聊天列表消息
     * @param contactId 联系人id
     * @param msg 最新消息内容
     * @param msgType 消息类型
     * @param msgTime 消息时间
     */
    updateLastMessage(contactId, msg, msgType, msgTime) {
      const index = this.contactList.findIndex(item => item.userId === contactId)
      if (index !== -1) {
        const contact = this.contactList[index]
        contact.lastMessage = msg
        contact.contentType = msgType
        contact.lastTime = msgTime
        // 移动到最前
        this.contactList.splice(index, 1)
        this.contactList.unshift(contact)
      } else {
        this.resetAndLoad()
      }
    }


  }
})
