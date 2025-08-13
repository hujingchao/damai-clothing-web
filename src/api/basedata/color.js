import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdColor/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdColor/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdColor/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdColor/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdColor/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdColor/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdColor/detail/' + id,
    method: 'get'
  })
}