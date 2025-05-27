import request from '../utils/axios'

export default {

  /**
   * 获取用户联系人聊天列表
   * @param pageNum   当前页
   * @param pageSize  每页大小
   * @returns {*}
   */
  getContactChatList(pageNum, pageSize) {
    return request({
      url: `/user/message/chat-contacts/${pageNum}/${pageSize}`,
      method: 'get'
    })
  },

  /**
   * 获取用户与指定用户的聊天记录
   * @param pageNum 当前页
   * @param pageSize  每页大小
   * @param contactUserId 联系人id
   * @returns {*}
   */
  getContactChatRecords(pageNum = 1, pageSize = 20, contactUserId) {
    return request({
      url: `/user/message/chat-records/${pageNum}/${pageSize}/${contactUserId}`,
      method: 'get'
    })
  }


}
