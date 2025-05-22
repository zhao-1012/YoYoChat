<script setup>
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowRight, Close, Loading } from '@element-plus/icons-vue'
import { onMounted, ref } from 'vue'
import contactApi from '../../../apis/contact'
import contactGroupApi from '../../../apis/contactGroup'
import notifApi from '../../../apis/notification'
import { debounce } from 'lodash'

import { notificationStore } from '../../../store/notification'
const notifStore = notificationStore()
import { userInfoStore } from '../../../store/userInfo'
const myInfo = userInfoStore()

defineProps({
  contacts: Array
})
const emit = defineEmits(['selectItem'])

onMounted(() => {
  // TODO 获取联系人基本信息
  console.log('联系人组件加载完毕')
})

// 联系人管理 分组管理 联系人通知
const labelData = ref([
  { id: 1, content: '联系人管理' },
  { id: 2, content: '分组管理' },
  { id: 3, content: '联系人通知' }
])

const dialogData = ref({
  isDialogShow: false, // 是否显示
  isLoading: false, // 是否加载
  searchBox: '', // 搜索框关键字
  labelData: {}, // 标签数据（联系人管理，分组管理，联系人通知）
  originalData: {}, //原始数据
  data: {} // 要展现的数据
})

// 打开 Dialog 弹出框展示对应的数据
const labelClick = async (label) => {
  // 显示弹窗 + 显示加载
  dialogData.value.labelData = label
  dialogData.value.originalData = {}
  dialogData.value.data = {} // 每次点开前清空上次数据
  dialogData.value.searchBox = null
  dialogData.value.isLoading = true
  dialogData.value.isDialogShow = true

  // id = 1 联系人管理
  if (label.id === 1) {
    ElMessage.success('获取联系人数据')
    setTimeout(() => {
      console.log('联系人数据获取成功')
      dialogData.value.isLoading = false
    }, 3000)
  }
  // id = 2 联系人分组
  else if (label.id === 2) {
    try {
      const res = await contactGroupApi.getContactGroupByUserId()
      if (res.code !== 200) {
        dialogData.value.isDialogShow = false
        ElMessage.error('网络错误，请稍后再试')
        return
      }
      dialogData.value.originalData = res.data
      dialogData.value.data = res.data
    } catch (error) {
      dialogData.value.isDialogShow = false
      ElMessage.error('分组获取失败，请稍后再试')
      console.error(error)
    } finally {
      dialogData.value.isLoading = false
    }
  }

  // id = 3 联系人通知
  else if (label.id === 3) {
    try {
      const res = await notifApi.getContactNotif()
      if (res.code !== 200) {
        dialogData.value.isDialogShow = false
        ElMessage.error('网络错误，请稍后再试')
        return
      }
      dialogData.value.originalData = res.data
      dialogData.value.data = res.data
      // 清空通知状态
      notifStore.setUnreadMark('contact', false)
    } catch (error) {
      dialogData.value.isDialogShow = false
      ElMessage.error('获取失败，请稍后再试')
      console.error(error)
    } finally {
      dialogData.value.isLoading = false
    }
  }
}

// 同意好友申请对话框数据
const agreeFriendRequestDialog = ref({
  // 是否显示
  isShow: false,
  // 同意、确认按钮是否加载
  agreeBtnIsLoading: false,
  rejectBtnIsLoading: false,
  confirmBtnIsLoading: false,
  // el-select数据
  elSelectData: {
    groupOptions: [],
    selectedGroupId: null
  },
  // 请求携带数据
  carryData: {
    // 通知id
    notifId: null,
    // 操作类型 1同意 2拒绝
    type: null,
    // 分组id
    groupId: null,
    // 备注
    remarkName: '',
    // 是否重要联系人
    isImportant: 0
  }
})
// 打开同意好友申请对话框
const openAgreeFriendRequestDialog = async (data) => {
  agreeFriendRequestDialog.value.btnIsLoading = true
  try {
    // 获取联系人分组信息
    const res = await contactGroupApi.getContactGroupByUserId()
    if (res.code !== 200) {
      ElMessage.error('获取用户分组失败')
      return
    }
    // 将分组数据转换为 el-select-v2 所需的格式
    agreeFriendRequestDialog.value.elSelectData.groupOptions = res.data.map((item) => ({
      value: item.id,
      label: item.name
    }))

    // 设置默认选中分组
    agreeFriendRequestDialog.value.elSelectData.selectedGroupId =
      res.data.find((item) => Number(item.isDefault) === 1)?.id || null

    // 更新其他属性
    agreeFriendRequestDialog.value.isShow = true
    agreeFriendRequestDialog.value.carryData = {
      notifId: data.id,
      type: 1,
      groupId: agreeFriendRequestDialog.value.elSelectData.selectedGroupId,
      remarkName: data.otherNickName,
      isImportant: 0
    }
  } catch (error) {
    console.log(error)
    agreeFriendRequestDialog.value.isShow = false
  } finally {
    agreeFriendRequestDialog.value.btnIsLoading = false
  }
}
// 联系人分组变化时修改contact的group值
const elSelectChange = (contactGroupId) => {
  agreeFriendRequestDialog.value.carryData.groupId = contactGroupId
}

