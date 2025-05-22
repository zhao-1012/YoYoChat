import { defineStore } from 'pinia'

export const notificationStore = defineStore('notifications', {
  state: () => ({
    hasUnread: false, // 统一的未读标记
    hasUnreadMessage: false, // 消息未读
    hasUnreadContact: false, // 联系人未读
    hasUnreadGroup: false    // 群组未读
  }),
  actions: {
    /**
     * 设置某个类型的未读标记
     * @param type - 类型，如 'message', 'contact', 'group'
     * @param value - 是否有未读内容
     */
    setUnreadMark(type, value) {
      if (['message', 'contact', 'group'].includes(type)) {
        this[`hasUnread${type.charAt(0).toUpperCase() + type.slice(1)}`] = value
        // 更新统一的未读标记
        this.hasUnread = this.hasUnreadMessage || this.hasUnreadContact || this.hasUnreadGroup
      } else {
        console.warn(`无效的类型: ${type}`)
      }
    },

    /**
     * 清除某个类型的未读标记
     * @param type - 类型，如 'message', 'contact', 'group'
     */
    clearUnreadMark(type) {
      this.setUnreadMark(type, false)
    },

    /**
     * 清除所有未读标记
     */
    clearAllMarks() {
      this.hasUnreadMessage = false
      this.hasUnreadContact = false
      this.hasUnreadGroup = false
      this.hasUnread = false
    }
  },
  persist: {
    enable: true,
    strategies: [
      {
        key: 'notification-store',
        storage: localStorage
      }
    ]
  }
})
