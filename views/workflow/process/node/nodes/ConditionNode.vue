<template>
  <div :class="{ node: true, 'node-error-state': showError }">
    <div :class="{ 'node-body': true, error: showError }">
      <div class="node-body-left" @click="emit('leftMove')" v-if="level > 1">
        <Icon icon="vi-ep:arrow-left" />
      </div>
      <div class="node-body-main" @click="emit('selected')">
        <div class="node-body-main-header">
          <span class="title">
            <Icon icon="vi-tdesign:bug-report" :size="11" />
            {{ config.name ? config.name : '条件' + level }}
          </span>
          <span class="level">优先级{{ level }}</span>
          <span class="option">
            <ElTooltip effect="dark" content="复制条件" placement="top">
              <Icon icon="vi-ep:copy-document" @click.stop="emit('copy')" :size="18" />
            </ElTooltip>
            <Icon icon="vi-ep:close" @click.stop="emit('delNode')" :size="18" />
          </span>
        </div>
        <div class="node-body-main-content">
          <span class="placeholder" v-if="String(content || '').trim() === ''">{{
            placeholder
          }}</span>
          <Ellipsis hoverTip :row="4" :content="content" v-else />
        </div>
      </div>
      <div class="node-body-right" @click="emit('rightMove')" v-if="level < size">
        <Icon icon="vi-ep:arrow-right" />
      </div>
      <div class="node-error" v-if="showError">
        <ElTooltip effect="dark" :content="errorInfo" placement="top-start">
          <Icon icon="vi-ep:warning-filled" :size="20" />
        </ElTooltip>
      </div>
    </div>
    <div class="node-footer">
      <div class="btn">
        <InsertButton @insertNode3="(type) => emit('insertNode', type)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import InsertButton from '@/views/workflow/process/node/InsertButton.vue'
import Ellipsis from '@/views/workflow/common/Ellipsis.vue'
import ValueType from '@/views/workflow/process/ConditionVarType'

const props = defineProps({
  config: {
    type: Object,
    default: () => {
      return {}
    }
  },
  //索引位置
  level: {
    type: Number,
    default: 1
  },
  //条件数
  size: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['selected', 'copy', 'delNode', 'leftMove', 'rightMove', 'insertNode'])

const placeholder = '请设置条件'
const errorInfo = ref('')
const showError = ref(false)

const content = computed(() => {
  const groups = props.config.props?.groups || []
  const confitions: string[] = []
  groups.forEach((group: any) => {
    const subConditions: string[] = []
    group.conditions.forEach((subCondition: any) => {
      let subConditionStr = ''
      switch (subCondition.valueType) {
        case ValueType.dept:
        case ValueType.user:
          subConditionStr = `${subCondition.title}属于[${String(
            subCondition.value.map((u: any) => u.label)
          ).replaceAll(',', '. ')}]之一`
          break
        case ValueType.number:
          subConditionStr = getNumberConditionContent(subCondition)
          break
        case ValueType.string:
          if (subCondition.compare === 'IN') {
            subConditionStr = `${subCondition.title}包含在[${subCondition.value?.join('. ')}]` //模糊匹配
          } else {
            subConditionStr = `${subCondition.title}为${subCondition.value[0] || ' '}`
          }
          break
      }
      subConditions.push(subConditionStr)
    })
    //根据子条件关系构建描述
    const subConditionsStr = String(subConditions).replaceAll(
      ',',
      subConditions.length > 1
        ? group.groupType === 'AND'
          ? ') 且 ('
          : ') 或 ('
        : group.groupType === 'AND'
          ? ' 且 '
          : ' 或 '
    )
    confitions.push(subConditions.length > 1 ? `(${subConditionsStr})` : subConditionsStr)
  })
  //构建最终描述
  return String(confitions).replaceAll(
    ',',
    props.config.props?.groupsType === 'AND' ? ' 且 ' : ' 或 '
  )
})

function getNumberConditionContent(subCondition: any) {
  switch (subCondition.compare) {
    case 'IN':
      return `${subCondition.title}为[${String(subCondition.value)}]中之一`
    case 'B':
      return `${subCondition.value[0]} < ${subCondition.title} < ${subCondition.value[1]}`
    case 'AB':
      return `${subCondition.value[0]} ≤ ${subCondition.title} < ${subCondition.value[1]}`
    case 'BA':
      return `${subCondition.value[0]} < ${subCondition.title} ≤ ${subCondition.value[1]}`
    case 'ABA':
      return `${subCondition.value[0]} ≤ ${subCondition.title} ≤ ${subCondition.value[1]}`
    case '<=':
      return `${subCondition.title} ≤ ${subCondition.value[0]}`
    case '>=':
      return `${subCondition.title} ≥ ${subCondition.value[0]}`
    default:
      return `${subCondition.title}${subCondition.compare || ''}${subCondition.value[0] || ''}`
  }
}

// 校验数据配置的合法性
function validate() {
  if (props.config.props?.groups && props.config.props.groups?.length > 0) {
    showError.value = false
  } else {
    showError.value = true
    errorInfo.value = '请添加条件，如果为后置条件，则添加空条件组即可'
  }
  return !showError.value
}

defineExpose({ validate })
</script>

<style lang="less" scoped>
.node-error-state {
  .node-body {
    box-shadow: 0px 0px 6px #f56c6c !important;
  }
}

.node {
  padding: 30px 55px 0;

  .node-body {
    cursor: pointer;
    min-height: 80px;
    max-height: 120px;
    position: relative;
    border-radius: 5px;
    background-color: white;
    // box-shadow: 0px 0px 5px 0px #d8d8d8;
    box-shadow: var(--el-box-shadow-lighter);
    padding-bottom: 12px;
    &:hover {
      .node-body-left,
      .node-body-right {
        i {
          display: block !important;
        }
      }

      .node-body-main {
        .level {
          display: none !important;
        }

        .option {
          display: inline-block !important;
        }
      }

      box-shadow: 0px 0px 3px 0px var(--el-color-primary);
    }

    .node-body-left,
    .node-body-right {
      display: flex;
      align-items: center;
      position: absolute;
      height: 100%;

      i {
        display: none;
      }

      &:hover {
        background-color: #ececec;
      }
    }

    .node-body-left {
      left: 0;
    }

    .node-body-right {
      right: 0;
      top: 0;
    }

    .node-body-main {
      //position: absolute;
      width: 188px;
      margin: 0 17px;
      display: inline-block;

      .node-body-main-header {
        padding: 10px 0px 5px;
        font-size: xx-small;
        position: relative;

        .title {
          color: #15bc83;
        }

        .level {
          position: absolute;
          right: 15px;
          color: #888888;
        }

        .option {
          position: absolute;
          right: 0;
          display: none;
          font-size: medium;

          i {
            color: #888888;
            padding: 0 3px;
          }
        }
      }

      .node-body-main-content {
        padding: 6px;
        color: var(--el-color-black);
        font-size: 14px;
        padding-bottom: 16px;

        i {
          position: absolute;
          top: 55%;
          right: 10px;
          font-size: medium;
        }

        .placeholder {
          color: #8c8c8c;
        }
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
      height: 70px;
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
