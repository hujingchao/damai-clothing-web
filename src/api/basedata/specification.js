import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdSpecification/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdSpecification/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdSpecification/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdSpecification/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdSpecification/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdSpecification/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdSpecification/detail/' + id,
    method: 'get'
  })
}