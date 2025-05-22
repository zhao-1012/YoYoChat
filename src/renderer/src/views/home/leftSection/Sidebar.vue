<script setup>
import { ChatDotRound, User, UserFilled, Close } from '@element-plus/icons-vue'
import { ref, reactive, onMounted } from 'vue'
import { regionData } from 'element-china-area-data'
import { ElMessage, ElLoading, ElImageViewer } from 'element-plus'
import api from '../../../apis/user'
import { calculateAge, getIPLocation, getZodiacSign, parseArea } from '../../../utils/userUtils'

// 引入 @vuepic/vue-datepicker 日期选择器
import VueDatepicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { userInfoStore } from '../../../store/userInfo'
import { notificationStore } from '../../../store/notification'
const notifStore = notificationStore()

const emit = defineEmits(['changeView'])

const handleSelect = (key) => {
  emit('changeView', key)
}

// 获取 pinia 中的 userInfo 实例
const user = userInfoStore()

// 控制 Popover 和 Dialog 显示
const popoverVisible = ref(false)
const editDialogVisible = ref(false)

const userPopoverData = reactive({
  nickName: '',
  email: '',
  gender: null,
  age: null,
  birthday: '',
  month: null,
  day: null,
  zodiacSign: '',
  ipLocation: '',
  area: '',
  personalizedSignature: ''
})
// 用户头像点击事件（打开用户信息Popover）
const openUserInfoPopover = () => {
  popoverVisible.value = !popoverVisible.value

  if (popoverVisible.value) {
    const date = new Date(user.userInfo.birthday)
    // 用户
    userPopoverData.nickName = user.userInfo.nickName
    userPopoverData.email = user.userInfo.email
    userPopoverData.gender = user.userInfo.gender
    userPopoverData.age = calculateAge(user.userInfo.birthday)
    userPopoverData.birthday = user.userInfo.birthday
    userPopoverData.month = date.getMonth() + 1
    userPopoverData.day = date.getDate()
    userPopoverData.zodiacSign = getZodiacSign(user.userInfo.birthday)
    userPopoverData.ipLocation = user.userInfo.ipLocation
    userPopoverData.area = parseArea(
      user.userInfo.country,
      user.userInfo.province,
      user.userInfo.city
    )
    userPopoverData.personalizedSignature = user.userInfo.personalizedSignature
  }
}

// 编辑用户信息表单
const editUserInfoForm = reactive({
  id: '',
  avatarUrl: '',
  nickName: '',
  gender: 0,
  birthday: '',
  country: '',
  province: '',
  city: '',
  area: [], //省市区数组
  personalizedSignature: '',
  joinType: 0,
  ipLocation: ''
})

// 打开编辑框时复制当前用户信息
const openEditDialog = async () => {
  // 隐藏用户信息弹出框 popover
  popoverVisible.value = false

  //赋值
  editUserInfoForm.id = user.userInfo.id
  editUserInfoForm.avatarUrl = user.userInfo.avatarUrl
  editUserInfoForm.nickName = user.userInfo.nickName
  editUserInfoForm.gender = user.userInfo.gender
  editUserInfoForm.birthday = user.userInfo.birthday
  /*省市区数组*/
  editUserInfoForm.area = [user.userInfo.country, user.userInfo.province, user.userInfo.city]
  editUserInfoForm.personalizedSignature = user.userInfo.personalizedSignature
  editUserInfoForm.joinType = user.userInfo.joinType

  // 打开用户信息编辑框 diglog
  editDialogVisible.value = true
}

// 省市区联动 element-china-area-data 差价配置项
const areaOptions = regionData
const areaProps = {
  label: 'label',
  value: 'value',
  children: 'children'
}

const loadingInstance = ref(null)
// 大图显示标记
const showBigImage = ref(false)
const hovering = ref(false)
// 头像上传成功回调
const handleAvatarSuccess = (res) => {
  loadingInstance.value?.close() //关闭loading
  editUserInfoForm.avatarUrl = res.data
  ElMessage.success('头像上传成功')
}

