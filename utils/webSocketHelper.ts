import router from '@/router'
import NetcoreWebsocket from '@/utils/netcoreWebsocket'
import {
  getInstanceStatusText,
  getInstanceStatusType,
  getNextApproverInfo,
  getNotificationStatusText,
  getNotificationStatusType
} from '@/views/workflow/workflowInstance/utils/workflowHelper'
// 不直接 import 页面实例（无法调用组件实例方法）
// import workflowinstance from '@/views/workflow/workflowInstance/index.vue'
import {
  ElAvatar,
  ElCollapse,
  ElCollapseItem,
  ElNotification,
  ElProgress,
  ElTag
} from 'element-plus'
import { h } from 'vue' // <-- 新增
import { formatToDateTime, getTimeAgoAccurate } from './dateUtil'
import defaultAvatar from '@/assets/imgs/avatar.jpg'
import { BaseButton } from '@/components/Button'
import { advancedTextParser } from '.'
import eventBus from '@/utils/eventBus'
import { UserAvatar } from '@/components/UserAvatar'

class WebSocketHelper {
  websocket
  _isStarting
  _parentHandler
  _waitToFinishCount
  constructor() {
    this.websocket = null
    this._isStarting = false
    this._parentHandler = null

    this._waitToFinishCount = 0
  }
  start(_this) {
    this._parentHandler = _this
    if (this._isStarting) return
    this._isStarting = true // <-- fix: 标记已启动，防止重复调用

    this.websocket = new NetcoreWebsocket(this.websocketHandle.bind(this))
    this.websocket.startWebSocket()
  }
  addProcessingWait() {
    this._waitToFinishCount++
  }
  /**
   * 转换开始后开启WebSocket，结束关闭
   * @static
   * @param
   * @memberof
   */
  websocketHandle(result) {
    const obj = JSON.parse(result)
    console.log('WebSocket收到消息:', obj.content)
    if (obj?.content?.message?.type === 'showProgress') {
      this.notificationProgressInstanceMessage(obj?.content)
    } else this.notificationInstanceMessage(obj?.content)
    // 使用 VNode 渲染按钮，避免 dangerouslyUseHTMLString 与全局 this 问题
  }
  close() {
    this._isStarting = false
    if (!this.websocket) return
    this.websocket.close()
  }
  handleButtonClick(instanceId) {
    // 用路由 query 传递 instanceId，页面收到后自动打开详情弹窗
    router
      .push({
        path: '/oaApproval/workflowInstance',
        // params: { id: instanceId },
        query: { openInstanceId: instanceId, defaultActiveTab: 1 }
      })
      .catch(() => {})
  }
  notificationInstanceMessage = (content) => {
    const title = content.message.title
    const status = content.message.status
    const instance = content.instance
    const notification = ElNotification({
      title: title,
      message: h('div', { class: 'workflow-notification' }, [
        h('div', { class: '' }, [
          // 标题和状态行
          h('div', { class: 'notification-header' }, [
            // h('span', { class: 'workflow-tips' }),
            h('span', { class: 'workflow-title' }, instance.Title || '未命名流程'),
            h(
              ElTag,
              {
                type: getNotificationStatusType(status),
                size: 'small'
              },
              () => getNotificationStatusText(status)
            )
          ]),
          // 时间信息
          h('div', { class: 'time-info' }, [
            h('i', { class: 'el-icon-time' }),
            // formatToDateTime(instance.CreateTime)
            h('span', getTimeAgoAccurate(instance.CreateTime) + ' 发起')
          ]),
          // 发起人信息
          h('div', { class: 'user-info' }, [
            h(UserAvatar, {
              size: 24,
              radius: 4,
              data: {
                avatar: instance.InitiatorAvatar,
                sex: instance.InitiatorSex,
                name: instance.InitiatorName
              }
              // src: instance.InitiatorAvatar || defaultAvatar
            }),
            h('div', { class: 'user-details' }, [
              h('span', { class: 'user-name' }, instance.InitiatorName || '未知用户'),
              h('span', { class: 'user-dept' }, ' / ' + instance.InitiatorDept || '未知部门')
            ])
          ])
        ]),

        // 表单描述 - 使用折叠面板
        h(
          ElCollapse,
          {
            modelValue: [], // 默认全部收起，空数组表示没有展开的面板
            class: 'summary-collapse'
          },
          {
            default: () => [
              h(
                ElCollapseItem,
                {
                  title: '表单摘要',
                  name: 'summary'
                },
                {
                  default: () =>
                    h(
                      'div',
                      { class: 'summary-content' },
                      advancedTextParser(instance.Summary).map((text, index) =>
                        h(
                          'div',
                          {
                            class: 'summary-item',
                            key: index
                          },
                          [
                            h('span', { class: 'desc-title' }, text.title + '：'),
                            h('span', { class: 'desc-value' }, text.value)
                          ]
                        )
                      )
                    )
                }
              )
            ]
          }
        ),
        // h(
        //   'div',
        //   { class: 'status-description' },
        //   advancedTextParser(instance.Summary).map((text) => {
        //     return h('div', [
        //       h('span', { class: 'desc-title' }, text.title + '：'),
        //       h('span', { class: 'desc-value' }, text.value)
        //     ])
        //   })
        // ),

        // 操作按钮
        h('div', { class: 'action-buttons' }, [
          h(
            BaseButton,
            {
              onClick: () => notification.close()
            },
            () => '我知道了'
          ),
          h(
            BaseButton,
            {
              type: 'primary',
              onClick: () => {
                this.handleButtonClick(instance.Id)
                notification.close()
              }
            },
            () => '立即查看'
          )
        ])
      ]),
      duration: 0,
      customClass: 'workflow-notification-wrapper',
      type: getNotificationStatusType(status, 2),
      // offset: 80,
      // position: 'top-right',
      position: 'bottom-right'
    })

    //刷新次数
    eventBus.emit('refresh-todo')
  }

  // webSocketHelper.ts 中的 notificationProgressInstanceMessage 方法实现
  notificationProgressInstanceMessage = (content: any) => {
    const message = content.message
    eventBus.emit('load-ship-label', message)
  }
}

export default new WebSocketHelper()
