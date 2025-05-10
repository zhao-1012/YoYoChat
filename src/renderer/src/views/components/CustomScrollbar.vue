<template>
  <div
    class="scroll-container"
    :style="{ maxHeight, height }"
    ref="scrollRef"
    @scroll="handleScroll"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
  >
    <!-- 顶部加载提示 -->
    <div v-if="loadingTop" class="loading-indicator top">
      <div class="spinner"></div>
    </div>

    <!-- 内容插槽 -->
    <slot />

    <!-- 底部加载提示 -->
    <div v-if="loadingBottom" class="loading-indicator bottom">
      <div class="spinner"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  maxHeight: { type: String, default: '' },
  height: { type: String, default: '' },
  loadingTop: { type: Boolean, default: false },
  loadingBottom: { type: Boolean, default: false }
})

const emit = defineEmits(['reachBottom', 'reachTop'])

const scrollRef = ref(null)
const hovering = ref(false)

function handleScroll() {
  const el = scrollRef.value
  if (!el) return

  const threshold = 10

  // 向下触底事件
  if (el.scrollTop + el.clientHeight + threshold >= el.scrollHeight) {
    emit('reachBottom')
  }
  // 向上触顶事件
  if (el.scrollTop <= threshold) {
    emit('reachTop')
  }
}
</script>

<style scoped>
.scroll-container {
  box-sizing: border-box;
  overflow-y: overlay; /* 滚动条浮动 */
  overflow-x: hidden;
  padding-right: 0px; /* 避免预留空间 */
  width: 100%;
  position: relative;
  scrollbar-gutter: stable;
}

/* Webkit 滚动条样式 */
.scroll-container::-webkit-scrollbar {
  width: 6px;
  background-color: transparent;
}
.scroll-container::-webkit-scrollbar-thumb {
  background-color: transparent;
  border-radius: 4px;
  transition: background-color 0.2s;
}
.scroll-container:hover::-webkit-scrollbar-thumb {
  background-color: rgba(144, 147, 153, 0.3); /* Element Plus 风格 */
}
.scroll-container::-webkit-scrollbar-track {
  background-color: transparent;
}

/* 加载指示样式 */
.loading-indicator {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px 0;
}
.loading-indicator.top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.loading-indicator.bottom {
  /* 默认在内容末尾 */
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(0, 0, 0, 0.2);
  border-top-color: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
