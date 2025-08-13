import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'Approving/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'Approving/list',
    method: 'get',
    params: params
  })
}