// 同意好友请求
const agreeFriendRequest = async () => {
  agreeFriendRequestDialog.value.confirmBtnIsLoading = true
  try {
    const res = await contactApi.handleFriendRequest(agreeFriendRequestDialog.value.carryData)
    if (res.code !== 200) {
      ElMessage.error(res.message || '网络错误，请稍后再试')
      agreeFriendRequestDialog.value.isShow = false
      return
    }
    ElMessage.success('操作成功')

    // 更新通知列表
    const notifList = await notifApi.getContactNotif()
    if (notifList.code !== 200) {
      ElMessage.error('通知列表更新失败，请稍后再试')
      // 关闭当前弹出框和通知弹出框
      agreeFriendRequestDialog.value.isShow = false
      dialogData.value.isDialogShow = false
      return
    }
    dialogData.value.originalData = notifList.data
    dialogData.value.data = notifList.data
    agreeFriendRequestDialog.value.isShow = false
  } catch (error) {
    console.log(error)
    agreeFriendRequestDialog.value.isShow = false
  } finally {
    agreeFriendRequestDialog.value.confirmBtnIsLoading = false
  }
}

// 拒绝好友申请
const rejectFriendRequest = async (data) => {
  agreeFriendRequestDialog.value.rejectBtnIsLoading = true
  try {
    agreeFriendRequestDialog.value.carryData = {
      notifId: data.id,
      type: 2,
      groupId: null,
      remarkName: null,
      isImportant: null
    }
    const res = await contactApi.handleFriendRequest(agreeFriendRequestDialog.value.carryData)
    if (res.code !== 200) {
      ElMessage.error('网络错误，请稍后再试')
      return
    }
    ElMessage.success('操作成功')
    // 更新通知列表
    const notifList = await notifApi.getContactNotif()
    if (notifList.code !== 200) {
      ElMessage.error('通知列表更新失败，请稍后再试')
      // 关闭当前弹出框和通知弹出框
      agreeFriendRequestDialog.value.isShow = false
      dialogData.value.isDialogShow = false
      return
    }
    dialogData.value.originalData = notifList.data
    dialogData.value.data = notifList.data
    agreeFriendRequestDialog.value.isShow = false
  } catch (error) {
    console.log(error)
  }
}

// 添加、更新对话框数据
const addOrUpdateContactGroupDialog = ref({
  isDialogShow: false, // 是否显示
  isLoading: false, // 是否加载
  isEdit: false, // 是否为编辑
  contactGroupId: null, //  联系人分组id
  inputText: '' //  input文本
})
// 打开添加联系人分组模式对话框
const openAddContactGroupDialog = () => {
  if (dialogData.value.data.length >= 10) {
    ElMessage.info('您最多只能创建 10 个联系人分组')
    return
  }
  addOrUpdateContactGroupDialog.value = {
    isDialogShow: true,
    isLoading: false,
    isEdit: false,
    contactGroupId: null,
    inputText: ''
  }
}
// 打开编辑联系人分组模式对话框
const openEditContactGroupDialog = (item) => {
  addOrUpdateContactGroupDialog.value = {
    isDialogShow: true,
    isLoading: false,
    isEdit: true,
    contactGroupId: item.id,
    inputText: item.name
  }
}
// 添加、更新联系人分组按钮点击事件
const addOrUpdateContactGroupBtn = async () => {
  addOrUpdateContactGroupDialog.value.isLoading = true
  if (!addOrUpdateContactGroupDialog.value.inputText?.trim()) {
    ElMessage.error('分组名字不能为空')
    return
  }

  addOrUpdateContactGroupDialog.value.isLoading = true
  try {
    let res
    if (addOrUpdateContactGroupDialog.value.isEdit) {
      // 编辑操作
      res = await contactGroupApi.updateContactGroup(
        addOrUpdateContactGroupDialog.value.contactGroupId,
        addOrUpdateContactGroupDialog.value.inputText.trim()
      )
    } else {
      const exists = dialogData.value.data.some(
        (item) =>
          item.name.trim().toLowerCase() ===
          addOrUpdateContactGroupDialog.value.inputText.toLowerCase()
      )
      if (exists) {
        ElMessage.warning('该分组名称已存在，请勿重复创建')
        return
      }
      // 添加操作
      res = await contactGroupApi.addContactGroup(
        addOrUpdateContactGroupDialog.value.inputText.trim()
      )
    }
    if (res.code !== 200) {
      ElMessage.error(res.message || '操作失败，请稍后再试')
      return
    }
    // 更新分组列表
    const contactGroupList = await updateContactGroupList()
    if (!contactGroupList) return

    // 所有步骤成功后，关闭对话框并提示
    ElMessage.success(addOrUpdateContactGroupDialog.value.isEdit ? '更新成功' : '添加成功')
    addOrUpdateContactGroupDialog.value.isDialogShow = false
  } catch (error) {
    ElMessage.error(error.message || '系统异常')
  } finally {
    addOrUpdateContactGroupDialog.value.isLoading = false
  }
}

