import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'materialInv/page',
    method: 'get',
    params: params
  })
}

//导出即时库存
export function exportInventory(params) {
  return request({
    url: 'materialInv/exportInventory',
    method: 'get',
    responseType: 'blob',
    params,
  })
}