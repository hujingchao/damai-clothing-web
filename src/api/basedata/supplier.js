import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdSupplier/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdSupplier/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdSupplier/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdSupplier/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdSupplier/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdSupplier/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdSupplier/detail/' + id,
    method: 'get'
  })
}