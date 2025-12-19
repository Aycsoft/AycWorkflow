<template>
  <div class="right-sidebar">
    <ElCard class="activities-card" shadow="never">
      <template #header>
        <div class="card-header flex justify-between items-center">
          <span class="card-title">最近操作</span>
          <BaseButton type="text" size="small" @click="$emit('view-all')"> 查看全部 </BaseButton>
        </div>
      </template>

      <div class="activities-list">
        <div v-if="!hasData" class="empty-state">
          <ElEmpty>
            <template #description>
              <div class="empty-icon">
                <Icon icon="vi-tdesign:activity" />
              </div>
              <p class="empty-text">暂无活动记录</p>
            </template>
          </ElEmpty>
        </div>

        <div class="operation-records" v-else>
          <div
            v-for="activity in recentActivities"
            :key="activity.Id"
            class="record-card cursor-pointer"
            @click="$emit('view-detail', activity.InstanceId)"
            shadow="hover"
          >
            <div class="record-header">
              <div class="user-info">
                <!-- <ElAvatar :size="36" :src="defaultAvatar" /> -->
                <!-- <ElImage
                  class="user-node-avatar"
                  :src="getNodeUserAvatar(activity.InitiatorAvatar, activity.InitiatorSex)"
                /> -->
                <UserAvatar
                  :data="{
                    avatar: activity.InitiatorAvatar,
                    name: activity.InitiatorName,
                    sex: activity.InitiatorSex
                  }"
                />
                <div class="user-meta">
                  <div class="user-name">
                    <span>{{ activity.Title }}</span>
                    <ElTag :type="getApprovalInstanceStatusType(activity.Status)" effect="dark">
                      {{ getApprovalInstanceStatusText(activity) }}
                    </ElTag>
                  </div>
                  <div class="user-dept">
                    {{ activity.InitiatorName }} / {{ activity.InitiatorDept }}
                  </div>
                </div>
              </div>
            </div>

            <div class="record-body">
              <div :class="'flow-title icon-text'" style="gap: 6px">
                <Icon
                  :class="'approval-icon' + activity.Status"
                  :icon="getApprovalInstanceActionIcon(activity.Status)"
                />
                {{ getApprovalInstanceDesc(activity) }}
              </div>
            </div>

            <div class="record-footer">
              <div v-if="activity.Remark" :class="'remark approval' + activity.Status">
                <div class="icon-text" v-if="activity.Status == 5">
                  <Icon icon="vi-ant-design:swap-outlined" />
                  <span class="transfer-text"
                    >转交给 （{{ activity.OperationRemark }}） 进行审批</span
                  >
                </div>
                <div class="icon-text" v-if="activity.Status == 3">
                  <Icon icon="vi-tdesign:rollback" />
                  <span class="transfer-text"
                    >退回给 （{{ activity.OperationRemark }}） 进行审批</span
                  >
                </div>
                <div class="icon-text">
                  <Icon icon="vi-ant-design:message-twotone" />
                  {{ activity.Remark }}
                </div>
              </div>
              <div class="time">{{ activity.CreateTime }}</div>
            </div>
          </div>
        </div>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
import { ElCard, ElEmpty, ElAvatar, ElTag } from 'element-plus'
import { computed } from 'vue'
import type { WorkflowDashboard } from '@/api/workflow/workflowInstance/types'
import {
  getApprovalInstanceStatusText,
  getApprovalInstanceStatusType,
  getApprovalInstanceDesc,
  getApprovalInstanceActionIcon,
  getNodeUserAvatar
} from '../utils/workflowHelper'
import defaultAvatar from '@/assets/imgs/avatar.png'
import { UserAvatar } from '@/components/UserAvatar'

const props = defineProps<{
  dashboardData: WorkflowDashboard
}>()

defineEmits<{
  'view-detail': [instanceId: string]
  'view-all': []
}>()

// 计算属性
const recentActivities = computed(() => props.dashboardData.RecentActivities || [])

const hasData = computed(() => recentActivities.value.length > 0)
</script>

<style scoped lang="less">
.right-sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activities-card {
  .card-header {
    .card-title {
      font-weight: 600;
    }
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

.activities-list {
  .empty-state {
    text-align: center;
    padding: 30px 20px;
    color: #8f959e;
    background-color: var(--el-card-bg-color);
    .empty-icon {
      font-size: 36px;
      margin-bottom: 8px;
      opacity: 0.5;
    }

    .empty-text {
      margin: 0;
      font-size: 13px;
    }
  }
}

.operation-records {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: var(--app-content-bg-color);
  padding-top: 10px;
  .record-card {
    border-radius: 12px;
    transition: all 0.2s ease;
    padding: 12px;
    background-color: var(--el-bg-color);

    &:hover {
      transform: translateY(-2px);
    }

    .record-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .user-info {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;

        .user-meta {
          display: flex;
          flex-direction: column;
          flex: 1;

          .user-name {
            font-weight: 600;
            font-size: 15px;
            display: flex;
            justify-content: space-between;
            flex: 1;
          }

          .user-dept {
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }

    .record-body {
      margin: 6px 0 6px;

      .flow-title {
        font-size: 13px;
        color: var(--el-text-color-placeholder);
      }
    }

    .record-footer {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      color: var(--el-text-color-placeholder);

      .remark {
        font-size: 13px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        background-color: var(--el-fill-color-light);
        padding: 10px;
        border-radius: 10px;
      }
    }

    // 审批状态样式
    .approval1 {
      color: var(--el-color-info);
    }
    .approval2 {
      color: var(--el-color-info);
    }
    .approval3 {
      color: var(--el-color-warning);
    }
    .approval4 {
      color: var(--el-color-danger);
    }
    .approval5 {
      color: var(--el-color-primary);
    }
    .approval6 {
      color: var(--el-color-info);
    }

    .approval-icon1 {
      color: var(--el-color-success);
    }
    .approval-icon2 {
      color: var(--el-color-info);
    }
    .approval-icon3 {
      color: var(--el-color-warning);
    }
    .approval-icon4 {
      color: var(--el-color-danger);
    }
    .approval-icon5 {
      color: var(--el-color-primary);
    }
    .approval-icon6 {
      color: var(--el-color-info);
    }
  }
}
</style>