// 图片上传前校验
const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('上传头像图片只能是图片格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过 2MB!')
    return false
  }
  // 校验通过开启loading
  loadingInstance.value = ElLoading.service({
    lock: true,
    text: '上传中',
    background: 'rgba(0, 0, 0, 0.7)'
  })
  return true
}

// 点击头像预览
function previewImage() {
  showBigImage.value = true
}

// 日期格式化函数
const handleDateChange = (date) => {
  editUserInfoForm.birthday = formatBirthday(date)
}

// 格式化为 yyyy-MM-dd 格式
const formatBirthday = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 保存编辑信息
const updateUserInfoLoading = ref(false)
const saveUserInfo = async () => {
  updateUserInfoLoading.value = true
  editUserInfoForm.country = editUserInfoForm.area[0]
  editUserInfoForm.province = editUserInfoForm.area[1]
  editUserInfoForm.city = editUserInfoForm.area[2]

  // 更新用户IP归属地
  const ip = await getIPLocation()
  editUserInfoForm.ipLocation = ip.country + ' ' + ip.region

  const res = await api.updateUserInfo(editUserInfoForm)

  if (res.code !== 200) {
    ElMessage.error(res.message || '更新信息失败')
    return
  }
  //user.setUserInfo(res.data)
  user.setUserInfo(res.data)
  updateUserInfoLoading.value = false
  editDialogVisible.value = false
}
</script>
<!-- 左侧菜单栏 -->
<template>
  <div class="menu-container">
    <!--  用户头像 + popover  -->
    <el-popover
      placement="right"
      :visible="popoverVisible"
      trigger="click"
      :show-arrow="false"
      width="320"
      :popper-style="{
        background: 'linear-gradient(-20deg, #e9defa 0%, #fbfcdb 100%)',
        padding: '0',
        borderRadius: '8px'
      }"
    >
      <template #reference>
        <!-- 头像 -->
        <div class="user-avatar" @click="openUserInfoPopover">
          <div v-if="user.userInfo.avatarUrl === null || user.userInfo.avatarUrl === ''">
            <el-avatar :icon="UserFilled" />
          </div>
          <div v-else>
            <el-avatar :src="user.userInfo.avatarUrl" />
          </div>
        </div>
      </template>

      <!-- Popover 内容：用户信息卡片 -->
      <div class="user-info-popover">
        <!-- 第一行：头像，昵称，邮箱 -->
        <div class="user-info-popover-row-1 user-info-popover-row">
          <div>
            <el-avatar
              v-if="user.userInfo.avatarUrl === null || user.userInfo.avatarUrl === ''"
              :icon="UserFilled"
              :size="65"
            />
            <el-avatar v-else :size="65" :src="user.userInfo.avatarUrl" fit="cover" />
          </div>

          <div class="nickname-email-container">
            <p class="nickname">{{ userPopoverData.nickName }}</p>
            <p class="email">邮箱：{{ userPopoverData.email }}</p>
          </div>
        </div>

        <!-- 第二行：性别，年龄，生日 -->
        <div class="user-info-popover-row-2 user-info-popover-row">
          <div style="margin-left: 0">
            <span v-if="userPopoverData.gender === 0">性别保密</span>
            <span v-else-if="userPopoverData.gender === 1">男</span>
            <span v-else-if="userPopoverData.gender === 2">女</span>
          </div>
          <div v-if="userPopoverData.birthday !== null && userPopoverData.birthday !== ''">
            <span>{{ userPopoverData.age }}岁</span>
          </div>
          <div v-if="userPopoverData.birthday !== null && userPopoverData.birthday !== ''">
            <span>{{ userPopoverData.month }}月{{ userPopoverData.day }}日</span>
          </div>
          <div v-if="userPopoverData.birthday !== null && userPopoverData.birthday !== ''">
            <span>{{ userPopoverData.zodiacSign }}</span>
          </div>
          <div>
            <span v-if="userPopoverData.ipLocation !== null && userPopoverData.ipLocation !== ''">
              IP:{{ userPopoverData.ipLocation }}
            </span>
            <span v-else> IP:未知 </span>
          </div>
        </div>

        <!-- 第三行：所在地 -->
        <div class="user-info-popover-row-3 user-info-popover-row">
          <div style="width: 65px">所在地</div>
          <div
            v-if="userPopoverData.area.province !== null && userPopoverData.area.province !== ''"
          >
            <span>{{ userPopoverData.area.province }}</span>
            <span v-if="userPopoverData.area.city !== '市辖区'">
              {{ userPopoverData.area.city }}
            </span>
            <span>{{ userPopoverData.area.district }}</span>
          </div>
          <div v-else>未知</div>
        </div>

        <!-- 第四行：个性签名 -->
        <div class="user-info-popover-row-4 user-info-popover-row">
          <div class="title">个性签名</div>
          <div class="content">
            {{ userPopoverData.personalizedSignature }}
          </div>
        </div>

        <!-- 第五行：编辑资料按钮 -->
        <div class="user-info-popover-row-5">
          <el-button type="primary" round @click="openEditDialog">编辑资料</el-button>
        </div>
      </div>
    </el-popover>

    <!--  主题菜单部分  -->
    <div class="menu-bar-section">
      <el-menu
        default-active="message"
        class="sidebar-menu"
        :collapse="false"
        @select="handleSelect"
      >
        <!-- 消息 -->

        <el-menu-item index="message">
          <el-icon :size="25">
            <el-badge :hidden="!notifStore.hasUnreadMessage" is-dot>
              <ChatDotRound />
            </el-badge>
          </el-icon>
        </el-menu-item>

        <!-- 联系人 -->
        <el-menu-item index="contact">
          <el-icon :size="25">
            <el-badge :hidden="!notifStore.hasUnreadContact" is-dot>
              <User />
            </el-badge>
          </el-icon>
        </el-menu-item>

        <!-- 群聊 -->
        <el-menu-item index="group">
          <el-icon :size="25">
            <el-badge :hidden="!notifStore.hasUnreadGroup" is-dot>
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                <path
                  fill="currentColor"
                  d="M620.8 611.2C688 572.8 736 499.2 736 416c0-124.8-99.2-224-224-224s-224 99.2-224 224c0 83.2 44.8 156.8 115.2 195.2-89.6 35.2-156.8 115.2-179.2 211.2-3.2 16 6.4 35.2 25.6 38.4h6.4c16 0 28.8-9.6 32-25.6 22.4-105.6 115.2-182.4 224-182.4s201.6 76.8 224 182.4c3.2 16 19.2 28.8 38.4 25.6 16-3.2 28.8-19.2 25.6-38.4-22.4-96-89.6-176-179.2-211.2zM352 416c0-89.6 70.4-160 160-160s160 70.4 160 160-70.4 160-160 160-160-70.4-160-160z m640 214.4c-12.8-64-54.4-115.2-118.4-144 35.2-32 54.4-76.8 54.4-128 0-92.8-70.4-166.4-160-166.4-19.2 0-32 12.8-32 32s12.8 32 32 32c54.4 0 96 44.8 96 102.4 0 51.2-28.8 89.6-73.6 99.2-16 3.2-28.8 22.4-22.4 38.4 0 16 9.6 28.8 25.6 28.8C864 537.6 912 579.2 924.8 640c3.2 16 16 25.6 32 25.6h6.4c19.2 0 32-16 28.8-35.2zM252.8 499.2c6.4-19.2-6.4-35.2-22.4-41.6-41.6-9.6-70.4-48-70.4-99.2 3.2-57.6 41.6-102.4 96-102.4 19.2 0 32-12.8 32-32s-16-32-32-32c-89.6 0-156.8 70.4-156.8 166.4 0 51.2 19.2 96 51.2 128-60.8 28.8-105.6 80-118.4 144-3.2 16 6.4 35.2 25.6 38.4H64c16 0 28.8-9.6 32-25.6 12.8-60.8 60.8-102.4 131.2-115.2 16 0 25.6-12.8 25.6-28.8z"
                ></path>
                <path
                  fill="currentColor"
                  d="M620.8 611.2C688 572.8 736 499.2 736 416c0-124.8-99.2-224-224-224s-224 99.2-224 224c0 83.2 44.8 156.8 115.2 195.2-89.6 35.2-156.8 115.2-179.2 211.2-3.2 16 6.4 35.2 25.6 38.4h6.4c16 0 28.8-9.6 32-25.6 22.4-105.6 115.2-182.4 224-182.4s201.6 76.8 224 182.4c3.2 16 19.2 28.8 38.4 25.6 16-3.2 28.8-19.2 25.6-38.4-22.4-96-89.6-176-179.2-211.2zM352 416c0-89.6 70.4-160 160-160s160 70.4 160 160-70.4 160-160 160-160-70.4-160-160z m640 214.4c-12.8-64-54.4-115.2-118.4-144 35.2-32 54.4-76.8 54.4-128 0-92.8-70.4-166.4-160-166.4-19.2 0-32 12.8-32 32s12.8 32 32 32c54.4 0 96 44.8 96 102.4 0 51.2-28.8 89.6-73.6 99.2-16 3.2-28.8 22.4-22.4 38.4 0 16 9.6 28.8 25.6 28.8C864 537.6 912 579.2 924.8 640c3.2 16 16 25.6 32 25.6h6.4c19.2 0 32-16 28.8-35.2zM252.8 499.2c6.4-19.2-6.4-35.2-22.4-41.6-41.6-9.6-70.4-48-70.4-99.2 3.2-57.6 41.6-102.4 96-102.4 19.2 0 32-12.8 32-32s-16-32-32-32c-89.6 0-156.8 70.4-156.8 166.4 0 51.2 19.2 96 51.2 128-60.8 28.8-105.6 80-118.4 144-3.2 16 6.4 35.2 25.6 38.4H64c16 0 28.8-9.6 32-25.6 12.8-60.8 60.8-102.4 131.2-115.2 16 0 25.6-12.8 25.6-28.8z"
                ></path>
              </svg>
            </el-badge>
          </el-icon>
        </el-menu-item>
      </el-menu>
    </div>

    <!-- 编辑用户信息 Dialog -->
    <el-dialog
      v-model="editDialogVisible"
      :show-close="false"
      width="450"
      top="10vh"
      :modal="false"
      :close-on-click-modal="false"
      :overflow="true"
      class="user-info-dialog"
    >
      <!-- 自定义dialog头部 -->
      <template #header="{ close }">
        <div class="user-info-dialog-header">
          <div class="title-content">编辑资料</div>
          <div class="close-btn" @click="close">
            <el-icon :size="10"><Close /></el-icon>
          </div>
        </div>
      </template>

      <!-- 头像，昵称，性别，生日，省市区，个签，添加方式 -->
      <div class="user-edit-form">
        <el-form :model="editUserInfoForm">
          <!-- 头像 -->
          <el-form-item label="">
            <div
              class="avatar-wrapper"
              @mouseenter="hovering = true"
              @mouseleave="hovering = false"
            >
              <el-avatar v-if="!editUserInfoForm.avatarUrl" :icon="UserFilled" :size="80" />
              <el-avatar v-else :size="80" :src="editUserInfoForm.avatarUrl" fit="cover" />

              <!-- 悬浮出现的按钮 -->
              <div v-if="hovering" class="avatar-actions">
                <el-button
                  size="small"
                  icon="View"
                  circle
                  class="custom-icon-button"
                  @click.stop="previewImage"
                />
                <el-upload
                  class="upload-button"
                  action="http://localhost:8080/user/oss/upload"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                  :before-upload="beforeAvatarUpload"
                >
                  <el-button size="small" icon="UploadFilled" circle class="custom-icon-button" />
                </el-upload>
              </div>
            </div>
            <el-image-viewer
              v-if="showBigImage"
              :url-list="[editUserInfoForm.avatarUrl]"
              @close="showBigImage = false"
            />
          </el-form-item>

          <!-- 昵称 -->
          <el-form-item label="昵称" label-width="80" label-position="left">
            <div class="nickname-wrapper">
              <el-input
                v-model="editUserInfoForm.nickName"
                maxlength="10"
                placeholder="请输入你的昵称"
                show-word-limit
                style="width: 100%"
              />
            </div>
          </el-form-item>

          <!-- 性别 -->
          <el-form-item label="性别" label-width="80" label-position="left">
            <el-select
              v-model="editUserInfoForm.gender"
              placeholder="请选择性别"
              :show-arrow="false"
            >
              <el-option label="男" :value="1" />
              <el-option label="女" :value="2" />
              <el-option label="保密" :value="0" />
            </el-select>
          </el-form-item>

          <!-- 生日 -->
          <el-form-item label="生日" label-width="80" label-position="left">
            <div class="user-birthday-wrapper">
              <vue-datepicker
                v-model="editUserInfoForm.birthday"
                format="yyyy-MM-dd"
                :enable-time-picker="false"
                :auto-apply="true"
                :text-input="false"
                :clearable="false"
                locale="zh-CN"
                @update:model-value="handleDateChange"
              />
            </div>
          </el-form-item>

          <!-- 省市区 -->

          <el-form-item label="所在地" label-width="80" label-position="left">
            <el-cascader
              v-model="editUserInfoForm.area"
              :options="areaOptions"
              :props="areaProps"
              placeholder="请选择省市区"
              style="width: 100%"
            />
          </el-form-item>

          <!-- 个性签名 -->
          <el-form-item label="个性签名" label-width="80" label-position="left">
            <el-input
              v-model="editUserInfoForm.personalizedSignature"
              maxlength="50"
              show-word-limit
              :autosize="{ minRows: 2, maxRows: 4 }"
              type="textarea"
              placeholder="请输入个性签名"
            />
          </el-form-item>

          <!-- 添加我的方式 -->
          <el-form-item label="加我方式" label-width="80" label-position="left">
            <el-select
              v-model="editUserInfoForm.joinType"
              placeholder="请选择添加方式"
              :show-arrow="false"
            >
              <el-option label="允许任何人添加" :value="0" />
              <el-option label="需要验证" :value="1" />
              <el-option label="不允许添加" :value="2" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button round @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" round :loading="updateUserInfoLoading" @click="saveUserInfo"
          >更新</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
