import request from '@/utils/request'
/**
 * 保存自定义表单数据
 * @param {*} data
 */
export function saveCustomFormData (data) {
  return request({
    url: '/api.admin/v1/flowable/customFormData',
    method: 'post',
    data: data
  })
}
/**
 * 删除自定义表单数据
 * @param {*} id
 */
export function deleteCustomFormData (id) {
  return request({
    url: '/api.admin/v1/flowable/customFormData/' + id,
    method: 'delete'
  })
}
/**
 * 修改自定义表单数据
 * @param {*} data
 */
export function editCustomFormData (data) {
  return request({
    url: '/api.admin/v1/flowable/customFormData',
    method: 'put',
    data: data
  })
}
/**
 * 自定义表单列表
 * @param {*} params
 */
export function customFormDataPage (data) {
  return request({
    url: '/api.admin/v1/flowable/customFormData',
    method: 'get',
    params: data
  })
}
/**
 * 通过id获取单个自定义表单
 * @param {*} id
 */
export function getOneCustomFormData (id) {
  return request({
    url: '/api.admin/v1/flowable/customFormData/' + id,
    method: 'get'
  })
}
/**
 * 获取所以自定义表单数据列表
 */
export function getCustomFormDataList () {
  return request({
    url: '/api.admin/v1/flowable/customFormData/all',
    method: 'get'
  })
}
