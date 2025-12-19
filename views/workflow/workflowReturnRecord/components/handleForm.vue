<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowReturnRecordInfo } from '@/api/workflow/workflowReturnRecord/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowReturnRecordInfo>,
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
    label: t('workflowReturnRecord.InstanceId'),
    component: 'Input'
  },
  {
    field: 'FromNodeId',
    label: t('workflowReturnRecord.FromNodeId'),
    component: 'Input'
  },
  {
    field: 'ToNodeId',
    label: t('workflowReturnRecord.ToNodeId'),
    component: 'Input'
  },
  {
    field: 'ReturnUserName',
    label: t('workflowReturnRecord.ReturnUserName'),
    component: 'Input'
  }
])

// 校验规则
const rules = reactive({
  Id: [required()],
  InstanceId: [required()],
  FromNodeId: [required()],
  ToNodeId: [required()],
  ReturnUser: [required()],
  ReturnUserName: [required()]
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
