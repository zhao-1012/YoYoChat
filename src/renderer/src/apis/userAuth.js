import request from '../utils/axios'

export default {
  /**
   * 用户登录
   * @param email 邮箱
   * @param password  密码
   * @returns {*}
   */
  login(email, password) {
    return request({
      url: '/user/auth/login',
      method: 'POST',
      data: {
        email: email,
        password: password
      }
    })
  },

  /**
   * 用户注册
   * @param email 邮箱
   * @param password  密码
   * @param code  验证码
   * @returns {*}
   */
  register(email, password, code) {
    return request({
      url: '/user/auth/register',
      method: 'POST',
      data: {
        email: email,
        password: password,
        code: code
      }
    })
  },

  /**
   * 获取验证码
   * @param type  类型（1注册 2找回密码）
   * @param email 邮箱
   * @returns {*}
   */
  getCode(type, email) {
    return request({
      url: `/user/auth/getCode/${type}/${email}`,
      method: 'GET'
    })
  },

  /**
   * 获取用户头像
   * @param email
   * @returns {*}
   */
  getUserAvatarUrl(email) {
    return request({
      url: `/user/auth/getUserAvatarUrl`,
      method: 'GET',
      params: {
        email: email
      }
    })
  }

}

