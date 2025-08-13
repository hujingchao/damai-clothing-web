import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdWages/page',
    method: 'get',
    params: params
  })
}

export function pageWithTemp(params) {
  return request({
    url: 'BdWages/pageWithTemp',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdWages/list',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'BdWages/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdWages/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdWages/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdWages/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdWages/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'BdWages/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'BdWages/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'BdWages/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'BdWages/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'BdWages/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'BdWages/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function cancel(id) {
  return request({
    url: 'BdWages/cancel/' + id,
    method: 'put'
  })
}

export function batchCancelByIds(ids) {
  return request({
    url: 'BdWages/batchCancelByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function unCancel(id) {
  return request({
    url: 'BdWages/unCancel/' + id,
    method: 'put'
  })
}

export function batchUnCancelByIds(ids) {
  return request({
    url: 'BdWages/batchUnCancelByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}