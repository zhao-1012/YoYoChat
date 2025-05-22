<script setup>
import { computed, ref } from 'vue'
import { Close, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import searchApi from '../../../apis/searchBox'
import { userInfoStore } from "../../../store/userInfo"
import contactGroupAPI from '../../../apis/contactGroup'
import contactAPI from '../../../apis/contact'

// 双向绑定的内容，暴露出去
const modelValue = defineModel()
const emit = defineEmits(['selectItem'])

const addBtn = ref(false)
const addUserOrGroupDialog = ref({
  // 是否显示
  isShow: false,
  // 搜索按钮是否加载
  isLoading: false,
  // 添加用户按钮是否加载
  addContactIsLoading: false,
  // input框内容
  searchText: '',
  // 查询结果部分是否显示
  isResultBox: false,
  // 搜索结果
  searchResult: {
    user: null,
    group: null
  }
})
// 打开搜索用户、群组对话框
const openSearchDialog = () => {
  addBtn.value = false
  addUserOrGroupDialog.value.isShow = true
  addUserOrGroupDialog.value.isResultBox = false
  addUserOrGroupDialog.value.searchText = ''
}
// 查询用户或者群组
const searchBtnClick = async () => {
  // 检查输入是否为空
  if (!addUserOrGroupDialog.value.searchText) {
    ElMessage.info('请输入用户邮箱或群组ID')
    return
  }

  // 邮箱正则表达式
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addUserOrGroupDialog.value.searchText)
  // 纯数字正则表达式
  const isGroupId = /^\d+$/.test(addUserOrGroupDialog.value.searchText)

  if (!isEmail && !isGroupId) {
    ElMessage.warning('请输入有效的用户邮箱或群组ID')
    return
  }
  // 设置加载状态
  addUserOrGroupDialog.value.isLoading = true

  try {
    if (isEmail) {
      // 查询用户信息
      const searchUserRes = await searchApi.searchUser(addUserOrGroupDialog.value.searchText)
      addUserOrGroupDialog.value.searchResult.user = searchUserRes.data
      // 清空群组结果
      addUserOrGroupDialog.value.searchResult.group = null
    } else if (isGroupId) {
      const searchGroupRes = await searchApi.searchGroup(addUserOrGroupDialog.value.searchText)
      addUserOrGroupDialog.value.searchResult.group = searchGroupRes.data
      // 清空用户结果
      addUserOrGroupDialog.value.searchResult.user = null
    }
    // 查询结果部分显示
    addUserOrGroupDialog.value.isResultBox = true
  } catch (error) {
    console.error(error)
    ElMessage.error('搜索失败，请稍后重试')
  } finally {
    // 关闭加载状态
    addUserOrGroupDialog.value.isLoading = false
  }
}

const myData = userInfoStore()
// 添加用户dialog数据
const addContactDialog = ref({
  sendBtn: false,
  isShow: false,
  elSelectData: {
    groupOptions: [],
    selectedGroupId: null
  },
  contact: {
    //发送申请用户昵称
    nickName: '',
    // 验证信息
    verifyInfo: '',
    // 联系人id(被添加用户id)
    contactUserId: null,
    // 备注(默认网名)
    remarkName: '',
    // 分组id
    groupId: null,
    // 是否重要联系人
    isImportant: 0
  }
})
// 打开添加用户Dialog
const openAddContactDialog = async () => {
  addUserOrGroupDialog.value.addContactIsLoading = true
  // 获取联系人分组信息
  try {
    const res = await contactGroupAPI.getContactGroupByUserId()
    if (res.code !== 200) {
      ElMessage.error('获取用户分组失败')
      return
    }
    // 将分组数据转换为 el-select-v2 所需的格式
    addContactDialog.value.elSelectData.groupOptions = res.data.map(item => ({
      value: item.id,
      label: item.name
    }));

    // 设置默认选中分组
    addContactDialog.value.elSelectData.selectedGroupId =
      res.data.find((item) => Number(item.isDefault) === 1)?.id || null

    // 更新其他属性
    const user = addUserOrGroupDialog.value.searchResult.user
    addContactDialog.value.isShow = true
    addContactDialog.value.contact = {
      nickName: myData.userInfo.nickName,
      verifyInfo: `我是${myData.userInfo.nickName}`,
      contactUserId: user.id,
      remarkName: user.nickName,
      // 使用默认分组
      groupId: addContactDialog.value.elSelectData.selectedGroupId,
      isImportant: 0
    }
  } catch (error) {
    console.log(error)
  } finally {
    addUserOrGroupDialog.value.addContactIsLoading = false
  }
}

