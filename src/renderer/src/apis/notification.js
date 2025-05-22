import request from '../utils/axios'

export default {


  /**
   * 获取用户联系人通知
   * @returns {*}
   */
  getContactNotif() {
    return request({
      url: '/user/notification/contact',
      method: 'get'
    })
  },


}
