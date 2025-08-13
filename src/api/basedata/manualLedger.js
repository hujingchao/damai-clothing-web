import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'BdManualLedger/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'BdManualLedger/list',
    method: 'get',
    params: params
  })
}
export function add(data) {
  return request({
    url: 'BdManualLedger/add',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: 'BdManualLedger/update',
    method: 'put',
    data
  })
}

export function del(id) {
  return request({
    url: 'BdManualLedger/del/' + id,
    method: 'delete'
  })
}

export function deleteByIds(ids) {
  return request({
    url: 'BdManualLedger/deleteByIds',
    method: 'put',
    data: JSON.stringify(ids)
  })
}

export function detail(id) {
  return request({
    url: 'BdManualLedger/detail/' + id,
    method: 'get'
  })
}