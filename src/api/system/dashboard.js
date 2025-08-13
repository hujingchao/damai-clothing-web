/**
 * 控制台首页
 */
import request from '@/utils/request'

/**
 * 获取首页生产信息数据
 * @returns {AxiosPromise}
 */
export function getProductionInfo() {
  return request({
    url: '/api.admin/v1/dashboard/getProductionInfo',
    method: 'get'
  })
}

/**
 * 查询前十库存数据
 * @returns {AxiosPromise}
 */
export function listTop10InvInfo() {
  return request({
    url: '/api.admin/v1/dashboard/listTop10InvInfo',
    method: 'get'
  })
}

/**
 * 查询前十库存数据
 * @returns {AxiosPromise}
 */
export function listMoCount(params) {
  return request({
    url: '/api.admin/v1/dashboard/listMoCount',
    method: 'get',
    params
  })
}
