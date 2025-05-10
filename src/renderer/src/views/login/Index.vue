<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue"
import { ElMessage } from 'element-plus'
import api from '../../apis/userAuth'
import { userAuthStore } from "../../store/auth"
import { userInfoStore } from "../../store/userInfo"
import { useRouter } from 'vue-router'
import Navbar from "../components/Navbar.vue"
import { UserFilled } from '@element-plus/icons-vue'

const container = ref(null)
onMounted(() => {
  resizeWindow()
  window.addEventListener('keydown', onKeyDown)
})


function resizeWindow() {
  const rect = container.value?.getBoundingClientRect()
  if (rect) {
    const width = Math.ceil(rect.width)
    const height = Math.ceil(rect.height)
    window.ipcRenderer?.send('resize-window-to-component', { width, height })
  }
}

const formRef = ref()
const loading = ref(false) // 登录按钮加载状态标记位
const router = useRouter() //获取 router 实例
const isFormValid = ref(false) // 表单验证
// 表单数据
const form = reactive({
  email: '',
  password: '',
  isEmailPlaceholder: false,
  isPwdPlaceholder: false
})
// 登录禁用状态
const isDisabled = computed(() => {
  return !isFormValid.value || loading.value
})

// 校验规则
const rules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码不能少于6位', trigger: 'blur' }
  ]
}

// 监听用户输入框变化时进行动态校验
watch(
  () => [form.email, form.password],
  () => {
    if (!formRef.value) return
    formRef.value.validate((valid) => {
      isFormValid.value = valid
    })
  }
)

// 监听回车键登录
const onKeyDown = (e) => {
  if (e.key === 'Enter' && !isDisabled.value) {
    submitForm()
  }
}

/**
 * 获取用户头像
 * @type {string}
 */
const userAvatar = ref(null)
const getUserAvatarUrl = async () => {
  form.isEmailPlaceholder = false
  const res = await api.getUserAvatarUrl(form.email)

  if (res.code === 200) {
    userAvatar.value = res.data
  }

}

/**
 * 登陆操作
 */
const submitForm = () => {
  if (!formRef.value) return

  formRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      loading.value = true
      const res = await api.login(form.email, form.password)
      console.log(res)

      if (res.code !== 200) {
        ElMessage.error(res.message || '登录失败')
        return
      }

      const { accessToken, refreshToken, userInfo } = res.data

      const store = userAuthStore()
      const userData = userInfoStore()
      store.setToken(accessToken, refreshToken)
      userData.setUserInfo(userInfo)
      // TODO 存储群组和联系人
      ElMessage.success(res.message || '登录成功')
      setTimeout(() => {
        router.push('/home')
      }, 0)

    } catch (error) {
      console.log(error)
      ElMessage.error('网络异常或服务器异常')
    } finally {
      loading.value = false
    }
  })
}

/**
 * 账号注册
 */
const goRegister = () => {
  router.push('/register')
}

/**
 * 密码找回
 */
const goResetPwd = () => {
  router.push('/reset-password')
}

</script>

<template>
  <div class="login-box" ref="container">
    <!--  导航栏组件  -->
    <Navbar />

    <!--  用户头像  -->
    <div class="user-avatar">
      <el-avatar
        v-if="userAvatar === null || userAvatar === ''"
        :size="75"
        :icon="UserFilled"
        fit="cover"
      />
      <el-avatar v-else :size="75" :src="userAvatar" fit="cover" />
    </div>

    <!--  表单  -->
    <div class="login-form">
      <el-form ref="formRef" :model="form" :rules="rules">
        <el-form-item label="" prop="email">
          <el-input v-model="form.email"
                    :placeholder="form.isEmailPlaceholder ? '' : '请输入邮箱'"
                    @focus="form.isEmailPlaceholder = true"
                    @blur="getUserAvatarUrl"
                    class="custom-styles"
                    clearable />
        </el-form-item>

        <el-form-item label="" prop="password">
          <el-input v-model="form.password"
                    :placeholder="form.isPwdPlaceholder ? '' : '请输入密码'"
                    @focus="form.isPwdPlaceholder = true"
                    @blur="form.isPwdPlaceholder = false"
                    class="custom-styles"
                    show-password />
        </el-form-item>

        <el-form-item>
          <el-button class="login-btn"
                     type="primary"
                     :loading="loading"
                     :disabled="isDisabled"
                     @click="submitForm">登录</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!--  注册或找回密码  -->
    <div class="bottom">
      <span class="register" @click="goRegister">账号注册</span>
      <span class="forget" @click="goResetPwd">找回密码</span>
    </div>

  </div>
</template>

<style scoped>
.login-box {
  width: 320px;
  height: 450px;
  background: linear-gradient(-20deg, #e9defa 0%, #fbfcdb 100%);
  border-radius: 8px;
  overflow: hidden;
  text-align: center;
}
.user-avatar {
  width: 320px;
  margin: 50px auto 0 auto;
}
.login-form {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.custom-styles {
  width: 250px; /* 固定宽度，避免父容器变化引起影响 */
  box-sizing: border-box;
  min-height: 40px;
  --el-input-padding-right: 40px; /* 给右侧 icon 留出空间 */
}

/* 修复密码图标区域造成的宽度抖动 */
.custom-styles :deep(.el-input__suffix) {
  width: 32px;
  flex: 0 0 32px;
  justify-content: center;
}

/* 也可以防止聚焦或字体变动引发跳动 */
.custom-styles :deep(input) {
  font-size: 14px;
  padding-right: 40px; /* 再保险留一下 padding */
  transition: none !important;
}

.login-btn {
  width: 210px;
  height: 38px;
  border-radius: 20px;
  margin: 20px auto 0 auto;
}
.bottom {
  font-size: 14px;
  color: #377de6;
  display: flex;
  justify-content: space-around;
  margin-top: 16px;
}
.bottom span {
  opacity: 0.4;
  transition: opacity 0.5s ease;
}
.bottom span:hover {
  opacity: 1;
  cursor: pointer;
}
</style>