const deleteBtnLoading = ref(false)
// 删除联系人分组按钮点击事件
const deleteContactGroupBtn = debounce((item) => {
  ElMessageBox.confirm(`是否确认删除分组 "${item.name}"？`, {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
    buttonSize: 'small',
    customStyle:
      'background: linear-gradient(-20deg, rgb(233, 222, 250) 0%, rgb(251, 252, 219) 100%);',
    roundButton: true
  })
    .then(async () => {
      deleteBtnLoading.value = true
      try {
        const res = await contactGroupApi.deleteContactGroup(item.id)
        if (res.code !== 200) {
          ElMessage.error(res.message || '删除失败，请稍后再试')
          return
        }
        // 更新群组列表
        const contactGroupList = await updateContactGroupList()
        if (!contactGroupList) return
        ElMessage.success(`分组"${item.name}"已删除`)
      } catch (error) {
        console.log(error)
        ElMessage.error('系统异常，请稍后再试')
      } finally {
        deleteBtnLoading.value = false
      }
    })
    .catch(() => {
      ElMessage.info('操作已取消')
    })
}, 300)

// 更新联系人列表
const updateContactGroupList = async () => {
  try {
    const res = await contactGroupApi.getContactGroupByUserId()
    if (res.code !== 200) {
      ElMessage.error(res.message || '分组列表更新失败，请稍后刷新')
      return null
    }
    dialogData.value.searchBox = ''
    dialogData.value.originalData = res.data
    dialogData.value.data = res.data
    return res.data
  } catch (error) {
    ElMessage.error('系统异常，请稍后再试')
    console.error(error)
    return null
  }
}

// 设置分组为默认分组
const setDefaultLoading = ref(false)
const setDefault = async (item) => {
  setDefaultLoading.value = true
  try {
    const res = await contactGroupApi.setDefaultContactGroup(item.id)
    if (res.code !== 200) {
      ElMessage.error(res.message || '设置失败')
      return
    }
    // 设置成功更新分组列表
    const contactGroupList = await contactGroupApi.getContactGroupByUserId()
    if (contactGroupList.code !== 200) {
      ElMessage.error(contactGroupList.message || '联系人分组列表更新失败')
      return
    }
    // 更新分组列表数据
    dialogData.value.searchBox = ''
    dialogData.value.originalData = contactGroupList.data
    dialogData.value.data = contactGroupList.data
    // 完成所有操作弹出提示
    ElMessage.success('设置成功')
  } catch (error) {
    ElMessage.error(error.message || '系统异常')
  } finally {
    setDefaultLoading.value = false
  }
}

/**
 * 根据模糊查询数据
 */
const fuzzyQueriesContactGroup = () => {
  const keyword = dialogData.value.searchBox.trim().toLowerCase()
  if (!keyword) {
    dialogData.value.data = dialogData.value.originalData
    return
  }
  // 从原始数据中进行匹配查询
  dialogData.value.data = dialogData.value.originalData.filter((item) =>
    item.name.toLowerCase().includes(keyword)
  )
}

/**
 * 重置模糊查询
 */
