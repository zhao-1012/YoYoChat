<script setup>
import { ref } from 'vue'
import { Close, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 双向绑定的内容，暴露出去
const modelValue = defineModel()

const addUserOrGroupDialog = ref({
  // 是否显示
  isShow: false,
  // 是否加载
  isLoading: false,
  // input框内容
  inputData: '',
  // 请求响应的原始数据
  originalData: {},
  // 展示的数据
  displayedData: {}
})
const openAddUserOrGroupDialog = () => {
  addUserOrGroupDialog.value = {
    isShow: true,
    isLoading: false,
    inputData: '',
    originalData: {},
    displayedData: {}
  }
}
const searchBtnClick = () => {
  ElMessage.success("搜索：" + addUserOrGroupDialog.value.inputData)
}

</script>
<!-- 搜索框组件 -->
<template>
  <div class="search-section">
    <!-- 搜索框 -->
    <el-input
      v-model="modelValue"
      class="search-box"
      size="small"
      placeholder="搜索"
      :prefix-icon="Search"
      clearable
    />
    <!-- 添加按钮 -->
    <div class="open-dialog-button" @click="openAddUserOrGroupDialog">
      <el-icon :size="10"><Plus /></el-icon>
    </div>

    <!-- 添加用户或者联系人对话框 -->
    <el-dialog
      v-model="addUserOrGroupDialog.isShow"
      width="700"
      top="10vh"
      :close-on-click-modal="false"
      :modal="false"
      :show-close="false"
      class="add-user-or-group-dialog"
    >
      <!-- 自定义 dialog 头部 -->
      <template #header="{ close }">
        <div class="custom-dialog-header">
          <div class="title"><span>添加用户或群组</span></div>
          <div class="close-btn" @click="close">
            <el-icon :size="10"><Close /></el-icon>
          </div>
        </div>
      </template>

      <div class="custom-dialog-body">
        <!-- 搜索框 -->
        <div class="search-input-box">
          <el-input
            size="small"
            style="width: 350px"
            v-model="addUserOrGroupDialog.inputData"
            clearable
          />
          <el-button size="small" type="primary" round @click="searchBtnClick">搜索</el-button>

        </div>

        <!-- 标签 -->
        <div class="label-section">
          <el-tabs :model-value="0">
            <el-tab-pane label="用户" :name="0">
              <div class="user-data" style="height: 390px">
                <el-scrollbar height="390px">
                  <div v-for="i in 10" :key="i" style="height: 60px">
                    {{i}}
                  </div>
                </el-scrollbar>
                用户
              </div>
            </el-tab-pane>
            <el-tab-pane label="群组" :name="1" style="height: 390px">
              <div class="group-data">
                群组
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>

      </div>

    </el-dialog>
  </div>

</template>

<style scoped>
.search-section {
  width: 220px;
  height: 40px;
  margin: 0 auto;
  display: flex;
  align-items: center;
}

.search-box {
  width: 180px;
  height: 26px;
}
.el-input__wrapper {
  background: none;
}
.open-dialog-button {
  width: 26px;
  height: 26px;
  /* background: #F0F2F5;*/
  margin-left: 8px;
  box-shadow: 0 0 0 1px #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  transition: box-shadow 0.2s ease;
}
.open-dialog-button:hover {
  box-shadow: 0 0 0 1px #c0c4cc;
  /*background: #EBEDF0;*/
}

/* 添加联系人或者群聊 dialog */
:deep(.add-user-or-group-dialog) {
  border-radius: 6px;
  background: linear-gradient(-20deg, rgb(233, 222, 250) 0%, rgb(251, 252, 219) 100%);
  padding: 0;

  .el-dialog__header {
    padding: 0;
  }
}

/*自定义 header */
.custom-dialog-header {
  height: 29px;
  font-size: 14px;
  line-height: 29px;
  color: #303133;
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
}
.custom-dialog-header .title {
  margin: 0 auto;
}
.custom-dialog-header .close-btn {
  width: 29px;
  height: 29px;
  text-align: center;
  cursor: pointer;
  transition: background 0.3s ease;
  border-top-right-radius: 6px;
}
.custom-dialog-header .close-btn:hover {
  background: rgba(255, 255, 255, 0.4);
}

.custom-dialog-body .search-input-box {
  width: 650px;
  height: 25px;
  display: flex;
  justify-content: space-between;
  margin: 0 auto;
  padding: 20px 0 0 0;
}

.custom-dialog-body {
  height: 490px;
}

.custom-dialog-body .label-section {
  width: 650px;
  height: 445px;
  margin: 0 auto;
}
</style>
