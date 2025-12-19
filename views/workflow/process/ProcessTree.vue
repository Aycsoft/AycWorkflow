<script lang="ts">
// 导入所有节点组件
import Approval from './node/nodes/ApprovalNode.vue'
import Cc from './node/nodes/CcNode.vue'
import Concurrent from './node/nodes/ConcurrentNode.vue'
import Condition from './node/nodes/ConditionNode.vue'
import Trigger from './node/nodes/TriggerNode.vue'
import Delay from './node/nodes/DelayNode.vue'
import Empty from './node/nodes/EmptyNode.vue'
import Root from './node/nodes/RootNode.vue'
import Node from './node/nodes/Node.vue'
import Transactor from './node/nodes/TransactorNode.vue'
import { h, defineComponent, PropType } from 'vue'
import { ElMessage, ElButton } from 'element-plus'
import { deepCopy } from '@/utils/index'

import DefaultProps from './DefaultNodeProps'
import { store } from './DefaultNodeProps'

// 定义节点类型
interface ProcessNode {
  id: string
  parentId?: string
  name?: string
  type: string
  props?: any
  children?: ProcessNode
  branchs?: ProcessNode[]
}

// 定义组件实例类型
interface ProcessTreeInstance {
  valid: boolean
  nodeMap: Map<string, ProcessNode>
  dom: ProcessNode
  getDomTree: (h: any, node: ProcessNode) => any[]
  toMapping: (node: ProcessNode) => void
  insertCoverLine: (h: any, index: number, doms: any[], branchs: ProcessNode[]) => void
  copyBranch: (node: ProcessNode) => void
  branchMove: (node: ProcessNode, offset: number) => void
  isPrimaryNode: (node: ProcessNode) => boolean
  isBranchNode: (node: ProcessNode) => boolean
  isEmptyNode: (node: ProcessNode) => boolean
  isConditionNode: (node: ProcessNode) => boolean
  isBranchSubNode: (node: ProcessNode) => boolean
  isConcurrentNode: (node: ProcessNode) => boolean
  getRandomId: () => string
  selectNode: (node: ProcessNode) => void
  insertNode: (type: string, parentNode: ProcessNode) => void
  insertApprovalNode: (parentNode: ProcessNode) => void
  insertTransactorNode: (parentNode: ProcessNode) => void
  insertCcNode: (parentNode: ProcessNode) => void
  insertDelayNode: (parentNode: ProcessNode) => void
  insertTriggerNode: (parentNode: ProcessNode) => void
  insertConditionsNode: (parentNode: ProcessNode) => void
  insertConcurrentsNode: (parentNode: ProcessNode) => void
  getBranchEndNode: (conditionNode: ProcessNode) => ProcessNode
  addBranchNode: (node: ProcessNode) => void
  delNode: (node: ProcessNode) => void
  validateProcess: () => void
  validateNode: (node: ProcessNode) => void
  nodeDomUpdate: (node: ProcessNode) => void
  forEachNode: (
    parent: ProcessNode,
    node: ProcessNode,
    callback: (parent: ProcessNode, node: ProcessNode) => void
  ) => void
  validate: (node: ProcessNode) => void
  decodeAppendDom: (h: any, node: ProcessNode, dom: any[], props?: any) => void
}

