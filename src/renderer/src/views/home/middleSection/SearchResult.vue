<script setup>
defineProps({
  results: Array
})
const emit = defineEmits(['selectItem'])
</script>

<template>
  {{results}}

<!--  <el-list>
    <el-list-item
      v-for="item in results"
      :key="item.id"
      @click="$emit('selectItem', item)"
    >
      <el-avatar :src="item.avatar" />
      <div class="info">
        <div class="name">{{ item.name }}</div>
      </div>
    </el-list-item>
  </el-list>-->
</template>

<style scoped>
.info {
  margin-left: 10px;
}
.name {
  font-weight: bold;
}
</style>
