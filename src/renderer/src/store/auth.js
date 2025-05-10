import { defineStore } from "pinia";

export const userAuthStore = defineStore('auth',{
  state: () => ({
    accessToken: null,
    refreshToken: null
  }),
  actions: {
    // 设置Token（含自动持久化）
    setToken(accessToken, refreshToken) {
      this.accessToken = accessToken
      this.refreshToken = refreshToken
    },

    // 清除所有认证信息
    clearToken() {
      this.accessToken = null;
      this.refreshToken = null;
    }
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'auth',
        storage: localStorage,
        paths: ['accessToken', 'refreshToken'], // 明确指定持久化字段
        serializer: {
          serialize: JSON.stringify,
          deserialize: JSON.parse
        }
      }
    ]
  }

})
