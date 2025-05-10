import request from '../utils/axios'

export default {

  /**
   * 获取用户联系人分组
   * @returns {*}
   */
  getContactGroupByUserId(name) {
    return request({
      url: `/user/contactGroup`,
      method: 'get',
      params: {
        name: name
      }
    })
  },

  /**
   * 添加联系人分组
   * @param name  联系人分组名称
   * @returns {*}
   */
  addContactGroup(name) {
    return request({
      url: `/user/contactGroup`,
      method: 'post',
      data: {
        name: name
      }
    })
  },

  /**
   * 更新联系人分组信息
   * @param id  当前分组id
   * @param name  当前分组新名称
   * @returns {*}
   */
  updateContactGroup(id, name) {
    return request({
      url: `/user/contactGroup`,
      method: 'put',
      data: {
        id: id,
        name: name
      }
    })
  },

  /**
   * 设置分组为默认分组
   * @param id  当前分组id
   * @returns {*}
   */
  setDefaultContactGroup(id) {
    return request({
      url: `/user/contactGroup/setDefault/${id}`,
      method: 'put'
    })
  },

  /**
   * 删除分组
   * @param id  当前分组id
   * @returns {*}
   */
  deleteContactGroup(id) {
    return request({
      url: `/user/contactGroup/${id}`,
      method: 'delete'
    })
  }



}
