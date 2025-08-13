import request from '@/utils/request'

export function pagePieceRates(params, data) {
  return request({
    url: '/api.admin/v1/finStaffSalary/pagePieceRates',
    method: 'post',
    params,
    data
  })
}

export function listStaffSalary(data) {
  return request({
    url: '/api.admin/v1/finStaffSalary/listStaffSalary',
    method: 'post',
    data
  })
}

//导出计件工资
export function exportPieceRate(data) {
  return request({
    url: '/api.admin/v1/finStaffSalary/exportPieceRate',
    method: 'post',
    responseType: 'blob',
    data,
  })
}

//导出工资管理
export function exportStaffSalary(data) {
  return request({
    url: '/api.admin/v1/finStaffSalary/exportStaffSalary',
    method: 'post',
    responseType: 'blob',
    data,
  })
}