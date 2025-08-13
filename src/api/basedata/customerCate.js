import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdCustomerCate/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdCustomerCate/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdCustomerCate/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdCustomerCate/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdCustomerCate/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdCustomerCate/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdCustomerCate/detail/' + id,
    method: 'get'
  })
}