<script setup>
import { onMounted, ref } from "vue";
import Sidebar from './leftSection/Sidebar.vue'
import MainContent from './middleSection/MainContent.vue'
import DetailPanel from './rightSection/DetailPanel.vue'
import Navbar from '../components/Navbar.vue'
import { userAuthStore } from "../../store/auth"
import { connectWebSocket } from '../../utils/socket'

const container = ref(null)

onMounted(() => {
  console.log('首页面组件加载完毕，连接websocket')
  // 连接到websocket
  const token = userAuthStore().accessToken
  connectWebSocket(token)
  const rect = container.value?.getBoundingClientRect()
  if (rect) {
    const width = Math.ceil(rect.width)
    const height = Math.ceil(rect.height)
    window.ipcRenderer?.send('resize-window-to-component', { width, height })
   /* console.log('发送组件尺寸:', width, height)*/
  }

})

const viewType = ref('message') // message | contact | group
const selectedItem = ref(null)

const handleChangeView = (type) => {
  viewType.value = type
  selectedItem.value = null
}

const handleSelectItem = (item) => {
  selectedItem.value = item
}


</script>

<template>
  <div class="home-container" ref="container">
    <Navbar />

    <div class="main-container">
      <!-- 左侧菜单栏 -->
      <Sidebar @changeView="handleChangeView" />

      <!-- 中间部分 -->
      <MainContent
        :viewType="viewType"
        @selectItem="handleSelectItem"
      />

      <!-- 右侧部分 -->
      <DetailPanel :item="selectedItem" :viewType="viewType" />
    </div>

  </div>
</template>

<style scoped>
.home-container {
  width: 950px;
  height: 650px;
  border-radius: 8px;
  background: linear-gradient(-20deg, #e9defa 0%, #fbfcdb 100%);
}
.main-container {
  display: flex;
}

/* 淡入滑动过渡动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
