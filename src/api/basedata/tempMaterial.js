import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdTempMaterial/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdTempMaterial/list',
    method: 'get',
    params: params
  })
}

export function add(data) {
  return request({
    url: 'BdTempMaterial/add',
    method: 'post',
    data
  })
}

export function saveFin(data) {
  return request({
    url: 'BdTempMaterial/saveFin',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdTempMaterial/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdTempMaterial/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdTempMaterial/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdTempMaterial/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: 'BdTempMaterial/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(ids) {
  return request({
    url: 'BdTempMaterial/batchSubmitByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function doAction(data) {
  return request({
    url: 'BdTempMaterial/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: 'BdTempMaterial/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: 'BdTempMaterial/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(ids) {
  return request({
    url: 'BdTempMaterial/batchUnAuditByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function listColor(params) {
  return request({
    url: 'BdTempMaterial/listColor',
    method: 'get',
    params: params
  })
}

export function listSpecification(params) {
  return request({
    url: 'BdTempMaterial/listSpecification',
    method: 'get',
    params: params
  })
}