export default defineComponent({
  name: 'ProcessTree',
  components: {
    Node,
    Root,
    Approval,
    Cc,
    Trigger,
    Concurrent,
    Condition,
    Delay,
    Empty,
    Transactor,
    ElButton
  },
  data(): {
    valid: boolean
    nodeMap: Map<string, ProcessNode>
    dom: ProcessNode
  } {
    return {
      valid: true,
      nodeMap: store.nodeMap as Map<string, ProcessNode>,
      dom: store.design.process as ProcessNode
    }
  },
  computed: {},
  render() {
    // console.log('渲染流程树')
    this.nodeMap.clear()
    const processTrees = this.getDomTree(h, this.dom)
    // 插入末端节点
    processTrees.push(
      h('div', { style: { 'text-align': 'center' } }, [
        h('div', {
          class: { 'process-end': true },
          innerHTML: '流程结束'
        })
      ])
    )
    return h('div', { class: { _root: true }, ref: '_root', key: '1' }, processTrees)
  },
  methods: {
    refreshTree(process) {
      // 重新加载流程数据
      // 如果有接口可在此处重新获取流程数据并赋值
      // 这里只做本地重置
      this.nodeMap.clear()
      store.design.process = process

      this.dom = deepCopy(store.design.process)
      this.$forceUpdate()
    },
    getDomTree(h: any, node: ProcessNode): any[] {
      this.toMapping(node)
      if (this.isPrimaryNode(node)) {
        // 普通业务节点
        const childDoms = this.getDomTree(h, node.children as ProcessNode)
        this.decodeAppendDom(h, node, childDoms)

        return [h('div', { class: { 'primary-node': true } }, childDoms)]
      } else if (this.isBranchNode(node)) {
        let index = 0
        // 遍历分支节点，包含并行及条件节点
        const branchItems = node.branchs!.map((branchNode) => {
          // 处理每个分支内子节点
          this.toMapping(branchNode)
          const childDoms = this.getDomTree(h, branchNode.children as ProcessNode)
          this.decodeAppendDom(h, branchNode, childDoms, {
            level: index + 1,
            size: node.branchs!.length
          })
          // 插入4条横线，遮挡掉条件节点左右半边线条
          this.insertCoverLine(h, index, childDoms, node.branchs!)
          // 遍历子分支尾部分支
          index++
          return h('div', { class: { 'branch-node-item': true } }, childDoms)
        })
        // 插入添加分支/条件的按钮
        branchItems.unshift(
          h('div', { class: { 'add-branch-btn': true } }, [
            h(
              ElButton,
              {
                round: true,
                class: { 'add-branch-btn-el': true },
                onClick: () => this.addBranchNode(node),
                innerHTML: `添加${this.isConditionNode(node) ? '条件' : '分支'}`
              },
              () => []
            )
          ])
        )
        const bchDom = [h('div', { class: { 'branch-node': true } }, branchItems)]
        // 继续遍历分支后的节点
        const afterChildDoms = this.getDomTree(h, node.children as ProcessNode)
        return [h('div', {}, [bchDom, afterChildDoms])]
      } else if (this.isEmptyNode(node)) {
        // 空节点，存在于分支尾部
        const childDoms = this.getDomTree(h, node.children as ProcessNode)
        this.decodeAppendDom(h, node, childDoms)
        return [h('div', { class: { 'empty-node': true } }, childDoms)]
      } else {
        // 遍历到了末端，无子节点
        return []
      }
    },
    // 解码渲染的时候插入dom到同级
    decodeAppendDom(h: any, node: ProcessNode, dom: any[], props: any = {}) {
      props.config = node
      let tep: any
      switch (node.type) {
        case 'ROOT':
          tep = Root
          break
        case 'NODE':
          tep = Node
          break
        case 'APPROVAL':
          tep = Approval
          break
        case 'CC':
          tep = Cc
          break
        case 'TRIGGER':
          tep = Trigger
          break
        case 'CONCURRENT':
          tep = Concurrent
          break
        case 'CONDITION':
          tep = Condition
          break
        case 'DELAY':
          tep = Delay
          break
        case 'TRANSACTOR':
          tep = Transactor
          break
        case 'EMPTY':
          tep = Empty
          break
      }
      dom.unshift(
        h(
          tep,
          {
            ...props,
            ref: node.id,
            key: node.id,
            // 定义事件，插入节点，删除节点，选中节点，复制/移动
            onInsertNode: (type: string) => this.insertNode(type, node),
            onDelNode: () => this.delNode(node),
            onSelected: () => this.selectNode(node),
            onCopy: () => this.copyBranch(node),
            onLeftMove: () => this.branchMove(node, -1),
            onRightMove: () => this.branchMove(node, 1)
          },
          () => []
        )
      )
    },
    // id映射到map，用来向上遍历
    toMapping(node: ProcessNode) {
      if (node && node.id) {
        // console.log("node=> " + node.id + " name:" + node.name + " type:" + node.type)
        this.nodeMap.set(node.id, node)
      }
    },
    insertCoverLine(h: any, index: number, doms: any[], branchs: ProcessNode[]) {
      if (index === 0) {
        // 最左侧分支
        doms.unshift(h('div', { class: { 'line-top-left': true } }, []))
        doms.unshift(h('div', { class: { 'line-bot-left': true } }, []))
      } else if (index === branchs.length - 1) {
        // 最右侧分支
        doms.unshift(h('div', { class: { 'line-top-right': true } }, []))
        doms.unshift(h('div', { class: { 'line-bot-right': true } }, []))
      }
    },
    copyBranch(node: ProcessNode) {
      const parentNode = this.nodeMap.get(node.parentId as string) as ProcessNode
      const branchNode = deepCopy(node)
      branchNode.name = branchNode.name + '-copy'
      this.forEachNode(parentNode, branchNode, (parent, node) => {
        const id = this.getRandomId()
        console.log(node, '新id =>' + id, '老nodeId:' + node.id)
        node.id = id
        node.parentId = parent.id
      })
      parentNode.branchs!.splice(parentNode.branchs!.indexOf(node), 0, branchNode)
      this.$forceUpdate()
    },
    branchMove(node: ProcessNode, offset: number) {
      const parentNode = this.nodeMap.get(node.parentId as string) as ProcessNode
      const index = parentNode.branchs!.indexOf(node)
      const branch = parentNode.branchs![index + offset]
      parentNode.branchs![index + offset] = parentNode.branchs![index]
      parentNode.branchs![index] = branch
      this.$forceUpdate()
    },
    // 判断是否为主要业务节点
    isPrimaryNode(node: ProcessNode): boolean {
      return (
        node &&
        (node.type === 'ROOT' ||
          node.type === 'APPROVAL' ||
          node.type === 'CC' ||
          node.type === 'DELAY' ||
          node.type === 'TRIGGER' ||
          node.type === 'TRANSACTOR')
      )
    },
    isBranchNode(node: ProcessNode): boolean {
      return node && (node.type === 'CONDITIONS' || node.type === 'CONCURRENTS')
    },
    isEmptyNode(node: ProcessNode): boolean {
      return node && node.type === 'EMPTY'
    },
    // 是分支节点
    isConditionNode(node: ProcessNode): boolean {
      return node.type === 'CONDITIONS'
    },
    // 是分支节点
    isBranchSubNode(node: ProcessNode): boolean {
      return node && (node.type === 'CONDITION' || node.type === 'CONCURRENT')
    },
    isConcurrentNode(node: ProcessNode): boolean {
      return node.type === 'CONCURRENTS'
    },
    getRandomId(): string {
      return `node_${new Date().getTime().toString().substring(5)}${Math.round(
        Math.random() * 9000 + 1000
      )}`
    },
    // 选中一个节点
    selectNode(node: ProcessNode) {
      // console.warn(node)
      store.selectedNode = node
      this.$emit('selectedNode', node)
    },
    // 处理节点插入逻辑
    insertNode(type: string, parentNode: ProcessNode) {
      ;(this.$refs['_root'] as HTMLElement).click()
      // 缓存一下后面的节点
      const afterNode = parentNode.children
      // 插入新节点
      parentNode.children = {
        id: this.getRandomId(),
        parentId: parentNode.id,
        props: {},
        type: type
      } as ProcessNode
      switch (type) {
        case 'APPROVAL':
          this.insertApprovalNode(parentNode)
          break
        case 'CC':
          this.insertCcNode(parentNode)
          break
        case 'DELAY':
          this.insertDelayNode(parentNode)
          break
        case 'TRIGGER':
          this.insertTriggerNode(parentNode)
          break
        case 'CONDITIONS':
          this.insertConditionsNode(parentNode)
          break
        case 'CONCURRENTS':
          this.insertConcurrentsNode(parentNode)
          break
        case 'TRANSACTOR':
          this.insertTransactorNode(parentNode)
          break
        default:
          break
      }
      // 拼接后续节点
      if (this.isBranchNode({ type: type } as ProcessNode)) {
        ;(parentNode.children as ProcessNode).children!.children = afterNode
      } else {
        ;(parentNode.children as ProcessNode).children = afterNode
      }
    },
    insertApprovalNode(parentNode: ProcessNode) {
      parentNode.children!.name = '审批人'
      parentNode.children!.props = deepCopy(DefaultProps.APPROVAL_PROPS)
    },
    insertCcNode(parentNode: ProcessNode) {
      parentNode.children!.name = '抄送人'
      parentNode.children!.props = deepCopy(DefaultProps.CC_PROPS)
    },
    insertDelayNode(parentNode: ProcessNode) {
      parentNode.children!.name = '延时处理'
      parentNode.children!.props = deepCopy(DefaultProps.DELAY_PROPS)
    },
    insertTriggerNode(parentNode: ProcessNode) {
      parentNode.children!.name = '触发器'
      parentNode.children!.props = deepCopy(DefaultProps.TRIGGER_PROPS)
    },
    insertTransactorNode(parentNode: ProcessNode) {
      parentNode.children!.name = '办理人'
      parentNode.children!.props = deepCopy(DefaultProps.TRANSACTOR_PROPS)
    },
    insertConditionsNode(parentNode: ProcessNode) {
      parentNode.children!.name = '条件分支'
      parentNode.children!.children = {
        id: this.getRandomId(),
        parentId: parentNode.children!.id,
        type: 'EMPTY'
      } as ProcessNode

      parentNode.children!.branchs = [
        {
          id: this.getRandomId(),
          parentId: parentNode.children!.id,
          type: 'CONDITION',
          props: deepCopy(DefaultProps.CONDITION_PROPS),
          name: '条件1'
        } as ProcessNode,
        {
          id: this.getRandomId(),
          parentId: parentNode.children!.id,
          type: 'CONDITION',
          props: deepCopy(DefaultProps.CONDITION_PROPS),
          name: '条件2'
        } as ProcessNode
      ]
    },
    insertConcurrentsNode(parentNode: ProcessNode) {
      parentNode.children!.name = '并行分支'
      parentNode.children!.children = {
        id: this.getRandomId(),
        parentId: parentNode.children!.id,
        type: 'EMPTY'
      } as ProcessNode
      parentNode.children!.branchs = [
        {
          id: this.getRandomId(),
          parentId: parentNode.children!.id,
          type: 'CONCURRENT',
          props: {},
          name: '分支1'
        } as ProcessNode,
        {
          id: this.getRandomId(),
          parentId: parentNode.children!.id,
          type: 'CONCURRENT',
          props: {},
          name: '分支2'
        } as ProcessNode
      ]
    },
    getBranchEndNode(conditionNode: ProcessNode): ProcessNode {
      if (!conditionNode.children || !conditionNode.children.id) {
        return conditionNode
      }
      return this.getBranchEndNode(conditionNode.children)
    },
    addBranchNode(node: ProcessNode) {
      if (node.branchs!.length < 8) {
        node.branchs!.push({
          id: this.getRandomId(),
          parentId: node.id,
          name: (this.isConditionNode(node) ? '条件' : '分支') + (node.branchs!.length + 1),
          props: this.isConditionNode(node) ? deepCopy(DefaultProps.CONDITION_PROPS) : {},
          type: this.isConditionNode(node) ? 'CONDITION' : 'CONCURRENT',
          children: {}
        } as ProcessNode)
        this.$forceUpdate()
      } else {
        ElMessage({
          showClose: true,
          message: '最多只能添加 8 项',
          type: 'warning'
        })
      }
    },
    // 删除当前节点
    delNode(node: ProcessNode) {
      console.log('删除节点', node)
      // 获取该节点的父节点
      const parentNode = this.nodeMap.get(node.parentId as string) as ProcessNode
      if (parentNode) {
        // 判断该节点的父节点是不是分支节点
        if (this.isBranchNode(parentNode)) {
          // 移除该分支
          parentNode.branchs!.splice(parentNode.branchs!.indexOf(node), 1)
          // 处理只剩1个分支的情况
          if (parentNode.branchs!.length < 2) {
            // 获取条件组的父节点
            const ppNode = this.nodeMap.get(parentNode.parentId as string) as ProcessNode
            // 判断唯一分支是否存在业务节点
            if (parentNode.branchs![0].children && parentNode.branchs![0].children.id) {
              // 将剩下的唯一分支头部合并到主干
              ppNode.children = parentNode.branchs![0].children
              ppNode.children!.parentId = ppNode.id
              // 搜索唯一分支末端最后一个节点
              const endNode = this.getBranchEndNode(parentNode.branchs![0])
              // 后续节点进行拼接, 这里要取EMPTY后的节点
              endNode.children = parentNode.children!.children
              if (endNode.children && endNode.children.id) {
                endNode.children.parentId = endNode.id
              }
            } else {
              // 直接合并分支后面的节点，这里要取EMPTY后的节点
              ppNode.children = parentNode.children!.children
              if (ppNode.children && ppNode.children.id) {
                ppNode.children.parentId = ppNode.id
              }
            }
          }
        } else {
          // 不是的话就直接删除
          if (node.children && node.children.id) {
            node.children.parentId = parentNode.id
          }
          parentNode.children = node.children
        }
        this.$forceUpdate()
      } else {
        ElMessage({
          showClose: true,
          message: '出现错误，找不到上级节点',
          type: 'warning'
        })
      }
    },
    validateProcess() {
      this.valid = true
      this.validate(this.dom)
      if (!this.valid) {
        ElMessage({
          showClose: true,
          message: '请完善流程信息，根据提示完成流程节点设置！',
          type: 'error'
        })
      }
      return this.valid
    },
    validateNode(node: ProcessNode) {
      if ((this.$refs[node.id] as any).validate) {
        // 只要有一个节点校验失败，整体valid就为false
        if (!(this.$refs[node.id] as any).validate()) {
          console.log('节点校验失败', node)
          this.valid = false
        }
      }
    },
    // 更新指定节点的dom
    nodeDomUpdate(node: ProcessNode) {
      ;(this.$refs[node.id] as any).$forceUpdate()
    },
    // 给定一个起始节点，遍历内部所有节点
    forEachNode(
      parent: ProcessNode,
      node: ProcessNode,
      callback: (parent: ProcessNode, node: ProcessNode) => void
    ) {
      if (this.isBranchNode(node)) {
        callback(parent, node)
        this.forEachNode(node, node.children as ProcessNode, callback)
        node.branchs!.map((branchNode) => {
          callback(node, branchNode)
          this.forEachNode(branchNode, branchNode.children as ProcessNode, callback)
        })
      } else if (this.isPrimaryNode(node) || this.isEmptyNode(node) || this.isBranchSubNode(node)) {
        callback(parent, node)
        this.forEachNode(node, node.children as ProcessNode, callback)
      }
    },
    // 校验所有节点设置
    validate(node: ProcessNode) {
      if (this.isPrimaryNode(node)) {
        this.validateNode(node)
        this.validate(node.children as ProcessNode)
      } else if (this.isBranchNode(node)) {
        // 校验每个分支
        node.branchs!.map((branchNode) => {
          // 校验条件节点
          this.validateNode(branchNode)
          // 校验条件节点后面的节点
          this.validate(branchNode.children as ProcessNode)
        })
        this.validate(node.children as ProcessNode)
      } else if (this.isEmptyNode(node)) {
        this.validate(node.children as ProcessNode)
      }
    }
  },
  watch: {}
})
</script>

