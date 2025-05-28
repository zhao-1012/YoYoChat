<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import messageApi from '../../../apis/userMessage'
import { truncateText } from '../../../utils/textUtils'
import { dateIsToday } from '../../../utils/dateTimeUtils'
import { chatContactsStore } from '../../../store/chatContacts'
const chatContactsList = chatContactsStore()

defineProps({
  messages: Array
})
const emit = defineEmits(['selectItem'])
const network = ref(false)
const scrollRef = ref(null)

onMounted(async () => {
  await chatContactsList.resetAndLoad()
  console.log('联系人聊天列表：', chatContactsList.contactList)
})

/**
 * 滚动条触底事件
 */
const handleScroll = () => {
  const wrap = scrollRef.value?.wrapRef
  if (!wrap) return

  const scrollTop = wrap.scrollTop
  const scrollHeight = wrap.scrollHeight
  const clientHeight = wrap.clientHeight

  if (scrollTop + clientHeight >= scrollHeight - 20) {
    chatContactsList.loadNextPage()
  }
}
</script>

<template>
  <div class="messages-container">
    <div class="network-error-label" v-if="network">网络异常，连接已断开</div>
    <!-- 滚动条部分 -->
    <div class="scroll-bar-container">
      <el-scrollbar
        @scroll="handleScroll"
        ref="scrollRef"
        :style="{ height: network ? 535 + 'px' : 585 + 'px' }"
      >
        <div>
          <div
            v-for="item in chatContactsList.contactList"
            :key="item.userId"
            class="chat-contact-item"
            @click="$emit('selectItem', { type: 0, info: item })"
          >
            <div class="avatar">
              <img :src="item.avatarUrl" alt="error" />
            </div>
            <div class="info">
              <div class="top-row">
                <div class="name">
                  <span v-if="item.remarkName === item.nickName">{{
                    truncateText(item.remarkName, 5)
                  }}</span>
                  <span v-else>
                    {{ truncateText(item.remarkName + '(' + item.nickName + ')', 5) }}
                  </span>
                </div>
                <div class="time">
                  <span>{{ dateIsToday(item.lastTime) }}</span>
                </div>
              </div>
              <div class="bottom-row">
                <span>{{ truncateText(item.lastMessage, 10) }}</span>
              </div>
            </div>
          </div>
          <div v-if="chatContactsList.loading" v-loading="true" class="loading"></div>
          <div v-if="chatContactsList.finished" class="end">没有更多了</div>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<style scoped>
.chat-contact-item {
  height: 50px;
  display: flex;
  padding: 10px;
}
.chat-contact-item:hover {
  background: rgba(255, 255, 255, 0.4);
}
.chat-contact-item .avatar img {
  height: 50px;
  width: 50px;
  border-radius: 50%;
}
.chat-contact-item .info .top-row {
  width: 170px;
  height: 25px;
  line-height: 25px;
  display: flex;
  margin-left: 10px;
  justify-content: space-between;
}
.top-row .name {
  font-size: 14px;
  color: #303133;
}
.top-row .time {
  font-size: 10px;
  color: #909399;
}
.chat-contact-item .info .bottom-row {
  height: 25px;
  line-height: 25px;
  font-size: 12px;
  color: #909399;
  margin-left: 10px;
}
.loading {
  margin-top: 20px;
}

.end {
  font-size: 12px;
  text-align: center;
  color: #909399;
  padding-bottom: 10px;
}
</style>
