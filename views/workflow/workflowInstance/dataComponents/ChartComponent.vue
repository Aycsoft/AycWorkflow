<template>
  <div ref="chartRef" class="chart-container"></div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  data: any[]
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const renderChart = () => {
  if (!chartRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }
  // 示例：折线图
  chartInstance.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: props.data.map((item) => item.date || item.label)
    },
    yAxis: { type: 'value' },
    series: [
      {
        data: props.data.map((item) => item.value),
        type: 'line',
        smooth: true,
        areaStyle: {}
      }
    ]
  })
}

watch(() => props.data, renderChart, { immediate: true, deep: true })
onMounted(renderChart)
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 260px;
}
</style>
