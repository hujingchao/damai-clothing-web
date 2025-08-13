import request from '@/utils/request'
/**
 * 保存自定义表单
 * @param {*} data
 */
export function saveCustomForm (data) {
  return request({
    url: '/api.admin/v1/flowable/customForm',
    method: 'post',
    data: data
  })
}
/**
 * 删除自定义表单
 * @param {*} id
 */
export function deleteCustomForm (id) {
  return request({
    url: '/api.admin/v1/flowable/customForm/' + id,
    method: 'delete'
  })
}
/**
 * 编辑自定义表单
 * @param {*} data
 */
export function editCustomForm (data) {
  return request({
    url: '/api.admin/v1/flowable/customForm',
    method: 'put',
    data: data
  })
}
/**
 * 自定义表单列表
 * @param {*} params
 */
export function customFormPage (data) {
  return request({
    url: '/api.admin/v1/flowable/customForm',
    method: 'get',
    params: data
  })
}
/**
 * 通过ID获取单个自定义表单
 * @param {*} id
 */
export function getOneCustomForm (id) {
  return request({
    url: '/api.admin/v1/flowable/customForm/' + id,
    method: 'get'
  })
}
/**
 * 获取全部启用的自定义表单
 */
export function getCustomFormList () {
  return request({
    url: '/api.admin/v1/flowable/customForm/all',
    method: 'get'
  })
}