// 联系人分组变化时修改contact的group值
const elSelectChange = (contactGroupId) => {
  addContactDialog.value.contact.groupId = contactGroupId
}
const sendContactRequest = async () => {
  addContactDialog.value.sendBtn = true
  try {
    const res = await contactAPI.sendContactRequest(addContactDialog.value.contact)
    if (res.code !== 200) {
      ElMessage.error(res.message || '添加失败，请稍后再试')
      return
    }
    ElMessage.success(res.data)
  } catch (error) {
    console.log(error)
  } finally {
    addContactDialog.value.isShow = false
    addUserOrGroupDialog.value.isShow = false
    addContactDialog.value.sendBtn = false
  }

}

// 加入群组
const joinGroup = () => {
  ElMessage.success('加入群组：' + addUserOrGroupDialog.value.searchText)
}


</script>
<!-- 搜索框组件 -->
<template>
  <div class="search-section">
    <!-- 搜索框 -->
    <el-input
      v-model="modelValue"
      class="search-box"
      size="small"
      placeholder="搜索"
      :prefix-icon="Search"
      clearable
    />
    <!-- 添加按钮 -->
    <div class="open-add-pop-up-box" @click="addBtn = !addBtn">
      <el-icon :size="10"><Plus /></el-icon>
    </div>
    <div v-if="addBtn" class="add-pop-up-box">
      <div @click="openSearchDialog">
        添加群聊/用户
      </div>
      <div>
        创建群聊
      </div>
    </div>

    <!-- 添加用户或者联系人对话框 -->
    <el-dialog
      v-model="addUserOrGroupDialog.isShow"
      width="700"
      top="10vh"
      :close-on-click-modal="false"
      :modal="false"
      :show-close="false"
      class="custom-dialog-style"
    >
      <!-- 自定义 dialog 头部 -->
      <template #header="{ close }">
        <div class="custom-dialog-header">
          <div class="title"><span>添加用户或群组</span></div>
          <div class="close-btn" @click="close">
            <el-icon :size="10"><Close /></el-icon>
          </div>
        </div>
      </template>

      <div class="custom-dialog-body">
        <!-- 搜索框 -->
        <div class="search-input-box">
          <el-input
            size="small"
            v-model="addUserOrGroupDialog.searchText"
            style="width: 350px"
            placeholder="请输入用户邮箱或群组ID"
            clearable
          />
          <el-button
            size="small"
            type="primary"
            :loading="addUserOrGroupDialog.isLoading"
            round
            @click="searchBtnClick"
            >搜索</el-button
          >
        </div>

        <!-- 搜索结果 -->
        <div v-if="addUserOrGroupDialog.isResultBox" class="search-result-box">

          <!-- 用户搜索结果部分 -->
          <div v-if="addUserOrGroupDialog.searchResult.user" class="search-result-content">
            <div class="title"><span>用户</span></div>
            <div class="data">
              <div style="display: flex; height: 60px">
                <div style="padding: 5px 10px 5px 0">
                  <img style="width: 50px; border-radius: 50%" :src="addUserOrGroupDialog.searchResult.user.avatarUrl" alt="">
                </div>
                <div>
                  <div style="height: 30px; line-height: 30px; font-size: 14px; color: #303133;">
                    <span>{{ addUserOrGroupDialog.searchResult.user.nickName }}</span>
                  </div>
                  <div style="height: 20px; line-height: 20px; font-size: 12px; color: #909399">
                    <span>{{ addUserOrGroupDialog.searchResult.user.email }}</span>
                  </div>
                </div>
              </div>
              <div>
                <div class="added" v-if="addUserOrGroupDialog.searchResult.user.isContact">该用户已添加</div>
                <div class="forbidden" v-else-if="addUserOrGroupDialog.searchResult.user.joinType === 2">该用户不许需被添加</div>
                <el-button v-else size="small" type="primary" round :loading="addUserOrGroupDialog.addContactIsLoading" @click="openAddContactDialog">添加</el-button>
              </div>
            </div>

            <!-- 用户添加dialog -->
            <el-dialog
              v-model="addContactDialog.isShow"
              width="350px"
              top="10vh"
              :close-on-click-modal="false"
              :modal="false"
              :show-close="false"
              class="custom-dialog-style"
            >
              <!-- 自定义 dialog 头部 -->
              <template #header="{ close }">
                <div class="custom-dialog-header">
                  <div class="title"><span>申请添加为联系人</span></div>
                  <div class="close-btn" @click="close">
                    <el-icon :size="10"><Close /></el-icon>
                  </div>
                </div>
              </template>

              <div class="add-contact-dialog-body">
                <!-- 用户头像网名email -->
                <div class="contact-avatar-nickname-email">
                  <img
                    class="contact-avatar"
                    :src="addUserOrGroupDialog.searchResult.user.avatarUrl"
                    alt=""
                  />
                  <div style="padding: 9px">
                    <div style="font-size: 12px; color: #303133">
                      <span>{{ addUserOrGroupDialog.searchResult.user.nickName }}</span>
                    </div>
                    <div style="font-size: 10px; color: #909399">
                      <span>{{ addUserOrGroupDialog.searchResult.user.email }}</span>
                    </div>
                  </div>
                </div>

                <!-- 验证信息 -->
                <div>
                  <div class="item-title">
                    填写验证信息
                  </div>
                  <div>
                    <el-input
                      v-model="addContactDialog.contact.verifyInfo"
                      :rows="3"
                      type="textarea"
                      maxlength="50"
                      show-word-limit
                      input-style="resize:none;"
                    />
                  </div>
                </div>

                <!-- 备注 -->
                <div>
                  <div class="item-title">
                    备注
                  </div>
                  <div>
                    <el-input
                      size="default"
                      v-model="addContactDialog.contact.remarkName"
                      maxlength="10"
                      show-word-limit
                    />
                  </div>
                </div>

                <!-- 分组 -->
                <div>
                  <div class="item-title">分组</div>
                  <div>
                    <el-select-v2
                      size="default"
                      :height="110"
                      @change="elSelectChange"
                      v-model="addContactDialog.elSelectData.selectedGroupId"
                      :options="addContactDialog.elSelectData.groupOptions"
                    />
                  </div>
                </div>
                <!-- 重要联系人 -->
                <div class="set-important">
                  <div><span>设置为重要联系人</span></div>
                  <div>
                    <el-switch
                      v-model="addContactDialog.contact.isImportant"
                      :active-value="1"
                      :inactive-value="0"
                      size="default"
                      style="--el-switch-on-color: #13ce66; --el-switch-off-color: #dcdfe6"
                    />
                  </div>
                </div>
              </div>

              <div class="add-contact-dialog-footer">
                <el-button
                  size="small"
                  round
                  @click="addContactDialog.isShow = false"
                >取消</el-button>
                <el-button
                  size="small"
                  type="primary"
                  round
                  :loading="addContactDialog.sendBtn"
                  @click="sendContactRequest"
                >发送申请</el-button>
              </div>

            </el-dialog>
          </div>

          <!-- 群组搜索结果部分 -->
          <div v-else-if="addUserOrGroupDialog.searchResult.group" class="search-result-content">
            <div class="title"><span>群组</span></div>
            <div class="data">
              <div style="display: flex; height: 60px">
                <div style="padding: 5px 10px 5px 0">
                  <img style="width: 50px; border-radius: 50%" :src="addUserOrGroupDialog.searchResult.group.avatarUrl" alt="">
                </div>
                <div>
                  <div style="height: 30px; line-height: 30px; font-size: 14px; color: #303133;">
                    <span>{{ addUserOrGroupDialog.searchResult.group.groupName }}</span>
                  </div>
                  <div style="height: 20px; line-height: 20px; font-size: 12px; color: #909399">
                    <span>{{ addUserOrGroupDialog.searchResult.group.groupId }}</span>
                  </div>
                </div>
              </div>
              <div>
                <div class="added" v-if="addUserOrGroupDialog.searchResult.group.isJoin">该群组已加入</div>
                <div class="forbidden" v-else-if="addUserOrGroupDialog.searchResult.group.groupJoinType === 2">该群组不许需被加入</div>
                <el-button v-else size="small" type="primary" round @click="joinGroup">添加</el-button>
              </div>
            </div>

            <!-- TODO 添加群组Dialog -->
          </div>

          <!-- 未查到用户及群组 -->
          <div v-else style="height: 200px; line-height: 200px; text-align: center">
            <span>未查询到相关用户或群组信息</span>
          </div>
        </div>


      </div>
    </el-dialog>
  </div>

