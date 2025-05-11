<script setup>
import { ref } from 'vue'
import { Close, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import userApi from '../../../apis/user'

// 双向绑定的内容，暴露出去
const modelValue = defineModel()

const addBtn = ref(false)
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
  addBtn.value = false
  addUserOrGroupDialog.value = {
    isShow: true,
    isLoading: false,
    inputData: '',
    originalData: {},
    displayedData: {}
  }
}
const searchBtnClick = async () => {
  addUserOrGroupDialog.value.isLoading = true

  const res = userApi.getUserBasicInfoByEmail(addUserOrGroupDialog.value.inputData)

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
    <div class="open-add-pop-up-box" @click="addBtn = !addBtn">
      <el-icon :size="10"><Plus /></el-icon>
    </div>
    <div v-if="addBtn" class="add-pop-up-box">
      <div @click="openAddUserOrGroupDialog">
        添加群聊/用户
      </div>
      <div>
        创建群聊
      </div>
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
            placeholder="请输入用户邮箱或群组ID"
            clearable
          />
          <el-button
            size="small"
            type="primary"
            :loading="addUserOrGroupDialog.isLoading"
            round
            @click="searchBtnClick"
            >搜索</el-button
          >
        </div>

        <!-- 搜索结果 -->
        <div class="search-result-box">
          <div class="user">
            用户查询结果
          </div>
          <div class="group">
            群组查询结果
          </div>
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
  position: relative;
}

.search-box {
  width: 180px;
  height: 26px;
}
.el-input__wrapper {
  background: none;
}
.open-add-pop-up-box {
  width: 26px;
  height: 26px;
  margin-left: 8px;
  box-shadow: 0 0 0 1px #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  transition: box-shadow 0.2s ease;
}
.open-add-pop-up-box:hover {
  box-shadow: 0 0 0 1px #c0c4cc;
}

/*添加用户、群组，创建群组弹出框*/
.add-pop-up-box {
  width: 110px;
  height: 60px;
  font-size: 12px;
  color: #303133;
  position: absolute;
  top: 40px;
  right: -70px;
  z-index: 9999;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}
.add-pop-up-box div {
  height: 30px;
  line-height: 30px;
  text-align: left;
  padding: 0 0 0 10px;
  cursor: pointer;
}
.add-pop-up-box div:hover {
  background: #f5f5f5;
}

/* 添加联系人或者群聊 dialog */
:deep(.add-user-or-group-dialog) {
  border-radius: 10px;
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
  border-top-right-radius: 10px;
}
.custom-dialog-header .close-btn:hover {
  background: rgba(255, 255, 255, 0.4);
}

.custom-dialog-body .search-input-box {
  height: 25px;
  display: flex;
  justify-content: space-between;
  margin: 0 auto;
  padding: 25px 25px 19px 25px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
}

.custom-dialog-body {
  height: 490px;
}

</style>
