<template>
  <div>
    <ElForm label-position="top" label-width="90px">
      <ElFormItem label="选择触发的动作" prop="text" class="user-type">
        <ElRadioGroup v-model="config.type">
          <ElRadio label="WEBHOOK">发送网络请求</ElRadio>
          <ElRadio label="EMAIL">发送邮件</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <div v-if="config.type === 'WEBHOOK'">
        <ElFormItem label="请求地址" prop="text">
          <ElInput placeholder="请输入URL地址" v-model="config.http.url">
            <template #prepend>
              <ElSelect v-model="config.http.method" style="width: 85px" placeholder="URL">
                <ElOption label="GET" value="GET" />
                <ElOption label="POST" value="POST" />
                <ElOption label="PUT" value="PUT" />
                <ElOption label="DELETE" value="DELETE" />
              </ElSelect>
            </template>
          </ElInput>
        </ElFormItem>
        <ElFormItem label="Header请求头" prop="text">
          <template #label>
            <span style="margin-right: 10px">Header请求头</span>
            <ElButton text type="primary" @click="addItem(config.http.headers)"> + 添加</ElButton>
          </template>
          <div v-for="(header, index) in config.http.headers" :key="header.name">
            -
            <ElInput placeholder="参数名" style="width: 100px" v-model="header.name" />
            <ElRadioGroup style="margin: 0 5px; vertical-align: middle" v-model="header.isField">
              <ElRadioButton :label="true">表单</ElRadioButton>
              <ElRadioButton :label="false">固定</ElRadioButton>
            </ElRadioGroup>
            <ElSelect
              v-if="header.isField"
              style="width: 180px"
              v-model="header.value"
              placeholder="请选择表单字段"
            >
              <ElOption
                v-for="form in forms"
                :key="form.field"
                :label="form.title"
                :value="form.field"
              />
            </ElSelect>
            <ElInput
              v-else
              placeholder="请设置字段值"
              v-model="header.value"
              style="width: 180px"
            />
            <Icon
              icon="vi-ep:delete"
              @click="delItem(config.http.headers, index)"
              style="margin-left: 5px; color: #c75450; cursor: pointer"
            />
          </div>
        </ElFormItem>
        <ElFormItem label="Header请求参数" prop="text">
          <template #label>
            <span style="margin-right: 10px">Header请求参数 </span>
            <ElButton
              style="margin-right: 20px"
              text
              type="primary"
              @click="addItem(config.http.params)"
            >
              + 添加
            </ElButton>
            <span>参数类型 - </span>
            <ElRadioGroup
              style="margin: 0 5px; vertical-align: middle"
              v-model="config.http.contentType"
            >
              <ElRadioButton label="JSON">json</ElRadioButton>
              <ElRadioButton label="FORM">form</ElRadioButton>
            </ElRadioGroup>
          </template>
          <div v-for="(param, index) in config.http.params" :key="param.name">
            -
            <ElInput placeholder="参数名" style="width: 100px" v-model="param.name" />
            <ElRadioGroup style="margin: 0 5px; vertical-align: middle" v-model="param.isField">
              <ElRadioButton :label="true">表单</ElRadioButton>
              <ElRadioButton :label="false">固定</ElRadioButton>
            </ElRadioGroup>
            <ElSelect
              v-if="param.isField"
              style="width: 180px"
              v-model="param.value"
              placeholder="请选择表单字段"
            >
              <ElOption
                v-for="form in forms"
                :key="form.field"
                :label="form.title"
                :value="form.field"
              />
            </ElSelect>
            <ElInput v-else placeholder="请设置字段值" v-model="param.value" style="width: 180px" />
            <Icon
              icon="vi-ep:delete"
              @click="delItem(config.http.params, index)"
              style="margin-left: 5px; color: #c75450; cursor: pointer"
            />
          </div>
        </ElFormItem>
        <ElFormItem label="请求结果处理" prop="text">
          <template #label>
            <div>
              <span>请求结果处理</span>
              <span style="margin-left: 20px">自定义脚本: </span>
              <ElSwitch v-model="config.http.handlerByScript" />
            </div>
          </template>
          <span class="item-desc" v-if="config.http.handlerByScript">
            👉 返回值为 ture 则流程通过，为 false 则流程将被驳回
            <div>
              支持函数
              <span style="color: dodgerblue"
                >setFormByName(
                <span style="color: #939494">'表单字段名', '表单字段值'</span>
                )</span
              >
              可改表单数据
            </div>
          </span>
          <span class="item-desc" v-else>👉 无论请求结果如何，均通过</span>
          <div v-if="config.http.handlerByScript">
            <div>
              <span>请求成功😀：</span>
              <ElInput type="textarea" v-model="config.http.success" :rows="3" />
            </div>
            <div>
              <span>请求失败😥：</span>
              <ElInput type="textarea" v-model="config.http.fail" :rows="3" />
            </div>
          </div>
        </ElFormItem>
      </div>
      <div v-else-if="config.type === 'EMAIL'">
        <ElFormItem label="邮件主题" prop="text">
          <ElInput placeholder="请输入邮件主题" v-model="config.email.subject" />
        </ElFormItem>
        <ElFormItem label="收件方" prop="text">
          <ElSelect
            style="width: 100%"
            v-model="config.email.to"
            filterable
            multiple
            allow-create
            default-first-option
            placeholder="请输入收件人"
          >
            <ElOption v-for="item in config.email.to" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="邮件正文" prop="text">
          <ElInput
            type="textarea"
            v-model="config.email.content"
            :rows="4"
            placeholder="邮件内容，支持变量提取表单数据 ${表单字段名} "
          />
        </ElFormItem>
      </div>
    </ElForm>
  </div>
