import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/msg/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/msg/removeById/' + id,
    method: 'delete'
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/msg/update',
    method: 'put',
    data
  })
}

export function page(params) {
  return request({
    url: '/api.admin/v1/msg/page',
    method: 'get',
    params
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/msg/detail/' + id,
    method: 'get'
  })
}

export function haveRead(id) {
  return request({
    url: '/api.admin/v1/msg/haveRead/' + id,
    method: 'put'
  })
}

export function unRead(id) {
  return request({
    url: '/api.admin/v1/msg/unRead/' + id,
    method: 'put'
  })
}

export function allHaveRead() {
  return request({
    url: '/api.admin/v1/msg/allHaveRead',
    method: 'put'
  })
}

export function unreadNumber() {
  return request({
    url: '/api.admin/v1/msg/unreadNumber',
    method: 'get'
  })
}
