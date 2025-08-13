import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'PrdMo/page',
    method: 'get',
    params: params
  })
}

export function getPageSummaryData(params) {
  return request({
    url: 'PrdMo/getPageSummaryData',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'PrdMo/list',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'PrdMo/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'PrdMo/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'PrdMo/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'PrdMo/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'PrdMo/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'PrdMo/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'PrdMo/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'PrdMo/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'PrdMo/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'PrdMo/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'PrdMo/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function top(id) {
  return request({
    url: 'PrdMo/top/' + id,
    method: 'put'
  })
}

export function unTop(id) {
  return request({
    url: 'PrdMo/unTop/' + id,
    method: 'put'
  })
}
/** 关闭生产订单 */
export function closeOrder(id) {
  return request({
    url: 'PrdMo/closeOrder/' + id,
    method: 'put'
  })
}