</template>

<script setup lang="ts">
import {
  ElForm,
  ElFormItem,
  ElRadioGroup,
  ElRadio,
  ElInput,
  ElSelect,
  ElOption,
  ElButton,
  ElRadioButton,
  ElSwitch
} from 'element-plus'
import { store } from '@/views/workflow/process/DefaultNodeProps'
import { computed } from 'vue'

const props = defineProps<{
  config: any
}>()

const cmOptions = {
  tabSize: 4, // tab
  indentUnit: 4,
  styleActiveLine: true, // 高亮选中行
  lineNumbers: true, // 显示行号
  styleSelectedText: true,
  line: true,
  foldGutter: true, // 块槽
  gutters: ['CodeMirror-linenumbers', 'lock', 'warn'],
  highlightSelectionMatches: { showToken: /w/, annotateScrollbar: true }, // 可以启用该选项来突出显示当前选中的内容的所有实例
  mode: 'javascript',
  // hint.js options
  hintOptions: {
    // 当匹配只有一项的时候是否自动补全
    completeSingle: false
  },
  // 快捷键 可提供三种模式 sublime、emacs、vim
  keyMap: 'sublime',
  matchBrackets: true,
  showCursorWhenSelecting: false,
  // scrollbarStyle:null,
  // readOnly:true,  //是否只读
  theme: 'material', // 主题 material
  extraKeys: { Ctrl: 'autocomplete' }, // 可以用于为编辑器指定额外的键绑定，以及keyMap定义的键绑定
  lastLineBefore: 0
}

const forms = computed(() => store.design.formItems || []) as any

function addItem(items: Array<any>) {
  if (
    items.length > 0 &&
    (items[items.length - 1].name.trim() === '' || items[items.length - 1].value.trim() === '')
  ) {
    // @ts-ignore
    window.$message?.warning?.('请完善之前项后在添加')
    return
  }
  items.push({ name: '', value: '', isField: true })
}

function delItem(items: Array<any>, index: number) {
  items.splice(index, 1)
}
</script>

<style lang="less" scoped>
.item-desc {
  color: #939494;
}
</style>
