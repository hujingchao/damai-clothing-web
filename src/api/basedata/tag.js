import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdTag/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdTag/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdTag/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdTag/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdTag/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdTag/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdTag/detail/' + id,
    method: 'get'
  })
}

export function listByIds(data){
  return request({
    url: 'BdTag/listByIds',
    method: 'post',
    data: data
  })
}