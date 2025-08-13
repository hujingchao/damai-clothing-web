import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdRepository/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdRepository/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdRepository/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdRepository/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdRepository/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdRepository/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdRepository/detail/' + id,
    method: 'get'
  })
}