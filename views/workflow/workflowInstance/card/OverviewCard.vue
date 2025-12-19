<template>
  <div
    class="flex items-center justify-between bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition"
  >
    <div>
      <p class="text-gray-500 text-sm">{{ title }}</p>
      <h2 class="text-2xl font-bold text-gray-800 mt-1">{{ value }}</h2>
    </div>
    <div :class="`bg-${color}-100 text-${color}-600 p-3 rounded-full`">
      <i :class="`i-lucide-${icon} text-xl`"></i>
    </div>
  </div>
</template>

<script setup>
defineProps({ title: String, value: [String, Number], icon: String, color: String })
</script>
