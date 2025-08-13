import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdProcedure/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdProcedure/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdProcedure/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdProcedure/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdProcedure/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdProcedure/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdProcedure/detail/' + id,
    method: 'get'
  })
}