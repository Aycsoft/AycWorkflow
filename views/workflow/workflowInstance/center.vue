<template>
  <div class="personal-center-dingtalk">
    <!-- 顶部导航 -->
    <TopNav
      :user-info="userInfo"
      @create-instance="openCreateInstanceDialog"
      @refresh="loadDashboardData"
    />

    <!-- 快捷操作 -->
    <QuickActions
      :dashboard-data="dashboardData"
      @pending-click="goToPendingList"
      @started-click="goToMyStarted"
      @drafts-click="goToMyDrafts"
      @cc-click="goToCcToMe"
    />

    <!-- 主内容区域 -->
    <ElMain class="main-content" v-loading="loading">
      <!-- 左侧边栏 - 我发起的流程 -->
      <MyWorkflows
        :dashboard-data="dashboardData"
        @view-detail="viewWorkflowDetail"
        @view-all="goToMyStarted"
      />

      <!-- 中间内容 - 待处理流程 -->
      <PendingWorkflows
        :dashboard-data="dashboardData"
        @view-detail="viewWorkflowDetail"
        @quick-approve="handleQuickApprove"
        @view-all="goToPendingList"
      />

      <!-- 右侧边栏 - 最近活动 -->
      <RecentActivities
        :dashboard-data="dashboardData"
        @view-detail="viewWorkflowDetail"
        @view-all="goToActivity"
      />
    </ElMain>

    <!-- 发起流程弹窗 -->
    <Dialog
      v-model="dialogCreateVisible"
      :title="currentOptions.title"
      width="80%"
      maxHeight="80vh"
    >
      <WorkflowInstanceManager
        ref="createInstanceRef"
        :initialPanel="currentOptions.initialPanel"
        @confirm="handleCreateInstanceConfirm"
        @saveDraft="handleCreateInstanceSaveDraft"
        @updateDraft="handleCreateInstanceUpdateDraft"
        @submitDraft="handleCreateInstanceSubmitDraft"
      />
    </Dialog>

    <!-- 流程详情弹窗 -->
    <WorkflowDetailDialog
      v-model="dialogDetailVisible"
      :instance-id="selectedInstanceId"
      @submit-success="handleSubmitSuccess"
      @action="handleAction"
    />
  </div>
</template>

<script setup lang="ts">
// ================== 导入 ==================
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMain } from 'element-plus'
import { useRouter } from 'vue-router'

// 组件导入
import TopNav from './centerComponents/TopNav.vue'
import QuickActions from './centerComponents/QuickActions.vue'
import MyWorkflows from './centerComponents/MyWorkflows.vue'
import PendingWorkflows from './centerComponents/PendingWorkflows.vue'
import RecentActivities from './centerComponents/RecentActivities.vue'
import WorkflowDetailDialog from './centerComponents/WorkflowDetailDialog.vue'

// 接口和API
import { getUserDashboardApi } from '@/api/workflow/workflowInstance'
import type { WorkflowDashboard } from '@/api/workflow/workflowInstance/types'

// 工具相关
import { useI18n } from '@/hooks/web/useI18n'
import { Dialog } from '@/components/Dialog'
import WorkflowInstanceManager from './components/WorkflowInstanceManager.vue'
import { useInstanceManager } from './utils/instanceManager'
import { useUserStore } from '@/store/modules/user'

const { t } = useI18n()
const router = useRouter()
const { showDialog, openInstanceDialog, openDraftPage, currentOptions } = useInstanceManager()
const userStore = useUserStore()

// ================== 数据定义 ==================
const userInfo = computed(() => userStore.getUserInfo || {})
const dashboardData = reactive<WorkflowDashboard>({
  TodoList: {
    PendingInstances: { Data: [], Total: 0 },
    ProcessedInstances: { Data: [], Total: 0 },
    MyStartedInstances: { Data: [], Total: 0 },
    CcToMeRecords: { Data: [], Total: 0 }
  },
  Statistics: {
    PendingCount: 0,
    ProcessedCount: 0,
    MyStartedCount: 0,
    CcToMeCount: 0,
    TotalCount: 0
  },
  RecentActivities: []
})

const loading = ref(false)
const dialogCreateVisible = ref(false)
const createInstanceRef = ref()
const dialogDetailVisible = ref(false)
const selectedInstanceId = ref<string>('')

// ================== 生命周期 ==================
onMounted(() => {
  loadDashboardData()
})

// ================== 数据加载 ==================
const loadDashboardData = async () => {
  loading.value = true
  try {
    const { Item } = await getUserDashboardApi({})
    Object.assign(dashboardData, Item)
  } catch (error) {
    console.error('数据加载失败', error)
  } finally {
    loading.value = false
  }
}

// ================== 页面跳转 ==================
const goToPendingList = () => {
  router.push({ path: '/oaApproval/workflowInstance', query: { defaultActiveTab: 1 } })
}

const goToMyDrafts = () => {
  dialogCreateVisible.value = true
  openDraftPage({ title: '我的草稿' })
}

const goToMyStarted = () => {
  router.push({ path: '/oaApproval/workflowInstance', query: { defaultActiveTab: 3 } })
}

const goToCcToMe = () => {
  router.push({ path: '/oaApproval/workflowInstance', query: { defaultActiveTab: 4 } })
}

const goToActivity = () => {
  router.push({ path: '/oaApproval/workflowInstance', query: { defaultActiveTab: 2 } })
}

// ================== 业务功能 ==================
const handleQuickApprove = (item: any) => {
  viewWorkflowDetail(item.Id)
}

const viewWorkflowDetail = (instanceId: string) => {
  selectedInstanceId.value = instanceId
  dialogDetailVisible.value = true
}

const handleSubmitSuccess = () => {
  loadDashboardData()
  dialogDetailVisible.value = false
}

// 注意：这里不再需要 handleAction 方法，因为现在在 WorkflowDetailDialog 组件内部处理
const handleAction = async (action: string) => {
  // 这个方法现在可以留空，或者完全移除
  // 因为操作逻辑已经在 WorkflowDetailDialog 组件中处理
  console.log('主组件接收到操作:', action)
}

// ================== 创建流程 ==================
const openCreateInstanceDialog = () => {
  dialogCreateVisible.value = true
  openInstanceDialog({ initialPanel: 'select' })
}

const handleCreateInstanceConfirm = () => {
  dialogCreateVisible.value = false
  loadDashboardData()
}

const handleCreateInstanceSaveDraft = () => {
  dialogCreateVisible.value = false
  loadDashboardData()
}

const handleCreateInstanceUpdateDraft = () => {
  // 更新草稿逻辑
}

const handleCreateInstanceSubmitDraft = () => {
  dialogCreateVisible.value = false
  loadDashboardData()
}
</script>

<style scoped lang="less">
.personal-center-dingtalk {
  .main-content {
    display: grid;
    grid-template-columns: 450px 1fr 360px;
    gap: 16px;
    padding: 16px 0px;
  }
}
:deep(.el-card) {
  border: none;
}
</style>
