<script setup>
import { onMounted, ref } from 'vue'
import { ArrowRight } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import groupApi from '../../../apis/groupInfo'
import { truncateText } from '../../../utils/userUtils'

defineProps({
  groups: Array
})
const emit = defineEmits(['selectItem'])

const foldingPanelData = ref([
  { id: 1, title: '我创建的群组', isShow: false, groups: [] },
  { id: 2, title: '我管理的群组', isShow: false, groups: [] },
  { id: 3, title: '我加入的群组', isShow: false, groups: [] }
])

// 打开折叠区显示群组列表
const openFoldingPanel = (data) => {
  data.isShow = !data.isShow
  console.log(data)
}
onMounted(() => {
  getMyGroupData()
  console.log('群组组件加载完毕')
})

const getMyGroupData = async () => {
  try {
    const res = await groupApi.getMyGroupList()
    if (res.code !== 200) {
      ElMessage.error('获取群组数据失败，请稍后重试')
      return
    }
    const { myCreateGroup, myManageGroup, myJoinGroup } = res.data
    foldingPanelData.value[0].groups = myCreateGroup
    foldingPanelData.value[1].groups = myManageGroup
    foldingPanelData.value[2].groups = myJoinGroup
  } catch (error) {
    console.error('获取群组列表失败:', error)
    ElMessage.error('获取群组列表失败，请稍后重试')
  }
}

// 群组通知
const labelClick = (label) => {
  ElMessage.success(label + '标签被点击了')
}

</script>
<!-- 群组列表组件 -->
<template>
  <div class="group-container">
    <!-- 页面标题 -->
    <div class="group-container-title">
      <span>群组管理</span>
    </div>

    <!-- 滚动条部分 -->
    <div class="scroll-bar-container">
      <el-scrollbar height="505px">
        <!-- 群通知部分 -->
        <div class="group-notification-section" @click="labelClick('群组通知')">
          <span>群组通知</span>
          <el-icon>
            <ArrowRight />
          </el-icon>
        </div>

        <!-- 群组列表 -->
        <div class="group-list">

          <!-- 群组折叠面板 -->
          <div v-for="item in foldingPanelData" :key="item.id" class="group-folding-panel">
            <!-- 标题 -->
            <div class="folding-panel-title" @click="openFoldingPanel(item)">
              <div class="icon" :class="{ 'content-rotation': item.isShow }">
                <el-icon>
                  <ArrowRight />
                </el-icon>
              </div>
              <div class="title-name">
                <span>{{ item.title }}</span>
              </div>
              <div class="count">
                <span>{{ item.groups.length }}</span>
              </div>
            </div>

            <!-- 折叠面板内容区 -->
            <div
              class="folding-panel-content"
              :style="{
                height: item.isShow ? item.groups.length * 60 + 'px' : '0'
              }"
            >
              <div
                v-for="group in item.groups"
                :key="group.groupId"
                class="group-item"
                @click="$emit('selectItem', group)"
              >
                <div class="group-avatar">
                  <img :src="group.avatarUrl" alt="" />
                </div>
                <div class="group-name">
                  <span class="group-name"> {{ truncateText(group.groupName, 10) }} </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<style scoped>
/*群组容器*/
.group-container {
  height: 570px;
  margin: 15px 0 0 0;
}

/*群组标题*/
.group-container-title {
  width: 220px;
  height: 48px;
  color: #303133;
  font-size: 14px;
  line-height: 50px;
  text-align: center;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 12px;
  margin: 0 auto;
}

/*滚动部分*/
.scroll-bar-container {
  margin: 15px 0 0 0;
}

/*群组通知部分*/
.group-notification-section {
  height: 35px;
  color: #303133;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.4);
  padding: 0 10px 0 10px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.3s ease;
}
.group-notification-section:hover {
  background: rgba(255, 255, 255, 0.1);
}

/*群组列表*/
.group-list {
  margin: 15px 0 0 0;
}

/*折叠面板标题*/
.folding-panel-title {
  height: 45px;
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #303133;
  background: rgba(255, 255, 255, 0.4);
  cursor: pointer;
}
.folding-panel-title .icon {
  margin-left: 10px;
  width: 20px;
  height: 16px;
  transition: transform 0.3s ease;
}
.folding-panel-title .title-name {
  width: 180px;
}
.folding-panel-title .count {
  font-size: 12px;
  width: 30px;
}
/* 内容顺时针旋转九十度 */
.content-rotation {
  transform: rotate(90deg);
}

/*折叠内容*/
.folding-panel-content {
  overflow: hidden;
  transition: height 0.5s ease;
}
/*群组*/
.group-item {
  height: 60px;
  background: rgba(255, 255, 255, 0.4);
  display: flex;
}
.group-item:hover {
  background: rgba(255, 255, 255, 0.1);
}
/*群组头像*/
.group-item .group-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  margin: 5px 20px 5px 10px;
}
/*群组名称*/
.group-name {
  height: 60px;
  font-size: 14px;
  color: #303133;
  line-height: 60px;
}
</style>
