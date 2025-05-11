<script setup>
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowRight, Close, Loading } from '@element-plus/icons-vue'
import { onMounted, ref } from 'vue'
import contactApi from '../../../apis/contactGroup'
import { debounce } from 'lodash'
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

  // id = 2 联系人分组
  if (label.id === 2) {
    try {
      const res = await contactApi.getContactGroupByUserId()
      if (res.code !== 200) {
        ElMessage.error('网络错误，请稍后再试')
        return
      }
      dialogData.value.originalData = res.data
      dialogData.value.data = res.data
    } catch (error) {
      ElMessage.error('获取失败，请稍后再试')
      console.error(error)
    } finally {
      // 所有情况下都关闭loading
      dialogData.value.isLoading = false
    }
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
  console.log(item)
  addOrUpdateContactGroupDialog.value = {
    isDialogShow: true,
    isLoading: false,
    isEdit: true,
    contactGroupId: item.id,
    inputText: item.name
  }
}
// 添加联系人分组按钮点击事件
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
      res = await contactApi.updateContactGroup(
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
      res = await contactApi.addContactGroup(addOrUpdateContactGroupDialog.value.inputText.trim())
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
        const res = await contactApi.deleteContactGroup(item.id)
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

const updateContactGroupList = async () => {
  try {
    const res = await contactApi.getContactGroupByUserId()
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
    const res = await contactApi.setDefaultContactGroup(item.id)
    if (res.code !== 200) {
      ElMessage.error(res.message || '设置失败')
      return
    }
    // 设置成功更新分组列表
    const contactGroupList = await contactApi.getContactGroupByUserId()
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
          <span>{{ item.content }}</span>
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
        <div v-else-if="dialogData.labelData.id === 2" class="contact-group-section">
          <div class="search-and-add-box">
            <div class="search-box">
              <el-input
                v-model="dialogData.searchBox"
                size="small"
                style="width: 180px; margin-right: 15px"
                @clear="resetFuzzyQueries"
                @input="fuzzyQueriesContactGroup"
                clearable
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
        <div v-else-if="dialogData.labelData.id === 3">联系人通知</div>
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
  color: #303133;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.4);
  padding: 0 10px 0 10px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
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
</style>
