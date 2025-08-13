import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'PurPurchaseOrder/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'PurPurchaseOrder/list',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'PurPurchaseOrder/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'PurPurchaseOrder/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'PurPurchaseOrder/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'PurPurchaseOrder/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'PurPurchaseOrder/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'PurPurchaseOrder/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'PurPurchaseOrder/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'PurPurchaseOrder/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'PurPurchaseOrder/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'PurPurchaseOrder/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'PurPurchaseOrder/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}


export function purchaseItemExport(params) {
  return request({
    url: 'PurPurchaseOrder/itemExport',
    method: 'get',
    responseType: 'blob',
    params: params
  })
}