/*菜单容器*/
.menu-container {
  width: 60px;
  height: 625px;
  border-right: 1px solid #dcdfe6;
}

.user-avatar {
  height: 50px;
  width: 50px;
  text-align: center;
  line-height: 50px;
  margin: 20px auto 0 auto;
  cursor: pointer;
}

/*用户信息卡片部分*/
.user-info-popover {
  .user-info-popover-row {
    width: 280px;
    margin: 0 auto;
    /*border-bottom: 1px solid rgb(221.7, 222.6, 224.4);*/
  }

  /* 第一行：头像，昵称，邮箱 */
  .user-info-popover-row-1 {
    display: flex;
    margin: 25px auto 0 auto;
    height: 75px;

    .nickname-email-container {
      margin: 0 0 0 15px;
    }
    .nickname {
      font-size: 18px;
      color: #303133;
      margin: 0;
    }
    .email {
      font-size: 12px;
      color: #606266;
      margin: 15px 0 0 0;
    }
  }

  /* 第二行：性别 年龄 生日 ip */
  .user-info-popover-row-2 {
    display: flex;
    font-size: 10px;
    color: #303133;
    padding: 5px 0 5px 0;

    div {
      background: rgba(255, 255, 255, 0.4);
      padding: 0 5px 0 5px;
      border-radius: 12px;
      margin-left: 5px;
      border: 1px solid rgba(0, 0, 0, 0.05);
    }
  }

  /* 第三行：所在地 */
  .user-info-popover-row-3 {
    display: flex;
    padding: 10px 0 10px 0;
    color: #303133;
    font-size: 12px;

    div {
      span {
        margin-left: 5px;
      }
    }
  }

  /* 第四行：个性签名 */
  .user-info-popover-row-4 {
    display: flex;
    /* height: 50px;*/
    padding: 10px 0 10px 0;
    font-size: 12px;
    color: #303133;

    .title {
      line-height: 50px;
      width: 65px;
    }

    .content {
      background: rgba(255, 255, 255, 0.4);
      border: 1px solid rgba(0, 0, 0, 0.05);
      border-radius: 12px;
      width: 180px;
      padding: 5px 10px 5px 10px;
    }
  }

  /* 第五行：编辑资料按钮 */
  .user-info-popover-row-5 {
    display: flex;
    padding: 25px 15px 20px 0;
    justify-content: end;
  }
}

