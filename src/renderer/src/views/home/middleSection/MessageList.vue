<script setup>
import { onMounted, ref } from 'vue'
import CustomScrollbar from '../../components/CustomScrollbar.vue'
import { ElMessage } from 'element-plus'

defineProps({
  messages: Array
})
const emit = defineEmits(['selectItem'])
const network = ref(false)
onMounted(() => {
  console.log('消息组件加载完毕，获取聊天记录')
})
const a = ref({
  id: 1,
  type: 'message'
})
const labelClick = (i) => {
  console.log(i)
  ElMessage.success(i)
}
const avatar = ref('https://chat-demo-bucked.oss-cn-beijing.aliyuncs.com/2025/05/03/556e10e3e68948208b54b39854be18b6.png')
</script>

<template>
  <div class="messages-container">
    <div class="network-error-label" v-if="network" >
      网络异常，连接已断开
    </div>
    <div class="scroll-bar-container">
      <el-scrollbar :style="{ height: network ? 535 + 'px' : 585 + 'px'}">
        <div v-for="i in 5" class="message-item" @click="labelClick(i)">
          <div class="user-or-group-avatar">
            <img :src="avatar" alt="error">
          </div>
          <div class="name-message">
            <div class="name">
              <!-- 有备注情况 -->
              <span>张三</span>
            </div>
            <div class="message">
              消息
            </div>
          </div>
        </div>

      </el-scrollbar>

    </div>

  </div>

<!--  <el-list>
    <el-list-item
      v-for="item in messages"
      :key="item.id"
      @click="$emit('selectItem', i)"
    >
      <el-avatar :src="item.avatar" />
      <div class="info">
        <div class="name" v-html="highlight(item.name, keyword)"></div>
        <div class="last">{{ item.lastMessage }}</div>
      </div>
    </el-list-item>
  </el-list>-->
</template>

<style scoped>
.messages-container {
  height: 585px;
}
.network-error-label {
  height: 50px;
  font-size: 14px;
  line-height: 50px;
  text-align: center;
  color: #f74c30;
  background: #ffeeef;
}
.message-item {
  height: 60px;
  display: flex;
  background: rgba(255, 255, 255, 0.4);
}
.message-item:hover {
  background: rgba(255, 255, 255, 0.1);
}
.message-item .user-or-group-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  margin: 5px 20px 5px 10px;
}
.message-item .name-message .name {
  height: 35px;
  color: #303133;
  font-size: 14px;
  line-height: 35px;
}
.message-item .name-message .message {
  height: 20px;
  color: #909399;
  font-size: 12px;
  line-height: 20px;
}
</style>
