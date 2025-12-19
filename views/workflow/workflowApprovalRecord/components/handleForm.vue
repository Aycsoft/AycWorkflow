<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowApprovalRecordInfo } from '@/api/workflow/workflowApprovalRecord/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowApprovalRecordInfo>,
    default: () => undefined
  },
  actionType: {
    type: String,
    default: ''
  }
})

// 合并schema
const formSchema = reactive<FormSchema[]>([
  {
    field: 'InstanceId',
    label: t('workflowApprovalRecord.InstanceId'),
    component: 'Input'
  },
  {
    field: 'NodeInstanceId',
    label: t('workflowApprovalRecord.NodeInstanceId'),
    component: 'Input'
  },
  {
    field: 'ApproverName',
    label: t('workflowApprovalRecord.ApproverName'),
    component: 'Input'
  },
  {
    field: 'Action',
    label: t('workflowApprovalRecord.Action'),
    component: 'Input'
  },
  {
    field: 'FormData',
    label: t('workflowApprovalRecord.FormData'),
    component: 'Input'
  }
])

// 校验规则
const rules = reactive({
  Id: [required()],
  InstanceId: [required()],
  NodeInstanceId: [required()],
  Approver: [required()],
  ApproverName: [required()],
  Action: [required()]
})

const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setProps } = formMethods

// 提交表单
const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch(() => {})
  if (valid) {
    const formData = await getFormData(false)
    // 可根据需要格式化时间字段

    return formData
  }
}

// 监听currentRow变化，设置表单初始值和只读状态
watch(
  () => props.currentRow,
  (currentRow) => {
    if (props.actionType == 'detail') {
      setProps({ disabled: true })
    }
    if (!currentRow) return
    setValues(currentRow)
  },
  { deep: true, immediate: true }
)

defineExpose({
  submit,
  setValues
})
</script>
