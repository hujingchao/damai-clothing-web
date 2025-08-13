import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdCustomer/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdCustomer/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdCustomer/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdCustomer/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdCustomer/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdCustomer/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdCustomer/detail/' + id,
    method: 'get'
  })
}