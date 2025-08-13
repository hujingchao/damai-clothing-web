import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdUnit/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdUnit/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdUnit/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdUnit/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdUnit/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdUnit/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdUnit/detail/' + id,
    method: 'get'
  })
}