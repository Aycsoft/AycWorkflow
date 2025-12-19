
// 流程节点实例文件表
export interface WorkflowNodeInstanceFileInfo {
      // 主键ID
      Id?: string
      // 节点实例ID
      NodeInstanceId?: string
      // 上传人ID
      UserId?: string
      // 上传附件ID
      FileId?: string
      // 上传时间
      CreateTime?: string
}
 
// 流程节点实例文件表参数
export interface WorkflowNodeInstanceFileRequestParam extends PageRequestParam {
      // 主键ID
      Id?: string
      // 节点实例ID
      NodeInstanceId?: string
      // 上传人ID
      UserId?: string
      // 上传附件ID
      FileId?: string
      // 上传时间
      CreateTime?: string
}