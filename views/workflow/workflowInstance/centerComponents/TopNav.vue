<template>
  <div class="top-nav">
    <div class="user-info">
      <!-- <ElAvatar :size="42" :src="userInfo.Avatar" class="user-avatar" shape="square">
        {{ getUserAvatar(userInfo.DisplayName) }}
      </ElAvatar> -->
      <ElImage
        class="user-node-avatar"
        :src="getNodeUserAvatar(userInfo.UserAvatar, userInfo.UserSex)"
      />
      <div class="user-details">
        <span class="user-name">
          <span>{{ userInfo.DisplayName }}</span>
          <ElTag type="success" size="small" class="user-post">
            {{ userInfo.PostName || '未设置' }}
          </ElTag>
        </span>
        <div class="user-dept">{{ userInfo.DeptName }}</div>
      </div>
    </div>

    <div class="nav-left">
      <!-- 可选的页面标题 -->
    </div>

    <div class="nav-right">
      <BaseButton type="text" round @click="router.push(`/workflow/workflowScheme`)">
        <Icon icon="vi-ant-design:layout-twotone" />
        <span>模版管理</span>
      </BaseButton>

      <BaseButton type="success" round @click="router.push(`/workflow/schemeDesign`)">
        <Icon icon="vi-tdesign:grid-add" />
        <span>创建审批表单</span>
      </BaseButton>

      <BaseButton type="primary" round @click="$emit('create-instance')">
        <Icon icon="vi-tdesign:task-add" />
        <span>发起流程</span>
      </BaseButton>

      <BaseButton type="default" round @click="$emit('refresh')">
        <Icon icon="vi-ant-design:reload-outlined" />
        <span>刷新</span>
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElAvatar, ElTag } from 'element-plus'
import { useRouter } from 'vue-router'
import { getNodeUserAvatar } from '../utils/workflowHelper'

defineProps<{
  userInfo: any
}>()

defineEmits<{
  'create-instance': []
  refresh: []
}>()

const router = useRouter()
</script>

<style scoped lang="less">
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: var(--el-bg-color);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);

  .user-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .user-avatar {
      background: var(--el-color-primary);
    }

    .user-details {
      .user-name {
        font-size: 14px;
        display: flex;
        gap: 8px;
      }

      .user-dept {
        font-size: 13px;
        color: var(--el-text-color-placeholder);
      }
    }
  }

  .nav-right {
    display: flex;
    gap: 8px;
    align-items: center;
  }
}
</style>
