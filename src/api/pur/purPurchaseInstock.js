import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'PurPurchaseInstock/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'PurPurchaseInstock/list',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'PurPurchaseInstock/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'PurPurchaseInstock/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'PurPurchaseInstock/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'PurPurchaseInstock/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'PurPurchaseInstock/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'PurPurchaseInstock/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'PurPurchaseInstock/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'PurPurchaseInstock/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'PurPurchaseInstock/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'PurPurchaseInstock/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'PurPurchaseInstock/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function instockItemExport(params) {
  return request({
    url: 'PurPurchaseInstock/itemExport',
    method: 'get',
    responseType: 'blob',
    params: params
  })
}
