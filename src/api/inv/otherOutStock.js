import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/otherOutStock/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/removeByIds',
    method: 'delete',
    data
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/update',
    method: 'put',
    data
  })
}

export function page(params) {
  return request({
    url: '/api.admin/v1/otherOutStock/page',
    method: 'get',
    params
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/otherOutStock/detail/' + id,
    method: 'get'
  })
}

export function submit(id) {
  return request({
    url: '/api.admin/v1/otherOutStock/submit/' + id,
    method: 'put'
  })
}

export function batchSubmitByIds(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/batchSubmitByIds',
    method: 'put',
    data
  })
}

export function doAction(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/doAction',
    method: 'post',
    data: data
  })
}

export function batchDoAction(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/batchDoAction',
    method: 'post',
    data: data
  })
}

export function unAudit(id) {
  return request({
    url: '/api.admin/v1/otherOutStock/unAudit/' + id,
    method: 'put'
  })
}

export function batchUnAuditByIds(data) {
  return request({
    url: '/api.admin/v1/otherOutStock/batchUnAuditByIds',
    method: 'put',
    data
  })
}