/*编辑用户信息对话框*/
:deep(.user-info-dialog) {
  border-radius: 6px;
  background: linear-gradient(-20deg, rgb(233, 222, 250) 0%, rgb(251, 252, 219) 100%);
  padding: 0;

  .el-dialog__footer {
    padding: 25px 15px 20px 0;
  }
}

.user-info-dialog-header {
  height: 25px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;

  .title-content {
    color: #303133;
    font-size: 12px;
    line-height: 25px;
    margin-left: 10px;
  }

  .close-btn {
    width: 25px;
    text-align: center;
    cursor: pointer;
    border-top-right-radius: 6px;
    transition: background-color 0.5s ease;
  }
  .close-btn:hover {
    background-color: rgb(232.8, 233.4, 234.6);
  }
}

/*用户信息表单*/
.user-edit-form {
  .el-form .el-form-item {
    padding: 0;
    margin: 12px auto 0 auto;
    width: 350px;
  }

  /*头像样式*/
  .avatar-wrapper {
    position: relative;
    display: inline-block;
    margin: 0 auto;

    .avatar-actions {
      position: absolute;
      top: 0;
      left: 0;
      width: 80px;
      height: 80px;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      border-radius: 50%;

      .custom-icon-button {
        --el-button-text-color: #909399; /* 这是按钮中文字（包括图标）的颜色 */
        --el-button-hover-text-color: #000000; /* 鼠标悬停时的图标颜色 */
        background-color: rgb(243.9, 244.2, 244.8); /* 如果你想要无背景 */
      }
      .upload-button {
        display: inline-block;
      }
    }
  }

  .nickname-wrapper {
    width: 100%;
  }

  .user-birthday-wrapper {
    width: 100%;

    :deep(.dp__input) {
      color: #606266; /* 输入框文字颜色 */
      font-size: 14px; /* 输入框文字大小 */
      height: 32px;
    }

    /* 弹出的日期选择框整体大小 */
    :deep(.dp__menu) {
      font-size: 14px; /* 弹出框内文字大小 */
      width: 300px; /* 弹出框宽度 */
    }

    :deep(.dp__calendar_row) {
      margin: 0;
    }

    /* 日期选择框内字体颜色和大小 */
    :deep(.dp__calendar),
    :deep(.dp__month_year_row),
    :deep(.dp__calendar_header),
    :deep(.dp__cell_inner) {
      font-size: 12px;
      padding: 0;
      margin: 0;
    }
  }
}

.menu-bar-section {
}

.el-menu {
  background: none;
  border-right: none;
}
.el-menu-item {
  margin: 20px 0 0 0;
  height: 60px;
  width: 60px;
}
.sidebar-menu >>> .el-menu-item.is-active {
  border-radius: 25px;
  background: #ebf0f5;
  transition: background-color 0.5s ease;
}
</style>