</template>

<style scoped>
.search-section {
  width: 220px;
  height: 40px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  position: relative;
}

.search-box {
  width: 180px;
  height: 26px;
}
.el-input__wrapper {
  background: none;
}
.open-add-pop-up-box {
  width: 26px;
  height: 26px;
  margin-left: 8px;
  box-shadow: 0 0 0 1px #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  transition: box-shadow 0.2s ease;
}
.open-add-pop-up-box:hover {
  box-shadow: 0 0 0 1px #c0c4cc;
}

/*添加用户、群组，创建群组弹出框*/
.add-pop-up-box {
  width: 110px;
  height: 60px;
  font-size: 12px;
  color: #303133;
  position: absolute;
  top: 40px;
  right: -70px;
  z-index: 9999;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}
.add-pop-up-box div {
  height: 30px;
  line-height: 30px;
  text-align: left;
  padding: 0 0 0 10px;
  cursor: pointer;
}
.add-pop-up-box div:hover {
  background: #f5f5f5;
}

/* 添加联系人或者群聊 dialog */
:deep(.custom-dialog-style) {
  border-radius: 10px;
  background: linear-gradient(-20deg, rgb(233, 222, 250) 0%, rgb(251, 252, 219) 100%);
  padding: 0;

  .el-dialog__header {
    padding: 0;
  }
}

