// 引入axios
import axios from "axios";
import { userAuthStore } from "../store/auth";
import router from '../router'

// 创建axios实例
const request = axios.create({
  //baseURL: "/api",
  /*baseURL: 'http://2decc3d9.r15.cpolar.top',*/
  baseURL: 'http://localhost:8080',

  timeout: 5000
});

// axios请求拦截器
request.interceptors.request.use(config => {
  const authStore = userAuthStore()
  if (authStore.accessToken) {
    config.headers['Authorization'] = `Bearer ${authStore.accessToken}`
  }
  return config;
}, error => Promise.reject(error))


// 是否正在刷新 token
let isRefreshing = false
// 存放等待 token 刷新的请求
let requestQueue = []
// axios响应拦截器
request.interceptors.request.use(
  (config) => {
    const authStore = userAuthStore()
    if (authStore.accessToken) {
      config.headers['Authorization'] = `Bearer ${authStore.accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：处理 accessToken 过期的情况
request.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const authStore = userAuthStore()
    const originalRequest = error.config

    // 如果 token 过期（假设后端返回 401）
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      // 避免重复刷新
      if (!isRefreshing) {
        isRefreshing = true
        originalRequest._retry = true
        try {
          // 调用刷新 token 接口
          const res = await axios.post('http://localhost:8080/user/auth/refreshToken', {
            refreshToken: authStore.refreshToken
          })
          console.log("------刷新token，新的数据------")
          console.log(res)
          const newAccessToken = res.data.data.accessToken
          const newRefreshToken = res.data.data.refreshToken

          // 更新 store 和请求队列
          authStore.setToken(newAccessToken, newRefreshToken)

          // 重新执行等待的请求
          requestQueue.forEach(cb => cb(newAccessToken))
          requestQueue = []

          // 修改原请求的 token，重新发起
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`
          return request(originalRequest)
        } catch (refreshError) {
          // 刷新失败，清除 token，跳转登录页
          authStore.clearToken()
          router.push('/')
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false
        }
      }

      // 如果正在刷新，返回一个新的 Promise 等待刷新完成
      return new Promise((resolve) => {
        requestQueue.push((newToken) => {
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`
          resolve(request(originalRequest))
        })
      })
    }

    return Promise.reject(error)
  }
)

export default request
