import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/prdCutting/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/prdCutting/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(data) {
  return request({
    url: '/api.admin/v1/prdCutting/removeByIds',
    method: 'delete',
    data
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/prdCutting/update',
    method: 'put',
    data
  })
}

export function page(params, data) {
  return request({
    url: '/api.admin/v1/prdCutting/page',
    method: 'post',
    params,
    data
  })
}

export function exportPrdCutting(data) {
  return request({
    url: '/api.admin/v1/prdCutting/exportPrdCutting',
    method: 'post',
    responseType: 'blob',
    data:data
  })
}

export function listSum(data) {
  return request({
    url: '/api.admin/v1/prdCutting/listSum',
    method: 'post',
    data
  })
}



export function detail(id) {
  return request({
    url: '/api.admin/v1/prdCutting/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: '/api.admin/v1/prdCutting/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(data) {
  return request({
    url: '/api.admin/v1/prdCutting/batchSubmitByIds',
    method: 'put',
    data
  })
}

export function doAction(data) {
  return request({
    url: '/api.admin/v1/prdCutting/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: '/api.admin/v1/prdCutting/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: '/api.admin/v1/prdCutting/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(data) {
  return request({
    url: '/api.admin/v1/prdCutting/batchUnAuditByIds',
    method: 'put',
    data
  })
}
/** 获取源单信息 */
export function getSrcData(srcId) {
  return request({
    url: '/api.admin/v1/prdCutting/getSrcData/' + srcId,
    method: 'get'
  })
}
/** 根据裁床单id获取工票信息明细详细信息 */
export function listTicketItemDetailByCuttingId(cuttingId) {
  return request({
    url: '/api.admin/v1/prdCutting/listTicketItemDetailByCuttingId/' + cuttingId,
    method: 'get'
  })
}
/** 本单上数数据 */
export function listReportByCuttingId(params) {
  return request({
    url: '/api.admin/v1/prdCutting/listReportByCuttingId',
    method: 'get',
    params
  })
}
/** 批量改菲 */
export function batchUpdateTicketItemQty(data) {
  return request({
    url: '/api.admin/v1/prdCutting/batchUpdateTicketItemQty',
    method: 'post',
    data: data
  })
}


/**
 * 分页查询生产进度
 * @param {*} params 
 * @returns 
 */
export function pageProductionSchedule(params) {
  return request({
    url: '/api.admin/v1/prdCutting/pageProductionSchedule',
    method: 'get',
    params
  })
}


export function exportProductionSchedule(data) {
  return request({
    url: '/api.admin/v1/prdCutting/exportProductionSchedule',
    method: 'post',
    responseType: 'blob',
    data:data
  })
}