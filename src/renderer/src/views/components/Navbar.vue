<script setup>
// 最小化窗口
const minimizeWindow = () => {
  window.ipcRenderer.send('minimize-window')
}

// 关闭窗口
const closeWindow = () => {
  window.ipcRenderer.send('close-window')
}
</script>

<template>
  <div class="navbar">
    <!--  logo   -->
    <div class="navbar-logo">
      <div class="logo">
        <img width="20px" style="margin-top: 2px" height="20px" src="../../style/img/YoYoChat-transparent-logo.png" alt="Logo" />
      </div>
      <div class="app-name">YoYoChat</div>
    </div>
    <div class="navbar-btn">
      <div class="minimize-btn"
           @click="minimizeWindow"
      >
        <el-icon :size="12"><Minus /></el-icon>
      </div>
      <div class="close-btn"
           @click="closeWindow"
      >
        <el-icon :size="12"><Close /></el-icon>
      </div>
    </div>
  </div>
</template>

<style scoped>
.navbar {
  height: 25px;
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  line-height: 25px;
  border-radius: 8px 8px 0 0;
  -webkit-app-region: drag;
}
.app-name {
  font-family: fangsong;
  -webkit-user-select: none;
  user-select: none;
}
.navbar-logo, .navbar-btn {
  -webkit-app-region: no-drag;
  display: flex;
}
.navbar-btn div {
  width: 25px;
  text-align: center;
  line-height: 25px;
  cursor: pointer;
  transition: background-color 0.1s ease;
}
.navbar-btn div:hover {
  background-color: rgba(0, 0, 0, 0.2);
}
</style>
