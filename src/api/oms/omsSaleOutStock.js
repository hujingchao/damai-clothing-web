import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/removeByIds',
    method: 'delete',
    data
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/update',
    method: 'put',
    data
  })
}

export function page(params) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/page',
    method: 'get',
    params
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/batchSubmitByIds',
    method: 'put',
    data
  })
}

export function doAction(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/batchUnAuditByIds',
    method: 'put',
    data
  })
}
/** 获取源单信息 */
export function getSrcData(srcId) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/getSrcData/' + srcId,
    method: 'get'
  })
}

export function getOutStockSummary(params) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/getOutStockSummary',
    method: 'get',
    params
  })
}

export function exportOutStockSummary(data) {
  return request({
    url: '/api.admin/v1/omsSaleOutStock/exportOutStockSummary',
    method: 'post',
    responseType: 'blob',
    data:data
  })
}