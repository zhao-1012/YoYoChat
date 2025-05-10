<script setup>
import { computed, onMounted } from 'vue'
import { userAuthStore } from "../../../store/auth";
import { Loading } from '@element-plus/icons-vue'

const props = defineProps(['item', 'viewType'])

// 获取 pinia 中的 userInfo 信息
const user = userAuthStore()
onMounted(() => {
  console.log('右侧组件加载完毕')
})

// 模拟当前用户头像
const allChats = {
  chat_alice: [
    { from: 'other', text: 'Hi~ 在吗？' },
    { from: 'me', text: '在的，有事说～' },
    { from: 'other', text: '明天一起出门？' },
  ],
  chat_bob: [
    { from: 'me', text: '事情搞定了吗？' },
    { from: 'other', text: '差不多了，还有点小问题' },
    { from: 'me', text: '需要我帮忙吗？' },
  ],
  group_vue: [
    { from: 'other', text: '今晚有没有人上线？' },
    { from: 'me', text: '我在～可以上线' },
    { from: 'other', text: '大家上线合个影~' },
  ],
  group_game: [
    { from: 'me', text: '今晚吃鸡吗？' },
    { from: 'other', text: '来啊，准备好了！' },
    { from: 'me', text: '拉上老王一起' },
  ],
}
const chatMessages = computed(() => {
  if (!props.item || props.viewType !== 'message') return []
  return allChats[props.item.id] || []
})
</script>

<template>
  <div class="detail-panel">
    <!-- 聊天消息 -->
    <template v-if="viewType === 'message' && item">
      <h3 class="chat-title">与 {{ item.name }} 的聊天</h3>
      <div class="chat-box">
        <div
          v-for="(msg, index) in chatMessages"
          :key="index"
          :class="['chat-message', msg.from === 'me' ? 'from-me' : 'from-other']"
        >
          <el-avatar
            v-if="msg.from === 'other'"
            :src="item.avatar"
            class="avatar"
          />
          <div class="bubble">{{ msg.text }}</div>
          <el-avatar
            v-if="msg.from === 'me'"
            :src="user.userInfo.userAvatarUrl"
            class="avatar"
          />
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
      <p>请选择一个聊天或联系人</p>
<!--      <div v-loading="true"></div>-->
    </template>
  </div>
</template>

<style scoped>
.detail-panel {
  width: 300px;
  padding: 20px;
  border-left: 1px solid #dcdfe6;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
.chat-title {
  margin-bottom: 10px;
}
.chat-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.chat-message {
  display: flex;
  align-items: flex-start;
  max-width: 100%;
}
.chat-message.from-other {
  flex-direction: row;
}
.chat-message.from-me {
  flex-direction: row-reverse;
}
.bubble {
  background: #f2f3f5;
  padding: 8px 12px;
  border-radius: 16px;
  max-width: 70%;
  line-height: 1.5;
}
.chat-message.from-me .bubble {
  background: #a485ff;
  color: white;
}
.avatar {
  width: 32px;
  height: 32px;
  margin: 0 8px;
}
</style>
