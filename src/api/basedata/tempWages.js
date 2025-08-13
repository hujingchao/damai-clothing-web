import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdTempWages/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdTempWages/list',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'BdTempWages/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdTempWages/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdTempWages/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdTempWages/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdTempWages/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'BdTempWages/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'BdTempWages/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'BdTempWages/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'BdTempWages/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'BdTempWages/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'BdTempWages/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function cancel(id) {
  return request({
    url: 'BdTempWages/cancel/' + id,
    method: 'put'
  })
}

export function batchCancelByIds(ids) {
  return request({
    url: 'BdTempWages/batchCancelByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function unCancel(id) {
  return request({
    url: 'BdTempWages/unCancel/' + id,
    method: 'put'
  })
}

export function batchUnCancelByIds(ids) {
  return request({
    url: 'BdTempWages/batchUnCancelByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}