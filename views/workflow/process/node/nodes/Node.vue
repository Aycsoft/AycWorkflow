<template>
  <div
    :class="{
      node: true,
      root: isRoot || !show,
      'node-error-state': showError
    }"
  >
    <div v-if="show" @click="emit('selected')" :class="{ 'node-body': true, error: showError }">
      <div>
        <div class="node-body-header" :style="{ 'background-color': headerBgc }">
          <Icon
            v-if="headerIcon"
            :icon="headerIcon"
            style="margin-right: 5px; vertical-align: top; margin-top: 2px"
            :size="13"
          />
          <span>{{ title }}</span>
          <Icon
            class="el-icon-close"
            v-if="!isRoot"
            style="float: right"
            @click.stop="emit('delNode')"
            icon="vi-ep:close"
          />
        </div>
        <div class="node-body-content">
          <i :class="leftIcon" v-if="leftIcon"></i>
          <span class="placeholder" v-if="String(content || '').trim() === ''">
            {{ placeholder }}
          </span>
          <Ellipsis :row="3" :content="content" v-else />
          <Icon icon="vi-ep:arrow-right" />
        </div>
        <div class="node-error" v-if="showError">
          <ElTooltip effect="dark" :content="errorInfo" placement="top-start">
            <Icon icon="vi-ep:warning-filled" :size="20" />
          </ElTooltip>
        </div>
      </div>
    </div>
    <div class="node-footer">
      <div class="btn">
        <InsertButton @insertNode3="(type) => emit('insertNode2', type)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Ellipsis from '@/views/workflow/common/Ellipsis.vue'
import InsertButton from '@/views/workflow/process/node/InsertButton.vue'
import { ElTooltip } from 'element-plus'

const props = defineProps({
  //是否为根节点
  isRoot: {
    type: Boolean,
    default: false
  },
  //是否显示节点体
  show: {
    type: Boolean,
    default: true
  },
  //节点内容区域文字
  content: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: '标题'
  },
  placeholder: {
    type: String,
    default: '请设置'
  },
  //节点体左侧图标
  leftIcon: {
    type: String,
    default: undefined
  },
  //头部图标
  headerIcon: {
    type: String,
    default: ''
  },
  //头部背景色
  headerBgc: {
    type: String,
    default: '#576a95'
  },
  //是否显示错误状态
  showError: {
    type: Boolean,
    default: false
  },
  errorInfo: {
    type: String,
    default: '无信息'
  }
})

const emit = defineEmits(['selected', 'delNode', 'insertNode2'])
</script>

<style lang="less" scoped>
.root {
  &:before {
    display: none !important;
  }
}
.node-error-state {
  .node-body {
    box-shadow: 0px 0px 5px 0px #f56c6c !important;
  }
}
.node {
  padding: 0 50px;
  min-width: 220px;
  position: relative;
  &:before {
    content: '';
    position: absolute;
    top: -12px;
    left: 50%;
    -webkit-transform: translateX(-50%);
    transform: translateX(-50%);
    width: 0;
    border-style: solid;
    border-width: 8px 6px 4px;
    border-color: #cacaca transparent transparent;
    background: #f5f5f7;
  }
  .node-body {
    cursor: pointer;
    max-height: 120px;
    position: relative;
    border-radius: 5px;
    background-color: white;
    // box-shadow: 0px 0px 5px 0px #d8d8d8;
    box-shadow: var(--el-box-shadow-lighter);
    width: 220px;
    &:hover {
      box-shadow: 0px 0px 3px 0px var(--el-color-primary);
      .node-body-header {
        .el-icon-close {
          display: inline;
          font-size: medium;
        }
      }
    }
    .node-body-header {
      border-top-left-radius: 5px;
      border-top-right-radius: 5px;
      padding: 5px 10px;
      color: white;
      font-size: xx-small;
      .el-icon-close {
        display: none;
      }
    }
    .node-body-content {
      padding: 14px;
      color: #656363;
      font-size: 13px;
      padding-right: 26px;
      i {
        position: absolute;
        top: 55%;
        right: 5px;
        font-size: medium;
      }
      .placeholder {
        color: #8c8c8c;
      }
    }
    .node-error {
      position: absolute;
      right: -30px;
      top: 20px;
      font-size: 25px;
      color: #f56c6c;
    }
  }

  .node-footer {
    position: relative;
    .btn {
      width: 100%;
      display: flex;
      padding: 20px 0 32px;
      justify-content: center;
    }
    :deep(.el-button) {
      height: 32px;
    }
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: -1;
      margin: auto;
      width: 2px;
      height: 100%;
      background-color: var(--el-border-color);
    }
  }
}
</style>
