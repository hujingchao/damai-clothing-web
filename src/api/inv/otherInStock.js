import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/otherInStock/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/otherInStock/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(data) {
  return request({
    url: '/api.admin/v1/otherInStock/removeByIds',
    method: 'delete',
    data
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/otherInStock/update',
    method: 'put',
    data
  })
}

export function page(params) {
  return request({
    url: '/api.admin/v1/otherInStock/page',
    method: 'get',
    params
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/otherInStock/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: '/api.admin/v1/otherInStock/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(data) {
  return request({
    url: '/api.admin/v1/otherInStock/batchSubmitByIds',
    method: 'put',
    data
  })
}

export function doAction(data) {
  return request({
    url: '/api.admin/v1/otherInStock/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: '/api.admin/v1/otherInStock/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: '/api.admin/v1/otherInStock/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(data) {
  return request({
    url: '/api.admin/v1/otherInStock/batchUnAuditByIds',
    method: 'put',
    data
  })
}