import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/invPackage/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/invPackage/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(data) {
  return request({
    url: '/api.admin/v1/invPackage/removeByIds',
    method: 'delete',
    data
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/invPackage/update',
    method: 'put',
    data
  })
}

export function page(params, data) {
  return request({
    url: '/api.admin/v1/invPackage/page',
    method: 'post',
    params,
    data
  })
}

export function itemPage(params, data) {
  return request({
    url: '/api.admin/v1/invPackage/itemPage',
    method: 'post',
    params,
    data
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/invPackage/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: '/api.admin/v1/invPackage/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(data) {
  return request({
    url: '/api.admin/v1/invPackage/batchSubmitByIds',
    method: 'put',
    data
  })
}

export function doAction(data) {
  return request({
    url: '/api.admin/v1/invPackage/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: '/api.admin/v1/invPackage/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: '/api.admin/v1/invPackage/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(data) {
  return request({
    url: '/api.admin/v1/invPackage/batchUnAuditByIds',
    method: 'put',
    data
  })
}

export function listPackageNoById(id) {
  return request({
    url: '/api.admin/v1/invPackage/listPackageNoById/' + id,
    method: 'get'
  })
}

export function itemExport(params) {
  return request({
    url: '/api.admin/v1/invPackage/itemExport',
    method: 'get',
    responseType: 'blob',
    params: params
  })
}
