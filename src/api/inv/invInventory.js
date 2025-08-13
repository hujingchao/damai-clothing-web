import request from '@/utils/request'

export function page(params) {
  return request({
    url: 'InvInventory/page',
    method: 'get',
    params: params
  })
}

export function list(params) {
  return request({
    url: 'InvInventory/list',
    method: 'get',
    params: params
  })
}

export function detail(id) {
  return request({
    url: 'InvInventory/detail/' + id,
    method: 'get'
  })
}


export function getPageByLot(params) {
  return request({
    url: 'InvInventory/getPageByLot',
    method: 'get',
    params: params
  })
}
/** 查询成品未打包的库存 */
export function pageForPackage(params, data) {
  return request({
    url: 'InvInventory/pageForPackage',
    method: 'post',
    params,
    data
  })
}


export function getMaterialsByLots(data) {
  return request({
    url: 'InvInventory/getMaterialsByLots',
    method: 'post',
    data : data
  })
}

//导出即时库存
export function exportInventory(params) {
  return request({
    url: 'InvInventory/exportInventory',
    method: 'get',
    responseType: 'blob',
    params,
  })
}