const resetFuzzyQueries = () => {
  dialogData.value.searchBox = ''
  dialogData.value.data = dialogData.value.originalData
}

// 打开折叠区
const openContent = (content) => {
  content.isShow = !content.isShow
}
// 文字内容截断
const truncateText = (text, maxLength = 15) => {
  if (text.length > maxLength) {
    return text.slice(0, maxLength) + '...'
  }
  return text
}
</script>

<template>
  <div class="contact-container">
    <!-- 页面标题 -->
    <div class="contact-container-title">
      <span>联系人</span>
    </div>

    <!-- 滚动条部分 -->
    <div class="scroll-bar-container">
      <el-scrollbar height="505px">
        <!-- 联系人通知与编辑 -->
        <div
          v-for="item in labelData"
          :key="item.id"
          class="contact-notification-edit-section"
          @click="labelClick(item)"
        >
          <el-badge v-if="item.id === 3" :hidden="!notifStore.hasUnreadContact" is-dot :value="1">
            <span>{{ item.content }}</span>
          </el-badge>
          <span v-else>{{ item.content }}</span>
          <el-icon>
            <ArrowRight />
          </el-icon>
        </div>

        <!-- 联系人列表 -->
        <div class="contact-list">
          <!-- 联系人折叠面板 -->
          <div v-for="item in contacts" :key="item.id" class="contact-folding-panel">
            <!-- 标题部分（箭头，分组名称，当前分组内人数） -->
            <div class="folding-panel-title" @click="openContent(item)">
              <div class="icon" :class="{ 'content-rotation': item.isShow }">
                <el-icon>
                  <ArrowRight />
                </el-icon>
              </div>
              <div class="title-name">
                <span>{{ item.title }}</span>
              </div>
              <div class="count">
                <span>{{ item.contact.length }}</span>
              </div>
            </div>
            <!-- 折叠面板面板内容区 -->
            <div
              class="folding-panel-content"
              :style="{
                height: item.isShow ? item.contact.length * 60 + 'px' : '0'
              }"
            >
              <div
                v-for="i in item.contact"
                :key="i.id"
                class="contact-item"
                @click="$emit('selectItem', i)"
              >
                <!-- 头像 -->
                <div class="contact-avatar">
                  <img :src="i.avatarUrl" alt="error" />
                </div>
                <!-- 昵称，备注，在线 -->
                <div>
                  <!-- 有备注情况 -->
                  <div class="contact-nickname-remark">
                    <span v-if="i.remark !== null && i.remark !== ''">
                      {{ truncateText(i.remark + '（' + i.nickName + '）') }}
                    </span>
                    <span v-else>
                      {{ i.nickName }}
                    </span>
                  </div>

                  <!-- TODO 联系人在线状态 -->
                  <!-- 在线 -->
                  <div v-if="i.onlineState" class="contact-online-state">
                    <div>
                      <svg
                        t="1746122499543"
                        class="icon"
                        viewBox="0 0 1024 1024"
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        p-id="6672"
                        width="16"
                        height="16"
                      >
                        <path
                          d="M896 128H128c-35.2 0-64 28.8-64 64v512c0 35.2 28.8 64 64 64h362.368v64H288c-17.6 0-32 14.4-32 32s14.4 32 32 32h448c17.6 0 32-14.4 32-32s-14.4-32-32-32H554.368v-64H896c35.2 0 64-28.8 64-64V192c0-35.2-28.8-64-64-64z m0 544a32 32 0 0 1-32 32h-704a32 32 0 0 1-32-32v-448a32 32 0 0 1 32-32h704a32 32 0 0 1 32 32v448z"
                          p-id="6673"
                          fill="#2cea8d"
                        ></path>
                        <path
                          d="M649.408 329.344L445.76 532.992 332.608 419.84a32.128 32.128 0 0 0-45.248 0 32.128 32.128 0 0 0 0 45.248l135.744 135.744v0.064a32.128 32.128 0 0 0 45.248 0l226.304-226.304a32 32 0 0 0-45.248-45.248z"
                          p-id="6674"
                          fill="#2cea8d"
                        ></path>
                      </svg>
                    </div>
                    <div>在线</div>
                  </div>

                  <!--离线-->
                  <div v-else class="contact-online-state">
                    <div>
                      <svg
                        t="1746124275664"
                        class="icon"
                        viewBox="0 0 1024 1024"
                        version="1.1"
                        xmlns="http://www.w3.org/2000/svg"
                        p-id="12023"
                        width="16"
                        height="16"
                      >
                        <path
                          d="M896 128H128c-35.2 0-64 28.8-64 64v512c0 35.2 28.8 64 64 64h362.368v64H288c-17.6 0-32 14.4-32 32s14.4 32 32 32h448c17.6 0 32-14.4 32-32s-14.4-32-32-32H554.368v-64H896c35.2 0 64-28.8 64-64V192c0-35.2-28.8-64-64-64z m0 544a32 32 0 0 1-32 32h-704a32 32 0 0 1-32-32v-448a32 32 0 0 1 32-32h704a32 32 0 0 1 32 32v448z"
                          p-id="12024"
                          fill="#bbbec9"
                        ></path>
                        <path
                          d="M616.832 287.424L503.68 400.512 390.528 287.424a32.128 32.128 0 0 0-45.248 0 32.128 32.128 0 0 0 0 45.248l113.152 113.152-113.152 113.088a32.128 32.128 0 0 0 0 45.248 32.128 32.128 0 0 0 45.248 0L503.68 491.072 616.832 604.16a32.128 32.128 0 0 0 45.248 0 32.128 32.128 0 0 0 0-45.248L548.928 445.76l113.152-113.152a32.128 32.128 0 0 0 0-45.248 32.064 32.064 0 0 0-45.248 0.064z"
                          p-id="12025"
                          fill="#bbbec9"
                        ></path>
                      </svg>
                    </div>
                    <div>离线</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>

    <!-- 联系人管理、分组管理、联系人通知 dialog -->
    <el-dialog
      v-model="dialogData.isDialogShow"
      width="700"
      top="10vh"
      :close-on-click-modal="false"
      :modal="false"
      :show-close="false"
      class="contact-view-dialog"
    >
      <!-- 自定义 dialog 头部 -->
      <template #header="{ close }">
        <div class="contact-view-dialog-header">
          <div class="title">{{ dialogData.labelData.content }}</div>
          <div class="close-btn" @click="close">
            <el-icon :size="10"><Close /></el-icon>
          </div>
        </div>
      </template>

      <div class="contact-view-dialog-body">
        <!-- 自定义加载状态 -->
        <div v-if="dialogData.isLoading" class="loading-box">
          <!-- svg loading 图标 -->
          <svg
            class="loading-svg"
            viewBox="0 0 1024 1024"
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
          >
            <path
              d="M512 170.666667C323.477333 170.666667 170.666667 323.477333 170.666667 512s152.810667 341.333333 341.333333 341.333333 341.333333-152.810667 341.333333-341.333333h85.333334c0 235.648-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333v85.333334z"
              fill="#409eff"
            />
          </svg>
          <span class="loading-text">加载中...</span>
        </div>

        <div v-else-if="dialogData.labelData.id === 1">联系人管理</div>
        <!-- 联系人分组 -->
        <div v-else-if="dialogData.labelData.id === 2" class="contact-group-section">
          <div class="search-and-add-box">
            <div class="search-box">
              <el-input
                v-model="dialogData.searchBox"
                size="small"
                style="width: 180px; margin-right: 15px"
                clearable
                @clear="resetFuzzyQueries"
                @input="fuzzyQueriesContactGroup"
              />
              <el-button size="small" type="primary" round @click="fuzzyQueriesContactGroup"
                >搜索</el-button
              >
            </div>
            <div class="add-box">
              <el-button size="small" type="primary" round @click="openAddContactGroupDialog"
                >新建分组</el-button
              >
            </div>
          </div>
          <div class="contact-group-content">
            <el-scrollbar height="400px">
              <div class="contact-group-item">
                <div style="width: 250px">分组名称</div>
                <div style="width: 100px; text-align: center">默认分组</div>
                <div style="width: 120px; text-align: center">操作</div>
              </div>
              <div v-for="item in dialogData.data" :key="item.id" class="contact-group-item">
                <div style="width: 250px">
                  <span>{{ item.name }}</span>
                </div>
                <div style="width: 100px; text-align: center">
                  <el-switch
                    v-model="item.isDefault"
                    :active-value="1"
                    :inactive-value="0"
                    :disabled="item.isDefault === 1"
                    :loading="setDefaultLoading"
                    style="--el-switch-on-color: #13ce66; --el-switch-off-color: #dcdfe6"
                    @change="setDefault(item)"
                  ></el-switch>
                </div>
                <div style="width: 120px">
                  <el-button
                    size="small"
                    type="primary"
                    round
                    @click="openEditContactGroupDialog(item)"
                    >编辑</el-button
                  >
                  <el-button
                    size="small"
                    type="danger"
                    :disabled="dialogData.originalData.length === 1 || item.isDefault === 1"
                    round
                    :loading="deleteBtnLoading"
                    @click="deleteContactGroupBtn(item)"
                    >删除</el-button
                  >
                </div>
              </div>
            </el-scrollbar>
          </div>
        </div>

        <!-- 联系人通知 -->
        <div v-else-if="dialogData.labelData.id === 3" class="contact-notif-section">
          <el-scrollbar height="470px">
            <div v-for="item in dialogData.data" :key="item.id" class="contact-notif-item">
              <!-- 头像 -->
              <div class="contact-notif-item-left">
                <img :src="item.otherAvatar" alt="error" />
              </div>
              <div class="contact-notif-item-middle">
                <div class="status-info">
                  <div style="padding: 0 5px 0 0; color: #409eff">
                    <span>{{ item.otherNickName }}</span>
                  </div>
                  <!-- 判断是否是当前用户发送的请求 -->
                  <div
                    v-if="item.fromUserId === myInfo.userInfo.id"
                    style="padding: 0 5px 0 0; color: #303133"
                  >
                    <!-- 当前用户发送的请求 -->
                    <span v-if="item.status === 0">等待对方同意</span>
                    <span v-else-if="item.status === 1">对方已同意你的请求</span>
                    <span v-else-if="item.status === 2">对方已拒绝你的请求</span>
                  </div>
                  <div v-else style="padding: 0 5px 0 0; color: #303133">
                    <!-- 别人发送给当前用户的请求 -->
                    <span v-if="item.status === 0">请求添加你为好友</span>
                    <span v-else-if="item.status === 1">已同意对方请求</span>
                    <span v-else-if="item.status === 2">已拒绝对方请求</span>
                  </div>
                  <div style="color: #909399">
                    <span>{{ item.createTime.slice(0, 10) }}</span>
                  </div>
                </div>
                <div class="leave-message">
                  <span>留言：{{ item.content }}</span>
                </div>
              </div>
              <div class="contact-notif-item-right">
                <!-- 判断是否是当前用户发送的请求 -->
                <div v-if="item.fromUserId === myInfo.userInfo.id">
                  <!-- 当前用户发送的请求 -->
                  <div v-if="item.status === 0">
                    <span>等待验证</span>
                  </div>
                  <div v-else-if="item.status === 1" style="color: #95d475">
                    <span>对方已同意</span>
                  </div>
                  <div v-else-if="item.status === 2" style="color: #f56c6c">
                    <span>对方已拒绝</span>
                  </div>
                </div>
                <div v-else>
                  <!-- 别人发送给当前用户的请求 -->
                  <div v-if="item.status === 0">
                    <el-button
                      size="small"
                      type="danger"
                      round
                      @click="rejectFriendRequest(item)"
                    >拒绝</el-button
                    >
                    <el-button
                      size="small"
                      type="primary"
                      round
                      :loading="agreeFriendRequestDialog.btnIsLoading"
                      @click="openAgreeFriendRequestDialog(item)"
                      >同意</el-button
                    >
                  </div>
                  <div v-else-if="item.status === 1" style="color: #95d475">
                    <span>已同意</span>
                  </div>
                  <div v-else-if="item.status === 2" style="color: #f56c6c">
                    <span>已拒绝</span>
                  </div>
                </div>
              </div>
            </div>
          </el-scrollbar>
          <div class="attention-text">
            <span>注：通知最多可保存一周，请及时处理</span>
          </div>
        </div>
      </div>

      <!-- 添加、更新联系人分组对话框 -->
      <el-dialog
        v-model="addOrUpdateContactGroupDialog.isDialogShow"
        width="400"
        top="20vh"
        :close-on-click-modal="false"
        :modal="false"
        :show-close="false"
        class="contact-view-dialog"
      >
        <!-- 自定义 dialog 头部 -->
        <template #header="{ close }">
          <div class="contact-view-dialog-header">
            <div class="title">
              {{ addOrUpdateContactGroupDialog.isEdit ? '编辑联系人分组' : '新建联系人分组' }}
            </div>
            <div class="close-btn" @click="close">
              <el-icon :size="10"><Close /></el-icon>
            </div>
          </div>
        </template>

        <div class="add-contact-dialog-body">
          <div class="name-input">
            <span>请输入分组名称</span>
            <el-input
              v-model="addOrUpdateContactGroupDialog.inputText"
              size="default"
              maxlength="10"
              show-word-limit
              style="width: 180px; margin-left: 20px"
              clearable
            />
          </div>
          <div class="operation">
            <el-button
              size="small"
              round
              @click="addOrUpdateContactGroupDialog.isDialogShow = false"
              >取消</el-button
            >
            <el-button
              :loading="addOrUpdateContactGroupDialog.isLoading"
              style="margin-left: 20px"
              size="small"
              type="primary"
              round
              @click="addOrUpdateContactGroupBtn"
            >
              {{ addOrUpdateContactGroupDialog.isEdit ? '保存修改' : '添加' }}
            </el-button>
          </div>
        </div>
      </el-dialog>

      <!-- 同意好友申请对话框 -->
      <el-dialog
        v-model="agreeFriendRequestDialog.isShow"
        width="350px"
        top="15vh"
        :close-on-click-modal="false"
        :modal="false"
        :show-close="false"
        class="contact-view-dialog"
      >
        <!-- 自定义 dialog 头部 -->
        <template #header="{ close }">
          <div class="contact-view-dialog-header">
            <div class="title">同意申请</div>
            <div class="close-btn" @click="close">
              <el-icon :size="10"><Close /></el-icon>
            </div>
          </div>
        </template>

        <div class="agree-friend-request-dialog-body">
          <div>
            <div class="item-title">分组</div>
            <div>
              <el-select-v2
                v-model="agreeFriendRequestDialog.elSelectData.selectedGroupId"
                size="default"
                :height="110"
                :options="agreeFriendRequestDialog.elSelectData.groupOptions"
                @change="elSelectChange"
              />
            </div>
          </div>

          <!-- 备注 -->
          <div>
            <div class="item-title">备注</div>
            <div>
              <el-input
                v-model="agreeFriendRequestDialog.carryData.remarkName"
                size="default"
                maxlength="10"
                show-word-limit />
            </div>
          </div>

          <!-- 重要联系人 -->
          <div class="set-important">
            <div><span>设置为重要联系人</span></div>
            <div>
              <el-switch
                v-model="agreeFriendRequestDialog.carryData.isImportant"
                :active-value="1"
                :inactive-value="0"
                size="default"
                style="--el-switch-on-color: #13ce66; --el-switch-off-color: #dcdfe6"
              />
            </div>
          </div>
        </div>
        <div class="agree-friend-request-dialog-footer">
          <el-button
            size="small"
            round
            @click="agreeFriendRequestDialog.isShow = false"
          >取消</el-button>
          <el-button
            size="small"
            type="primary"
            round
            :loading="agreeFriendRequestDialog.confirmBtnIsLoading"
            @click="agreeFriendRequest"
          >确认</el-button>
        </div>
      </el-dialog>
    </el-dialog>
  </div>
