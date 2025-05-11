import request from '../utils/axios'

export default {


  updateUserInfo(userInfo) {
    return request({
      url: '/user/user/updateUserInfo',
      method: 'put',
      data: userInfo
    })
  },

  /**
   * 根据Email获取用户基本信息
   * @param content 用户邮箱或者群组id
   * @returns {*}
   */
  getUserBasicInfoByEmail(content) {
    return request({
      url: `/user/search/getUserOrGroup`,
      method: 'get',
      params: {
        email: content
      }
    })
  },


}
