import request from '../utils/axios'

export default {

  /**
   * 获取我的群组信息（创建的群，加入的群，管理的群）
   * @returns {any}
   */
  getMyGroupList() {
    return request({
      url: `/user/groupInfo/getMyGroupList`,
      method: 'GET'
    })
  }

}
