import request from '../utils/axios'

export default {
  /**
   * 发送联系人申请请求
   * @param contact 联系人数据
   * @returns {*}
   */
  sendContactRequest(contact) {
    return request({
      url: `/user/contacts/save`,
      method: 'post',
      data: contact
    })
  },

  /**
   * 处理好友请求
   * @param carryData 携带参数（通知id，操作类型，分组id，备注，是否重要联系人）
   * @returns {*}
   */
  handleFriendRequest(carryData) {
    return request({
      url: `/user/contacts/friend-requests`,
      method: 'post',
      data: carryData
    })
  },

}
