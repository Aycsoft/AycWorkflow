<template>
  <div class="divide-y">
    <div
      v-for="item in list"
      :key="item.id"
      class="flex items-center justify-between py-4 hover:bg-gray-50 px-2 rounded-lg transition"
    >
      <div>
        <h3 class="font-medium text-gray-800">{{ item.title }}</h3>
        <p class="text-gray-500 text-sm">{{ item.applicant }} · {{ item.date }}</p>
      </div>
      <div class="flex gap-2">
        <a-button type="primary" size="small" @click="$emit('view', item)">查看详情</a-button>
        <a-button size="small">快速处理</a-button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ list: Array })
</script>
