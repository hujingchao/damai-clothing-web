import request from '@/utils/request'
/**
 * 添加表单
 * @param {*} data
 */
export function add(data) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo',
    method: 'post',
    data: data
  })
}
/**
 * 删除表单
 * @param {*} id
 */
export function del(id) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/' + id,
    method: 'delete'
  })
}
/**
 * 修改表单
 * @param {*} data
 */
export function edit(data) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo',
    method: 'put',
    data: data
  })
}
/**
 * 获取所有表单
 * @param {*} params
 */
export function getAll(data) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo',
    method: 'get',
    params: data
  })
}
/**
 * 通过id获取表单
 * @param {*} id
 */
export function getById(id) {
  return request({
    url: '/api.admin/v1/tableInfo/info/tableInfo/one/' + id,
    method: 'get'
  })
}
/**
 * 不分页
 */
export function getAllButNoPage(data) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo',
    method: 'get',
    params: data
  })
}
/**
 * 获取表单列表
 * @param {*} id
 */
export function getOrderList(id) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/order/list/' + id,
    method: 'get'
  })
}
/**
 * 获取表单列表
 * @param {*} params
 */
export function getTableInfos(data) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/order/list/getTableInfos',
    method: 'get',
    params: data
  })
}
/**
 * 获取首页数据
 * @param {*} param
 */
export function getHomeData(param) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/homeData/' + param,
    method: 'get'
  })
}

/**
 * 获取全部启用的自定义表单
 */
export function getTableInfoList() {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/all',
    method: 'get'
  })
}


export function deleteByIds(ids) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/' + ids,
    method: 'delete'
  })
}

export function list (params) {
  return request({
    url: '/api.admin/v1/tableInfo/tableInfo/list',
    method: 'get',
    params
  })
}