</template>
<style scoped>
/* 联系人容器 */
.contact-container {
  height: 570px;
  margin: 15px 0 0 0;
}

/* 容器标题 */
.contact-container-title {
  width: 220px;
  height: 48px;
  color: #303133;
  font-size: 14px;
  line-height: 50px;
  text-align: center;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 12px;
  margin: 0 auto;
}

/* 滚动部分 */
.scroll-bar-container {
  margin: 15px 0 0 0;
}

/* 通知编辑部分 */
.contact-notification-edit-section {
  height: 35px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #303133;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.4);
  padding: 0 10px 0 10px;
  cursor: pointer;
  transition: background 0.3s ease;
}
.contact-notification-edit-section:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* 联系人列表 */
.contact-list {
  margin: 15px 0 0 0;
  /*min-height: 420px;*/
}

/*折叠面板title*/
.folding-panel-title {
  height: 45px;
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #303133;
  background: rgba(255, 255, 255, 0.4);
  cursor: pointer;
}
.folding-panel-title .icon {
  margin-left: 10px;
  width: 20px;
  height: 16px;
  transition: transform 0.3s ease;
}
.folding-panel-title .title-name {
  width: 180px;
}
.folding-panel-title .count {
  font-size: 12px;
  width: 30px;
}
/* 内容顺时针旋转九十度 */
.content-rotation {
  transform: rotate(90deg);
}

