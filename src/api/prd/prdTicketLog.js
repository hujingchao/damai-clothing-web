
import request from '@/utils/request'

export function page(params) {
  return request({
    url: '/api.admin/v1/prdTicketLog/page',
    method: 'get',
    params
  })
}