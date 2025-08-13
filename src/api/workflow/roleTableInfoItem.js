import request from '@/utils/request'

/**
 * 保存角色表单子项映射
 * @param {*} data
 * @returns
 */
export function saveRoleTableInfoItem (data) {
  return request({
    url: '/api.admin/v1/flowable/roleTableInfoItem',
    method: 'post',
    data
  })
}
/**
 * 修改角色表单子项映射
 * @param {*} data
 * @returns
 */
export function editRoleTableInfoItem (data) {
  return request({
    url: '/api.admin/v1/flowable/roleTableInfoItem',
    method: 'put',
    data
  })
}
/**
 * 通过角色ID获取角色表单子项映射
 * @param {*} roleId 角色ID
 * @param {*} tableId 表单Id
 * @returns
 */
export function getRoleTableInfoItemsByRoleId (roleIds, tableId) {
  return request({
    url: '/api.admin/v1/flowable/roleTableInfoItem/' + roleIds + '/' + tableId,
    method: 'get'
  })
}