/*折叠内容*/
.folding-panel-content {
  transition: height 0.5s ease;
  overflow: hidden;
}

/*联系人*/
.contact-item {
  height: 60px;
  background: rgba(255, 255, 255, 0.4);
  display: flex;
}
.contact-item:hover {
  background: rgba(255, 255, 255, 0.1);
}
/*联系人头像*/
.contact-item .contact-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  margin: 5px 20px 5px 10px;
}
/*联系人备注或昵称*/
.contact-item .contact-nickname-remark {
  height: 35px;
  color: #303133;
  font-size: 14px;
  line-height: 35px;
}
/*联系人在线状态*/
.contact-item .contact-online-state {
  height: 20px;
  color: #909399;
  font-size: 12px;
  line-height: 20px;
  display: flex;
}
.contact-online-state .icon {
  margin: 3px 3px 0 0;
}

/* 联系人管理、分组管理、联系人通知 dialog */
:deep(.contact-view-dialog) {
  border-radius: 6px;
  background: linear-gradient(-20deg, rgb(233, 222, 250) 0%, rgb(251, 252, 219) 100%);
  padding: 0;

  .el-dialog__header {
    padding: 0;
  }
}

/*dialog 头部*/
.contact-view-dialog-header {
  height: 29px;
  font-size: 14px;
  line-height: 29px;
  color: #303133;
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
}
/* 弹窗头部标题 */
.contact-view-dialog-header .title {
  margin: 0 auto;
}
/* 弹窗头部的关闭按钮 */
.contact-view-dialog-header .close-btn {
  width: 29px;
  height: 29px;
  text-align: center;
  cursor: pointer;
  transition: background 0.3s ease;
  border-top-right-radius: 6px;
}
.contact-view-dialog-header .close-btn:hover {
  background: rgba(255, 255, 255, 0.4);
}

