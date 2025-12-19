<template>
  <Form label-position="top" :rules="rules" @register="formRegister" :schema="formSchema" />
</template>

<script setup lang="tsx">
import { Form, FormSchema } from '@/components/Form'
import { useForm } from '@/hooks/web/useForm'
import { PropType, reactive, watch, ref, unref } from 'vue'
import { WorkflowSchemeInfo } from '@/api/workflow/workflowScheme/types'
import { useValidator } from '@/hooks/web/useValidator'
import { optionsDefault, formatStatus } from '@/utils/optionFormat'
import { useI18n } from '@/hooks/web/useI18n'
const { t } = useI18n()
const { required } = useValidator()

const props = defineProps({
  currentRow: {
    type: Object as PropType<WorkflowSchemeInfo>,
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
    field: 'Name',
    label: t('workflowScheme.Name'),
    component: 'Input'
  },
  {
    field: 'Icon',
    label: t('workflowScheme.Icon'),
    component: 'Input'
  },
  {
    field: 'IconColor',
    label: t('workflowScheme.IconColor'),
    component: 'Input'
  },
  {
    field: 'IconBg',
    label: t('workflowScheme.IconBg'),
    component: 'Input'
  },
  {
    field: 'Category',
    label: t('workflowScheme.Category'),
    component: 'Input'
  },
  {
    field: 'DesignFormId',
    label: t('workflowScheme.DesignFormId'),
    component: 'Input'
  },
  {
    field: 'DesignProcessId',
    label: t('workflowScheme.DesignProcessId'),
    component: 'Input'
  },
  {
    field: 'Status',
    label: t('workflowScheme.Status'),
    component: 'RadioGroup',
    componentProps: { options: [] },
    optionApi: async () => {}
  },
  {
    field: 'IsDeleted',
    label: t('workflowScheme.IsDeleted'),
    component: 'Switch',
    componentProps: {
      options: optionsDefault
    }
  },
  {
    field: 'Creator',
    label: t('workflowScheme.Creator'),
    component: 'Input'
  },
  {
    field: 'Updator',
    label: t('workflowScheme.Updator'),
    component: 'Input'
  },
  {
    field: 'Version',
    label: t('workflowScheme.Version'),
    component: 'Input'
  }
])

// 校验规则
const rules = reactive({
  Id: [required()]
})

const { formRegister, formMethods } = useForm()
const { setValues, getFormData, getElFormExpose, setProps } = formMethods

// 提交表单
const submit = async () => {
  const elForm = await getElFormExpose()
  const valid = await elForm?.validate().catch(() => {})
  if (valid) {
    const formData = await getFormData(false)
    formData.IsDeleted = formData.IsDeleted ? 1 : 0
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
    setValues({ IsDeleted: currentRow.IsDeleted == 1 })
  },
  { deep: true, immediate: true }
)

defineExpose({
  submit,
  setValues
})
</script>
