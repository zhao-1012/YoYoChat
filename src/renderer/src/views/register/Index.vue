<script setup>
import { onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useRouter } from 'vue-router'
import Navbar from '../components/Navbar.vue'
import api from '../../apis/userAuth'
import { ElMessage } from 'element-plus'

const router = useRouter()

const registerContainer = ref(null)
onMounted(() => {
  resizeWindow()
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('resize', resizeWindow)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('resize', resizeWindow)
})

function resizeWindow() {
  const rect = registerContainer.value?.getBoundingClientRect()
  if (rect) {
    const width = Math.ceil(rect.width)
    const height = Math.ceil(rect.height)
    window.ipcRenderer?.send('resize-window-to-component', { width, height })
  }
}

const loading = ref(false)
const registerBtn = ref(false)
const registerFormRef = ref()
// 表单数据(邮箱，密码，确认密码，验证码)
const form = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  code: ''
})

// 校验规则
const rules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码不能少于6位', trigger: ['blur', 'change'] }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validatePasswordMatch, trigger: ['blur', 'change'] }
  ],
  code: [{ required: true, message: '请输入验证码', trigger: ['blur', 'change'] }]
}
// 自定义密码匹配验证
function validatePasswordMatch(rule, value, callback) {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}
watch(
  () => [form.email, form.password, form.confirmPassword, form.code],
  async () => {
    try {
      await registerFormRef.value.validate()
      registerBtn.value = true
    } catch {
      registerBtn.value = false
    }
  }
)

/**
 * 用户注册
 */
const submitForm = () => {
  if (!registerFormRef.value) return

  registerFormRef.value.validate(async (valid) => {
    if (!valid) return

    // 注册按钮变成加载中
    loading.value = true
    try {
      const res = await api.register(form.email, form.password, form.code)
      if (res.code !== 200) {
        ElMessage.error(res.message || "注册失败")
        return
      }

      ElMessage.success('注册成功，正在跳转...')
      setTimeout(() => {
        router.push("/login")
      }, 500)
    } catch (error) {
      console.log(error)
      ElMessage.error('网络异常或服务器异常')
    } finally {
      loading.value = false
    }

  })
}

// 监听回车键登录
const onKeyDown = (e) => {
  if (e.key === 'Enter' && registerBtn.value) {
    submitForm()
  }
}

// 获取验证码按钮状态
const getCodeBtnState = ref(true) // 控制按钮禁用状态
// 验证邮箱并更新按钮状态
const validateEmail = async () => {
  try {
    await registerFormRef.value.validateField('email')
    getCodeBtnState.value = false // 邮箱验证通过，启用按钮
  } catch (error) {
    console.log(error)
    getCodeBtnState.value = true // 验证失败，禁用按钮
  }
}

/**
 * 获取注册验证码
 * @type {Ref<UnwrapRef<number>, UnwrapRef<number> | number>}
 */
const countdown = ref(0)
function getCode() {
  getCodeBtnState.value = true
  // 向用户发送注册验证码
  api.getCode(1, form.email).then((res) => {
    if (res.code !== 200) {
      ElMessage.error(res.message || '验证码获取失败')
      return
    }
  })

  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
      getCodeBtnState.value = false
    }
  }, 1000)
}

/**
 * 返回登陆页面
 */
function goLogin() {
  router.push('/login')
}
</script>

<template>
  <div class="register-box" ref="registerContainer">
    <!--  导航栏  -->
    <Navbar />

    <!--  标题  -->
    <div class="title">欢迎注册YoYoChat</div>

    <!--  注册表单  -->
    <div class="register-form">
      <el-form ref="registerFormRef" :model="form" :rules="rules">
        <el-form-item label="" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" @blur="validateEmail" clearable />
        </el-form-item>

        <el-form-item label="" prop="password">
          <el-input v-model="form.password" placeholder="请输入密码" show-password />
        </el-form-item>

        <el-form-item label="" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" placeholder="请确认密码" show-password />
        </el-form-item>

        <div class="code-container">
          <div class="code-input">
            <el-form-item label="" prop="code">
              <el-input v-model="form.code" placeholder="请输入验证码" />
            </el-form-item>
          </div>
          <div class="code-btn">
            <el-button
              type="primary"
              link
              size="small"
              :disabled="getCodeBtnState"
              @click="getCode"
            >
              {{ countdown > 0 ? countdown + '秒后重试' : '获取验证码' }}
            </el-button>
          </div>
        </div>

        <el-form-item>
          <el-button class="login-btn" type="primary" :disabled="!registerBtn" :loading="loading" @click="submitForm"
            >注册</el-button
          >
        </el-form-item>
      </el-form>
    </div>

    <!--  返回登陆  -->
    <div class="go-login-btn">
      <span @click="goLogin">返回登陆</span>
    </div>
  </div>
</template>

<style scoped>
.register-box {
  width: 500px;
  height: 420px;
  border-radius: 8px;
  background: linear-gradient(-20deg, #e9defa 0%, #fbfcdb 100%);
}
.title {
  text-align: center;
  font-size: 22px;
  margin: 20px 0 20px 0;
  font-family: emoji;
}

.el-form-item {
  width: 260px;
  margin: 20px auto 0 auto;
}
.el-input {
  height: 40px;
}
.el-input__inner {
  text-align: center;
}
.el-input__inner:focus {
  box-shadow: 0 0 5px rgba(55, 125, 230, 0.5);
  border-color: #377de6;
}
.code-container {
  display: flex;
  line-height: 40px;
  margin-top: 20px;
}
.code-input {
  margin-left: 120px;
}

.code-input .el-form-item {
  margin: 0;
  width: 130px;
}
.code-btn {
  width: 110px;
  opacity: 0.8;
  margin-left: 20px;
}

.login-btn {
  width: 180px;
  height: 35px;
  border-radius: 20px;
  margin: 0 auto;
}

.go-login-btn {
  width: 55px;
  font-size: 12px;
  color: #377de6;
  opacity: 0.4;
  transition: opacity 0.5s ease;
  margin-left: 30px;
}

.go-login-btn:hover {
  opacity: 1;
  cursor: pointer;
}
</style>
