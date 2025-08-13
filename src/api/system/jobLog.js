import request from '@/utils/request'


// 查询调度日志列表
export function page(params) {
  return request({
    url: '/api.admin/v1/jobLog/page',
    method: 'get',
    params: params
  })
}

export function delBatch(data) {
  return request({
    url: '/api.admin/v1/jobLog/removeByIds',
    method: 'delete',
    data: data
  })
}

// 清空调度日志
export function cleanJobLog() {
  return request({
    url: '/api.admin/v1/jobLog/clean',
    method: 'delete'
  })
}
