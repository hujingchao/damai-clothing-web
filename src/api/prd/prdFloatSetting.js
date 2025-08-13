import request from '@/utils/request'



export function add(data) {
  return request({
    url: '/api.admin/v1/prdFloatSetting/add',
    method: 'post',
    data
  })
}


export function update(data) {
  return request({
    url: '/api.admin/v1/prdFloatSetting/update',
    method: 'put',
    data
  })
}

export function getSetting(params) {
  return request({
    url: '/api.admin/v1/prdFloatSetting/getSetting',
    method: 'get',
    params
  })
}