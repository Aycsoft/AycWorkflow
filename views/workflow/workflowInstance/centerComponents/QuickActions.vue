<template>
  <div class="quick-actions">
    <div class="action-item" @click="$emit('pending-click')">
      <div class="action-head">
        <div class="flex items-start">
          <div class="action-icon pending">
            <Icon :size="18" icon="vi-ep:stamp" />
          </div>
          <div class="action-name">待处理</div>
        </div>
        <Icon icon="vi-ep:arrow-right-bold" />
      </div>
      <div class="action-info">
        <div class="action-count">{{ dashboardData.Statistics.PendingCount || 0 }}</div>
      </div>
    </div>

    <div class="action-item" @click="$emit('started-click')">
      <div class="action-head">
        <div class="flex items-start">
          <div class="action-icon started">
            <Icon :size="18" icon="vi-ant-design:send-outlined" />
          </div>
          <div class="action-name">我发起的</div>
        </div>
        <Icon icon="vi-ep:arrow-right-bold" />
      </div>
      <div class="action-info">
        <div class="action-count">{{ dashboardData.Statistics.MyStartedCount || 0 }}</div>
      </div>
    </div>

    <div class="action-item" @click="$emit('drafts-click')">
      <div class="action-head">
        <div class="flex items-start">
          <div class="action-icon draft">
            <Icon :size="18" icon="vi-ant-design:snippets-twotone" />
          </div>
          <div class="action-name">我的草稿</div>
        </div>
        <Icon icon="vi-ep:arrow-right-bold" />
      </div>
      <div class="action-info">
        <div class="action-count">{{ dashboardData.Statistics.MyDraftCount || 0 }}</div>
      </div>
    </div>

    <div class="action-item" @click="$emit('cc-click')">
      <div class="action-head">
        <div class="flex items-start">
          <div class="action-icon cc">
            <Icon :size="18" icon="vi-ep:promotion" />
          </div>
          <div class="action-name">抄送我的</div>
        </div>
        <Icon icon="vi-ep:arrow-right-bold" />
      </div>
      <div class="action-info">
        <div class="action-count">{{ dashboardData.Statistics.CcToMeCount || 0 }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { WorkflowDashboard } from '@/api/workflow/workflowInstance/types'

defineProps<{
  dashboardData: WorkflowDashboard
}>()

defineEmits<{
  'pending-click': []
  'started-click': []
  'drafts-click': []
  'cc-click': []
}>()
</script>

<style scoped lang="less">
.quick-actions {
  display: flex;
  justify-content: center;
  margin-top: 16px;
  gap: 30px;

  .action-item {
    display: flex;
    cursor: pointer;
    border-bottom: 1px solid var(--el-border-color-lighter);
    background-color: var(--el-bg-color);
    padding: 20px 22px;
    border-radius: 30px;
    width: 200px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      //   background: var(--top-header-hover-color);
      background-color: var(--el-fill-color-lighter);
    }

    .action-head {
      display: flex;
      justify-content: space-between;
      width: 100%;
      align-items: flex-start;
      color: var(--w-e-textarea-border-color);
    }

    .action-icon {
      width: 30px;
      height: 30px;
      border-radius: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      color: var(--el-color-white);

      &.pending {
        background-color: color-mix(in oklab, var(--el-color-primary) 100%, #0000);
      }

      &.started {
        background-color: color-mix(in oklab, var(--el-color-primary) 100%, #0000);
      }

      &.draft {
        background-color: color-mix(in oklab, var(--el-color-warning) 100%, #0000);
      }

      &.cc {
        background-color: color-mix(in oklab, var(--el-color-success) 100%, #0000);
      }
    }

    .action-name {
      font-size: 15px;
      color: var(--el-text-color-placeholder);
    }

    .action-count {
      font-size: 26px;
      color: var(--el-text-color-primary);
      font-weight: bold;
    }

    .action-info {
      flex: 1;
    }
  }
}
</style>
