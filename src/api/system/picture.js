import request from '@/utils/request'

// 新增或修改
export function upload(data) {
  return request({
    url: '/api.admin/v1/picture/tools/pictures',
    method: 'post',
    data: data
  })
}
