<template>
  <div class="center-content">
    <ElCard class="pending-workflows-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">待处理流程</span>
          <BaseButton type="text" size="small" @click="$emit('view-all')"> 查看全部 </BaseButton>
        </div>
      </template>

      <div class="workflow-list">
        <div v-if="!hasData" class="empty-state">
          <ElEmpty>
            <template #description>
              <div class="empty-icon">
                <Icon icon="vi-tdesign:file-unknown" />
              </div>
              <p class="empty-text">暂无待处理流程</p>
              <p class="empty-desc">快去处理其他工作吧</p>
            </template>
          </ElEmpty>
        </div>

        <div
          v-else
          v-for="item in pendingInstances"
          :key="item.Id"
          class="workflow-item"
          @click="$emit('view-detail', item.Id)"
        >
          <div class="workflow-flex">
            <div class="workflow-content">
              <div class="workflow-header">
                <span class="workflow-title">
                  {{ item.Title }}
                  <ElTag :type="getInstanceStatusType(item.Status)" effect="light" size="small">
                    {{ getMyApprovaStatusText(item) }}
                  </ElTag>
                </span>
                <div class="workflow-actions">
                  <ElButton type="primary" circle @click.stop="$emit('quick-approve', item)">
                    <Icon icon="vi-ant-design:file-search-outlined" />
                  </ElButton>
                </div>
              </div>

              <div class="workflow-info primary">
                <span class="workflow-meta" style="white-space: nowrap">
                  <Icon icon="vi-ant-design:reconciliation-twotone" />
                  审批编号：{{ item.InstanceNo }}
                </span>
                <span class="workflow-meta">
                  <Icon icon="vi-tdesign:user" />
                  发起人：
                  {{ item.InitiatorName }} / {{ item.InitiatorDept || '--' }}
                  <span style="color: var(--el-text-color-placeholder); white-space: nowrap">
                    （ {{ item.StartTime }}）
                  </span>
                </span>
              </div>

              <div>
                <p
                  class="workflow-summary"
                  v-for="(fieldItem, index) in advancedTextParser(item.Summary)"
                  :key="index"
                >
                  <span class="form-field-label">{{ fieldItem.title }}：</span>
                  <span class="form-field-value">
                    {{ TryGetFormRealValue(fieldItem.value) }}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div class="flex flex-justify-between">
            <div class="workflow-footer">
              <span class="workflow-node" style="color: var(--el-color-primary)">
                <Icon icon="vi-ant-design:node-index-outlined" />
                {{ item.CurrentNodeName || '等待处理' }}
                <span> - {{ item.CurrentAssigneeName || '未分配' }}</span>
              </span>
            </div>
            <div class="workflow-footer">
              <span class="workflow-meta">
                <Icon icon="vi-tdesign:time" />
                上次更新：
                {{ item.Updator }} - {{ getTimeAgoAccurate(item.UpdateTime) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { ElCard, ElEmpty, ElButton, ElTag } from 'element-plus'
import { computed } from 'vue'
import type { WorkflowDashboard } from '@/api/workflow/workflowInstance/types'
import {
  getMyApprovaStatusText,
  getInstanceStatusType,
  TryGetFormRealValue
} from '../utils/workflowHelper'
import { advancedTextParser } from '@/utils'
import { getTimeAgoAccurate } from '@/utils/dateUtil'

const props = defineProps<{
  dashboardData: WorkflowDashboard
}>()

defineEmits<{
  'view-detail': [instanceId: string]
  'quick-approve': [item: any]
  'view-all': []
}>()

// 计算属性
const pendingInstances: any = computed(
  () => props.dashboardData.TodoList.PendingInstances.Data || []
)

const hasData = computed(() => pendingInstances.value.length > 0)
</script>

<style scoped lang="less">
.center-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pending-workflows-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .card-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }

  :deep(.el-card__body) {
    padding: 0px;
  }
}

.workflow-list {
  background-color: var(--app-content-bg-color);

  .empty-state {
    text-align: center;
    color: var(--el-text-color-placeholder);
    padding-bottom: 20px;
    background-color: var(--el-card-bg-color);
    .empty-icon {
      font-size: 48px;
      margin-bottom: 12px;
      opacity: 0.5;
    }

    .empty-text {
      margin: 0 0 4px 0;
      font-size: 14px;
    }

    .empty-desc {
      margin: 0;
      font-size: 12px;
    }
  }

  .workflow-item {
    padding: 16px;
    background: var(--el-bg-color);
    box-shadow: 0px 4px 8px 0px var(--el-color-info-light-9);
    margin-bottom: 20px;
    cursor: pointer;
    transition: all 0.2s ease;
    padding-bottom: 8px;

    &:hover {
      border-color: #165dff;
      box-shadow: 0 2px 8px rgba(22, 93, 255, 0.1);
    }

    .workflow-flex {
      display: flex;
      border-bottom: 1px solid var(--el-border-color);
      margin-bottom: 8px;
    }

    .workflow-content {
      flex: 1;

      .workflow-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .workflow-title {
        margin: 0;
        font-size: 14px;
        font-weight: bold;
        color: var(--el-text-color-primary);
        display: flex;
        gap: 20px;
        align-items: center;
      }
    }

    .workflow-info {
      display: flex;
      align-items: center;
      padding: 4px 0px;

      .workflow-meta {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: var(--el-color-info);

        i {
          font-size: 12px;
        }
      }

      &.primary {
        justify-content: flex-start;
        gap: 30px;

        .workflow-meta {
          color: var(--el-color-primary);
        }
      }
    }

    .workflow-summary {
      margin: 4px 0 8px 0;
      font-size: 12px;
      color: var(--el-text-color-placeholder);
      line-height: 1.4;

      .form-field-value {
        font-size: 13px;
        color: var(--el-text-color-primary);
      }
    }

    .workflow-footer {
      display: flex;
      align-items: center;
      gap: 16px;
      word-break: break-word;

      .workflow-meta,
      .workflow-node {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #8f959e;

        i {
          font-size: 12px;
        }
      }
    }

    .workflow-actions {
      margin-left: 12px;
      flex-shrink: 0;
    }
  }
}
</style>
