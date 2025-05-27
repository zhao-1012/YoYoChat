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
    async resetAndLoad() {
      this.contactList = []
      this.pageNum = 1
      this.finished = false
      await this.loadNextPage()
    }
  }
})
