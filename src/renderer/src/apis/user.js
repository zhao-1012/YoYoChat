import request from '../utils/axios'

export default {


  updateUserInfo(userInfo) {
    return request({
      url: '/user/user/updateUserInfo',
      method: 'put',
      data: userInfo
    })
  },


}
