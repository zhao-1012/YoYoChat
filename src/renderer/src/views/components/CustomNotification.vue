<script setup>
defineProps()
</script>

<template>
  <div class="custom-notification">
    <img src="@/assets/logo.png" class="logo" alt="logo" />
    <div class="text">
      <p class="title">{{ title }}</p>
      <p class="message">{{ message }}</p>
    </div>
  </div>
</template>

<style scoped>

</style>
