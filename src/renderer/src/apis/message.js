import request from '../utils/axios'

export default {

  /**
   * 获取用户联系人聊天列表
   * @param pageNum   当前页
   * @param pageSize  每页大小
   * @returns {*}
   */
  getChatContactList(pageNum, pageSize) {
    return request({
      url: `/user/message/chat-contacts/${pageNum}/${pageSize}`,
      method: 'get'
    })
  },


}
