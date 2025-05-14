import request from '../utils/axios'

export default {
  /**
   * 根据用户 email 搜索用户信息
   * @param email 用户邮箱
   * @returns {*}
   */
  searchUser(email) {
    return request({
      url: `/user/search/user`,
      method: 'get',
      params: {
        email: email
      }
    })
  },
  /**
   * 根据群组 id 搜索群组信息
   * @param groupId 群组id
   * @returns {*}
   */
  searchGroup(groupId) {
    return request({
      url: `/user/search/group`,
      method: 'get',
      params: {
        groupId: groupId
      }
    })
  },

  addContact(email) {
    return request({
      url: ``,
      method: 'post',
      params: {
        email: email
      }
    })
  },
  joinGroup(groupId) {
    return request({
      url: ``,
      method: 'post',
      params: {
        groupId: groupId
      }
    })
  }

}