/* 自定义加载条 */
.contact-view-dialog-body {
  height: 490px;
}
.loading-box {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.loading-svg {
  animation: spin 1s linear infinite;
}
.loading-text {
  margin-top: 10px;
  font-size: 14px;
  color: #888;
}
@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

/* TODO联系人 */

/* 联系人分组 */
.contact-group-section {
}
/* 搜索框和添加分组按钮 */
.contact-group-section .search-and-add-box {
  width: 600px;
  height: 25px;
  margin: 0 auto;
  padding: 35px 0 30px 0;
  display: flex;
  justify-content: space-between;
}
/* 联系人分组项 */
.contact-group-item {
  height: 50px;
  font-size: 14px;
  color: #303133;
  line-height: 50px;
  padding: 0 50px 0 50px;
  display: flex;
  justify-content: space-between;
  transition: background 0.3s ease;
}
.contact-group-item:hover {
  background-color: rgba(255, 255, 255, 0.4);
}
/* 添加联系人分组 */
.add-contact-dialog-body .name-input {
  padding: 30px 50px 30px 50px;
}
.add-contact-dialog-body .operation {
  display: flex;
  justify-content: end;
  padding: 0 25px 25px 0;
}

/* 联系人通知 */
.contact-notif-section {
}
.contact-notif-section .contact-notif-item {
  height: 70px;
  display: flex;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.4);
  margin: 20px;
  cursor: pointer;
}
.contact-notif-item-left img {
  height: 50px;
  width: 50px;
  border-radius: 50%;
  margin: 10px 10px 10px 20px;
}
.contact-notif-item-middle {
  width: 440px;
}
.contact-notif-item-middle .status-info {
  display: flex;
  font-size: 12px;
  padding: 15px 0 0 0;
}
.contact-notif-item-middle .leave-message {
  font-size: 10px;
  color: #909399;
  padding: 5px 0 0 0;
}
.contact-notif-item-right {
  width: 130px;
  text-align: center;
  font-size: 12px;
  color: #909399;
  align-content: center;
}
.contact-notif-section .attention-text {
  height: 20px;
  font-size: 10px;
  line-height: 20px;
  color: #606266;
  text-align: end;
  padding: 0 15px;
}

/*同意好友申请对话框*/
.agree-friend-request-dialog-body {

}
.agree-friend-request-dialog-body > div{
  margin: 20px auto 0 auto;
  width: 310px;
}
.agree-friend-request-dialog-body .item-title {
  height: 25px;
  font-size: 12px;
  line-height: 25px;
  color: #909399;
}
.agree-friend-request-dialog-body .set-important {
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.agree-friend-request-dialog-footer {
  text-align: right;
  padding: 30px 20px 20px 30px;
}
</style>
