<template>
  <div class="left-sidebar">
    <ElCard class="my-workflows-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">我发起的流程</span>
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
              <p class="empty-text">暂无发起的流程</p>
              <p class="empty-desc">快去发起第一个流程吧</p>
            </template>
          </ElEmpty>
        </div>

        <div
          v-else
          v-for="item in myStartedInstances"
          :key="item.Id"
          class="workflow-item compact flex"
          @click="$emit('view-detail', item.Id)"
        >
          <div
            class="workflow-icon"
            :style="{
              color: `var(--el-color-${getInstanceStatusType(item.Status)}-light-9)`,
              backgroundColor: `var(--el-color-${getInstanceStatusType(item.Status)})`
            }"
          >
            <Icon :icon="getActivityIcon(item.Status)" :size="22" />
          </div>

          <div class="workflow-content">
            <div class="workflow-header">
              <span class="workflow-title">{{ item.Title }}</span>
              <ElProgress
                class="w-60px"
                :percentage="100"
                :strokeWidth="20"
                :striped="item.Status == 1"
                :stripedFlow="item.Status == 1"
                :color="getInstanceProgressStatusType(item.Status)"
                :text-inside="true"
              >
                {{ getInstanceStatusText(item.Status) }}
              </ElProgress>
            </div>

            <div class="workflow-info">
              <span class="workflow-meta">
                <Icon icon="vi-ant-design:reconciliation-twotone" />
                编号：{{ item.InstanceNo }}
              </span>
              <span class="workflow-meta">
                <Icon icon="vi-ant-design:clock-circle-outlined" />
                更新：{{ getTimeAgoAccurate(item.UpdateTime) }}
              </span>
            </div>

            <div class="workflow-footer">
              <div class="workflow-meta">
                {{ genericTextParser(item.Summary) || '暂无描述' }}
              </div>
            </div>

            <div v-if="item.Status == 1" class="workflow-approval-userinfo">
              <div>
                <span>
                  <Icon icon="vi-ant-design:node-index-outlined" />
                  {{ item.CurrentNodeName }} - {{ item.CurrentAssigneeName }}
                </span>
              </div>
            </div>

            <div v-else-if="item.Remark" :class="'workflow-approval-text status' + item.Status">
              <span>
                <Icon icon="vi-ant-design:message-twotone" />
                {{ item.Remark }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { ElCard, ElEmpty, ElProgress } from 'element-plus'
import { computed } from 'vue'
import type { WorkflowDashboard } from '@/api/workflow/workflowInstance/types'
import {
  genericTextParser,
  getInstanceProgressStatusType,
  getInstanceStatusText,
  getInstanceStatusType
} from '../utils/workflowHelper'
import { getTimeAgoAccurate } from '@/utils/dateUtil'

const props = defineProps<{
  dashboardData: WorkflowDashboard
}>()

defineEmits<{
  'view-detail': [instanceId: string]
  'view-all': []
}>()

// 计算属性
const myStartedInstances = computed(
  () => props.dashboardData.TodoList.MyStartedInstances.Data || []
) as any

const hasData = computed(() => myStartedInstances.value.length > 0)

// 工具函数
const getActivityIcon = (action: number) => {
  const iconMap: { [key: number]: string } = {
    0: 'vi-ant-design:file-text-twotone',
    1: 'vi-ant-design:file-text-twotone',
    2: 'vi-ant-design:check-circle-twotone',
    3: 'vi-ant-design:close-circle-twotone',
    4: 'vi-ant-design:rollback-outlined',
    5: 'vi-ant-design:minus-circle-twotone'
  }
  return iconMap[action] || 'vi-tdesign:activity'
}
</script>

<style scoped lang="less">
.left-sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.my-workflows-card {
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
    padding: 12px 16px;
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

    .workflow-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      background: #f0f7ff;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      font-size: 20px;
      color: #165dff;
      flex-shrink: 0;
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
      }
    }

    .workflow-info {
      display: flex;
      align-items: center;
      justify-content: space-between;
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
    }

    .workflow-footer {
      .workflow-meta {
        font-size: 12px;
        color: #8f959e;
      }
    }
  }
}

.workflow-approval-userinfo {
  color: var(--el-color-primary);
  font-size: 13px;
  border-top: 1px solid var(--el-border-color);
  padding-top: 8px;
  margin-top: 8px;
  display: flex;
  align-items: center;

  & div {
    display: flex;
    align-items: center;
    gap: 4px;

    & span {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }
}

.workflow-approval-text {
  font-size: 13px;
  border-top: 1px solid var(--el-border-color);
  padding-top: 8px;
  margin-top: 8px;
  color: var(--el-color-info);

  &.status5 {
    color: var(--el-color-danger);
  }

  & span {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}
</style>
