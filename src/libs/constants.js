const billStatus = {
  A: '0',
  B: '1',
  C: '2',
  D: '3'
}

const action = {
  ADD: 'add',                       // 新增
  SAVE: 'save',                     // 保存
  EDIT: 'edit',                     // 修改
  STARTEDIT: 'startEdit',           // 开始修改
  SUBMIT: 'submit',                 // 提交
  UNSUBMIT: 'unSubmit',             // 撤销
  AUDIT: 'audit',                   // 审核
  UNAUDIT: 'unAudit',               // 反审核
  EXIT: 'exit',                     // 退出
  APPROVAL: 'approval',             // 审批
  REJECT: 'reject',                 // 驳回
  MORE: 'more',                     // 更多查询
  REFRESH: 'refresh',               // 刷新
  DELETE: 'delete',                 // 删除
  DISABLE: 'disable',               // 禁用
  ENABLE: 'enable',                 // 启用
  RELEASE: 'release',               // 投放
  PROCESSCHAIN: 'processChain',     // 审批流查询
  CHECKUP: 'checkUp',               // 上查
  CHECKDOWN: 'checkDown'            // 下查
}

const releaseType = {
  A: '采购申请类',
  B: '生产订单类',
  C: '委外订单类'
}

const releaseBillType = {
  A: '标准采购申请单',
  B: '直接入库',
  C: '汇报入库',
  D: '工序汇报入库'
}

export default {
  billStatus, // 单据类型
  action, // 操作
  releaseType, //投放类型
  releaseBillType,//投放单据类型
}