<style lang="less" scoped>
._root {
  margin: 0 auto;
}
.process-end {
  width: 80px;
  margin: 0 auto;
  margin-bottom: 20px;
  border-radius: 15px;
  padding: 5px 10px;
  font-size: small;
  color: #747474;
  background-color: #f2f2f2;
  box-shadow: 0 0 10px 0 #bcbcbc;
}
.primary-node {
  display: flex;
  align-items: center;
  flex-direction: column;
}
.branch-node {
  display: flex;
  justify-content: center;
  /*border-top: 2px solid #cccccc;
  border-bottom: 2px solid #cccccc;*/
}
.branch-node-item {
  position: relative;
  display: flex;
  // background: var(--el-fill-color-light);
  flex-direction: column;
  align-items: center;
  border-top: 2px solid var(--el-border-color);
  border-bottom: 2px solid var(--el-border-color);
  &:before {
    content: '';
    position: absolute;
    top: 0;
    left: calc(50% - 1px);
    margin: auto;
    width: 2px;
    height: 100%;
    background-color: var(--el-border-color);
  }
  .line-top-left,
  .line-top-right,
  .line-bot-left,
  .line-bot-right {
    position: absolute;
    width: 50%;
    height: 4px;
    background-color: var(--app-content-bg-color);
  }
  .line-top-left {
    top: -2px;
    left: -1px;
  }
  .line-top-right {
    top: -2px;
    right: -1px;
  }
  .line-bot-left {
    bottom: -2px;
    left: -1px;
  }
  .line-bot-right {
    bottom: -2px;
    right: -1px;
  }
}

:deep(.add-branch-btn) {
  position: absolute;
  width: 80px;
  .add-branch-btn-el {
    z-index: 999;
    position: absolute;
    top: -15px;
  }
}

.empty-node {
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
}
</style>
