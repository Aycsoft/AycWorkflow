<template>
  <div class="text-gray-700 space-y-3">
    <p><strong>申请人：</strong>{{ data.applicant }}</p>
    <p><strong>标题：</strong>{{ data.title }}</p>
    <p><strong>提交时间：</strong>{{ data.date }}</p>
    <a-timeline>
      <a-timeline-item color="blue">提交申请</a-timeline-item>
      <a-timeline-item color="green">审批中</a-timeline-item>
    </a-timeline>
    <a-textarea placeholder="请输入审批意见" rows="3" />
    <div class="flex justify-end gap-3 mt-3">
      <a-button type="primary">审批通过</a-button>
      <a-button>驳回</a-button>
    </div>
  </div>
</template>

<script setup>
defineProps({ data: Object })
</script>
