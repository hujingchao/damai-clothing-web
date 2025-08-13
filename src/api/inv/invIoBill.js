import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/invIoBill/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/invIoBill/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(data) {
  return request({
    url: '/api.admin/v1/invIoBill/removeByIds',
    method: 'delete',
    data
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/invIoBill/update',
    method: 'put',
    data
  })
}

export function page(params, data) {
  return request({
    url: '/api.admin/v1/invIoBill/page',
    method: 'post',
    params,
    data
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/invIoBill/detail/' + id,
    method: 'get'
  })
}

//导出物料收发明细账
export function exportInvIoBill(data) {
  return request({
    url: '/api.admin/v1/invIoBill/exportInvIoBill',
    method: 'post',
    responseType: 'blob',
    data,
  })
}