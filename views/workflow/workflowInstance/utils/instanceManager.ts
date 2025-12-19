import { ref } from 'vue'

export interface InstanceManagerOptions {
  initialPanel?: 'select' | 'form' | 'history'
  title?: string
  showBackButton?: boolean
}

export const useInstanceManager = () => {
  const showDialog = ref(false)
  const currentOptions = ref<InstanceManagerOptions>({})

  // 打开工作流实例对话框
  const openInstanceDialog = (options: InstanceManagerOptions = {}) => {
    currentOptions.value = {
      initialPanel: 'select',
      title: '工作流管理',
      showBackButton: true,
      ...options
    }
    showDialog.value = true
  }

  // 直接打开草稿页面
  const openDraftPage = (options: Omit<InstanceManagerOptions, 'initialPanel'> = {}) => {
    openInstanceDialog({
      ...options,
      initialPanel: 'history'
    })
  }

  // 关闭对话框
  const closeDialog = () => {
    showDialog.value = false
  }

  return {
    showDialog,
    currentOptions,
    openInstanceDialog,
    openDraftPage,
    closeDialog
  }
}

// 全局实例管理器
export const globalInstanceManager = useInstanceManager()
