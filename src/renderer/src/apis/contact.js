import request from '../utils/axios'

export default {
  /**
   * 发送联系人申请请求
   * @param contact 联系人数据
   * @returns {*}
   */
  sendContactRequest(contact) {
    return request({
      url: `/user/contacts/add`,
      method: 'post',
      data: contact
    })
  },

}

