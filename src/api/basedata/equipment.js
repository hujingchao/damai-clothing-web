import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/bdEquipment/add',
    method: 'post',
    data
  })
}

export function removeById(id) {
  return request({
    url: '/api.admin/v1/bdEquipment/removeById/' + id,
    method: 'delete'
  })
}

export function removeByIds(params) {
  return request({
    url: '/api.admin/v1/bdEquipment/removeByIds',
    method: 'delete',
    params
  })
}

export function update(data) {
  return request({
    url: '/api.admin/v1/bdEquipment/update',
    method: 'put',
    data
  })
}

export function page(params) {
  return request({
    url: '/api.admin/v1/bdEquipment/page',
    method: 'get',
    params
  })
}

export function list(params) {
  return request({
    url: '/api.admin/v1/bdEquipment/list',
    method: 'get',
    params
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/bdEquipment/detail/' + id,
    method: 'get'
  })
}