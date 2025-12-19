<template>
  <div>
    <ElTable
      :header-cell-style="{ background: 'var(--el-fill-color-blank)' }"
      :data="formPerms"
      border
      style="width: 100%"
    >
      <ElTableColumn prop="title" show-overflow-tooltip label="表单字段">
        <template #default="scope">
          <span v-if="scope.row.required" style="color: #c75450"> * </span>
          <span>{{ scope.row.title }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="readOnly" label="只读" width="80">
        <template #header>
          <ElRadio label="R" v-model="permSelect" @change="allSelect('R')">只读</ElRadio>
        </template>
        <template #default="scope">
          <ElRadio v-model="scope.row.perm" label="R" :name="scope.row.id" />
        </template>
      </ElTableColumn>
      <ElTableColumn prop="editable" label="可编辑" width="90">
        <template #header>
          <ElRadio label="E" v-model="permSelect" @change="allSelect('E')">可编辑</ElRadio>
        </template>
        <template #default="scope">
          <ElRadio v-model="scope.row.perm" label="E" :name="scope.row.id" />
        </template>
      </ElTableColumn>
      <ElTableColumn prop="hide" label="隐藏" width="80">
        <template #header>
          <ElRadio label="H" v-model="permSelect" @change="allSelect('H')">隐藏</ElRadio>
        </template>
        <template #default="scope">
          <ElRadio v-model="scope.row.perm" label="H" :name="scope.row.id" />
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { ElTable, ElTableColumn, ElRadio } from 'element-plus'
import { store } from '@/views/workflow/process/DefaultNodeProps'

interface FormPerm {
  field: string
  title: string
  perm: 'R' | 'E' | 'H'
  required?: boolean
  name?: string
  type?: string
  value?: any
  hidden?: boolean
  display?: boolean
  info?: string
}

const tempFormData = {
  tableData: [],
  isIndeterminate: false,
  permSelect: '',
  checkStatus: {
    readOnly: true,
    editable: false,
    hide: false
  }
}

const permSelect = ref<string>('')

const formData = computed(
  () => store.design.formItems as Array<{ field: string; title: string; required?: boolean }>
)
const formPerms = computed<FormPerm[]>(() => store.selectedNode.props.formPerms as FormPerm[])

function allSelect(type: 'R' | 'E' | 'H') {
  permSelect.value = type
  formPerms.value.forEach((f) => (f.perm = type))
}

function formPermsLoad() {
  const perms = (store.selectedNode.props?.formPerms as FormPerm[]) || []
  // console.log('load formPerms', formData)
  formData.value.forEach((form) => {
    let isLoad = false
    for (const i in perms) {
      if (perms[i].field === form.field) {
        perms[i].title = form.title
        isLoad = true
        break
      }
    }
    if (!isLoad) {
      perms.push({
        field: form.field,
        title: form.title,
        perm: store.selectedNode.type === 'ROOT' ? 'E' : 'R',
        required: form.required
      })
    }
  })
  store.selectedNode.props.formPerms = perms
}

onMounted(() => {
  formPermsLoad()
})

watch(
  formPerms,
  (newVal) => {
    const set = new Set(newVal.map((f) => f.perm))
    permSelect.value = set.size === 1 ? Array.from(set)[0] : ''
  },
  { deep: true }
)
</script>

<style lang="less" scoped>
:deep(.el-table__row) {
  & > td:first-child {
    .cell {
      text-align: left;
    }
  }
  .cell {
    text-align: center;
  }
  .el-radio__label {
    display: none;
  }
}
</style>
