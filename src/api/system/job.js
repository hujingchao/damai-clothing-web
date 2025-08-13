import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/api.admin/v1/job/add',
    method: 'post',
    data: data
  })
}

export function delById(id) {
  return request({
    url: '/api.admin/v1/job/removeById/' + id,
    method: 'delete',
  })
}

export function delBatch(data) {
  return request({
    url: '/api.admin/v1/job/removeByIds',
    method: 'delete',
    data: data
  })
}

// 修改定时任务调度
export function update(data) {
  return request({
    url: '/api.admin/v1/job/update',
    method: 'put',
    data: data
  })
}

// 查询定时任务调度列表
export function page(params) {
  return request({
    url: '/api.admin/v1/job/page',
    method: 'get',
    params: params
  })
}

// 查询定时任务调度详细
export function detail(id) {
  return request({
    url: '/api.admin/v1/job/detail/' + id,
    method: 'get'
  })
}

// 任务状态修改
export function changeJobStatus(id, status) {
  const data = {
    id,
    status
  }
  return request({
    url: '/api.admin/v1/job/changeStatus',
    method: 'put',
    data: data
  })
}


// 定时任务立即执行一次
export function runJob(id, jobGroup) {
  const data = {
    id,
    jobGroup
  }
  return request({
    url: '/api.admin/v1/job/run',
    method: 'put',
    data: data
  })
}