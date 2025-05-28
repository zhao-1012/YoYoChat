<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { userInfoStore } from '../../../store/userInfo'
import { contactChatRecords } from '../../../store/contactChatRecords'
import { chatContactsStore } from '../../../store/chatContacts'

import { Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { sendMessage } from '../../../utils/socket'
import { getCurrentDateTime } from '../../../utils/dateTimeUtils'


const props = defineProps(['item', 'viewType'])

const userInfo = userInfoStore()
const contactChatRecord = contactChatRecords()
const chatContactsList = chatContactsStore()

watch(
  () => [props.item, props.viewType],
  ([newItem, newViewType]) => {
    if (newItem && newViewType === 'message') {
      getContactChatRecords()
      scrollToBottom()
    } else if (newViewType === 'contact') {
      console.log('加载联系人详情')
    } else if (newViewType === 'group') {
      console.log('群组id：' + newItem)
      console.log('加载群聊详情')
    }
  },
  { immediate: true }
)
const scrollRef = ref(null)
const page = ref(1)

// 聊天消息
const messages = computed(() => {
  const contactUserId = props.item?.info?.userId
  return contactChatRecord.chatMap.get(contactUserId) || []
})

/**
 * 获取聊天记录
 * @returns {Promise<void>}
 */
const getContactChatRecords = async () => {
  const contactUserId = props.item?.info?.userId
  if (!contactUserId || contactChatRecord.finishedMap.get(contactUserId)) return
  await contactChatRecord.loadMessages(contactUserId, page.value)
  console.log('用户', props.item.info.userId , '的聊天记录', contactChatRecord.chatMap.get(contactUserId))
  nextTick(() => scrollToBottom())
}

/**
 * 聊天记录滚动到底部
 */
function scrollToBottom() {
  nextTick(() => {
    const wrap = scrollRef.value?.wrapRef
    if (wrap) wrap.scrollTop = wrap.scrollHeight
  })
}

/**
 * 监听消息更新，自动滚动
 */
watch(messages, () => {
  scrollToBottom()
})

/**
 * 监听滚动触顶加载更多
 */
function handleScroll({ scrollTop }) {
  if (scrollTop === 0) {
    page.value++
    getContactChatRecords()
  }
}

onMounted(() => {
  console.log('右侧组件加载完毕')
})

// 消息内容
const inputMsg = ref('')
/**
 * 发送消息
 */
const sendMsg = () => {
  if (!inputMsg.value.trim()) {
    ElMessage.error('消息为空')
    return
  }

  const message = {
    type: 'private',
    fromId: userInfo.userInfo.id,
    toId: props.item.info.userId,
    content: inputMsg.value,
    msgType: 0
  }
  // 发送给netty
  sendMessage(JSON.stringify(message))
  // 滚动条滚动到底部
  scrollToBottom()

  inputMsg.value = ''
}
</script>

<template>
  <div class="detail-panel">
    <!-- 聊天消息 -->
    <template v-if="viewType === 'message' && item">
      <div class="chat-container">
        <!-- 标题部分 -->
        <div class="chat-title">
          <img :src="item.info.avatarUrl" alt="error" />
          <span v-if="item.info.nickName === item.info.remarkName">{{ item.info.nickName }}</span>
          <span v-else>{{ item.info.remarkName }} ( {{ item.info.nickName }} )</span>
        </div>
        <!-- 聊天记录部分 -->
        <div class="chat-box">
          <el-scrollbar height="374" ref="scrollRef" @scroll="handleScroll">
            <div v-for="msg in messages" :key="msg.id" class="chat-message-item" :class="[msg.fromUserId === userInfo.userInfo.id ? 'message-form-me' : 'message-form-other']">
              <div class="chat-user-message-avatar">
                <img :src="msg.fromUserId === userInfo.userInfo.id ? userInfo.userInfo.avatarUrl : item.info.avatarUrl" alt="error" />
              </div>
              <div class="chat-user-message-content">
                <span>{{msg.content}}</span>
              </div>
            </div>
          </el-scrollbar>
        </div>
        <!-- 消息输入部分 -->
        <div class="send-message">
          <div class="other-functions">
            <!-- TODO 功能区 --><el-icon><Message /></el-icon>
          </div>
          <div class="message-input-box">
            <el-input v-model="inputMsg" type="textarea" resize="none" @keydown.enter="sendMsg" />
          </div>
          <div class="send-message-btn">
            <el-button type="primary" size="small" @click="sendMsg">发送</el-button>
          </div>
        </div>
      </div>
    </template>

    <!-- 联系人信息 -->
    <template v-else-if="viewType === 'contact' && item">
      <h3>联系人详情</h3>
      <el-avatar :size="80" :src="item.avatarUrl" />
      <p>昵称：{{ item.nickName }}</p>
      <p>备注：{{ item.remark }}</p>
    </template>

    <!-- 群聊信息 -->
    <template v-else-if="viewType === 'group' && item">
      <h3>群聊详情</h3>
      <el-avatar :size="80" :src="item.groupAvatar" />
      <p>群名称：{{ item.groupName }}</p>
      <p>成员数：23</p>
    </template>

    <template v-else>
      <!-- 默认显示logo -->
      <div class="logo-img">
        <img width="200px" src="../../../assets/Logo-touming.png" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.detail-panel {
  width: 638px;
  border-left: 1px solid #dcdfe6;
}
.logo-img {
  height: 625px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.chat-title {
  height: 49px;
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #303133;
  padding: 0 0 0 15px;
  border-bottom: 1px solid #dcdfe6;
}
.chat-title img {
  height: 40px;
  margin-right: 10px;
  border-radius: 50%;
}
.chat-box {
  height: 374px;
  border-bottom: 1px solid #dcdfe6;
}
.chat-message-item {
  display: flex;
  padding: 15px;
}
.chat-message-item .chat-user-message-avatar > img {
  height: 35px;
  width: 35px;
  border-radius: 50%;
}
.chat-message-item .chat-user-message-content {
  max-width: 430px;
  font-size: 14px;
  color: #303133;
  padding: 7px 10px 7px 10px;
  margin: 0 5px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(0, 0, 0, 0.05);
}
.message-form-me {
  align-self: flex-end;
  flex-direction: row-reverse;
}
.message-form-other {
  align-self: flex-start;
  flex-direction: row;
}
.send-message {
  height: 200px;
  padding: 0 20px;
}
.send-message .other-functions {
  height: 40px;
}
.send-message .message-input-box {
  height: 100px;
}
:deep(.el-textarea__inner) {
  height: 100px;
  color: #303133;
  resize: none;
  padding: 0;
  border-radius: 0;
  box-shadow: none;
  background: transparent;

  /* 隐藏滚动条 - 兼容 Webkit 浏览器 */
  &::-webkit-scrollbar {
    width: 0 !important;
    height: 0 !important;
  }

  /* 隐藏滚动条 - Firefox */
  scrollbar-width: none;

  /* 隐藏滚动条 - IE, Edge */
  -ms-overflow-style: none;
}
:deep(.el-textarea__inner:focus) {
  box-shadow: none;
}
:deep(.el-textarea__inner:hover) {
  box-shadow: none;
}
.send-message .send-message-btn {
  height: 60px;
  display: flex;
  justify-content: end;
  align-items: center;
}
</style>