/*自定义 header */
.custom-dialog-header {
  height: 29px;
  font-size: 14px;
  line-height: 29px;
  color: #303133;
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
}
.custom-dialog-header .title {
  margin: 0 auto;
}
.custom-dialog-header .close-btn {
  width: 29px;
  height: 29px;
  text-align: center;
  cursor: pointer;
  transition: background 0.3s ease;
  border-top-right-radius: 10px;
}
.custom-dialog-header .close-btn:hover {
  background: rgba(255, 255, 255, 0.4);
}

.custom-dialog-body .search-input-box {
  height: 25px;
  display: flex;
  justify-content: space-between;
  margin: 0 auto;
  padding: 25px 25px 19px 25px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
}

.custom-dialog-body {
  height: 490px;
}
.search-result-content {
  margin-top: 10px;
}
/*查询结果标题：用户 or 群组*/
.search-result-content .title {
  height: 30px;
  font-size: 12px;
  line-height: 30px;
  padding: 0 25px 0 25px;
}
/*查询结果数据*/
.search-result-content .data {
  height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 25px 0 25px;
  transition: background 0.3s ease;
}
.search-result-content .data:hover {
  background: rgba(255, 255, 255, 0.4);
}
/*用户群组 已添加*/
.added {
  font-size: 12px;
  color: #909399;
  padding: 5px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.4);
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.12);
  cursor: pointer;
}
/*用户群组 禁止添加*/
.forbidden {
  font-size: 12px;
  color: #f89898;
  padding: 5px;
  border-radius: 10px;
  background: #fde2e2;
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.12);
  cursor: pointer;
}

/*添加联系人dialog*/
.add-contact-dialog-body > div {
  width: 300px;
  margin: 10px auto 0 auto;
}
/*头像、网名、邮箱*/
.add-contact-dialog-body .contact-avatar-nickname-email {
  margin-top: 10px;
  display: flex;
}
/*头像部分*/
.contact-avatar-nickname-email .contact-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-top: 5px;
}

/*验证信息文本输入框*/
:deep(.el-textarea__inner) {
  resize: none;
}
.add-contact-dialog-body .item-title {
  height: 25px;
  font-size: 12px;
  line-height: 25px;
  color: #909399;
}
/* 设置为重要联系人部分 */
.add-contact-dialog-body .set-important {
  height: 70px;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
/*脚部部分*/
.add-contact-dialog-footer {
  display: flex;
  justify-content: end;
  padding: 15px 25px 20px 25px;
}

</style>
