import { defineStore } from "pinia";

export const userInfoStore = defineStore('userInfo',{
  state: () => ({
    userInfo: {
      id: null,
      yoyochatId: null,
      email: null,
      nickName: null,
      avatarUrl: null,
      gender: null,
      birthday: null,
      country: null,
      province: null,
      city: null,
      joinType: null,
      personalizedSignature: null,
      createTime: null,
      updateTime: null,
      lastOffTime: null,
      loginIp: null,
      ipLocation: null
    }
  }),
  actions: {
    // 设置用户信息
    setUserInfo(userInfo) {
      this.userInfo = userInfo
    },

    // 清除所有认证信息
    clearToken() {
      this.userInfo = null
    }
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'userInfo',
        storage: localStorage,
        paths: ['accessToken', 'refreshToken', 'userInfo'], // 明确指定持久化字段
        serializer: {
          serialize: JSON.stringify,
          deserialize: JSON.parse
        }
      }
    ]
  }

})
