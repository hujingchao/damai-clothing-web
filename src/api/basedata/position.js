import request from '@/utils/request'

export function list(params) {
  return request({
    url: 'BdPosition/list',
    method: 'get',
    params: params
  })
}