import request from '@/utils/request'

// export function login(data) {
//   return request({
//     // url: '/oauth/token',
//     url: '/oauth/token',
//     method: 'post',
//     params: data
//   })
// }

export function login(data) {
  return request({
    url: '/oauth/token',
    method: 'get',
    params: data,
    headers: {
      // 'Authorization': 'Basic c2VydmVyOnNhZmFzenZhc2RmYQ==' // 客户端信息加密摘要认证
      'Authorization': 'Basic c2VydmVyOiQyYSQxMCRzNXp4b09wOFlqNFNYSUFnQWllMzR1eHYyek9zaHh3UEQzRjYuWjBqTi9KWWRCRE4vLkcwdQ==' // 客户端信息加密摘要认证

    }
  })
}

export function getInfo() {
  return request({
    url: '/api.admin/v1/users/me',
    method: 'get',
  })
}

export function logout() {
  return request({
    url: '/oauth/logout',
    method: 'delete'
  })
}

export function authorize(userId, data) {
  return request({
    url: '/api.admin/v1/userRoles/authorize/' + userId,
    method: 'post',
    data
  })
}

export function listByUserId(userId) {
  return request({
    url: '/api.admin/v1/userRoles/listByUserId/' + userId,
    method: 'get'
  })
}

export function list(queryParams) {
  return request({
    url: '/api.admin/v1/users',
    method: 'get',
    params: queryParams
  })
}

export function detail(id) {
  return request({
    url: '/api.admin/v1/users/' + id,
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/api.admin/v1/users',
    method: 'post',
    data: data
  })
}

export function update(id, data) {
  return request({
    url: '/api.admin/v1/users/' + id,
    method: 'put',
    data: data
  })
}

export function patch(id, data) {
  return request({
    url: '/api.admin/v1/users/' + id,
    method: 'patch',
    data: data
  })
}

export function del(ids) {
  return request({
    url: '/api.admin/v1/users/' + ids,
    method: 'delete',
  })
}

export function getAllUsers() {
  return request({
    url: '/api.admin/v1/users/getAllUsers',
    method: 'get'
  })
}

export function getUsers(params) {
  return request({
    url: '/api.admin/v1/users/myList',
    method: 'get',
    params
  })
}

export function myPage(params) {
  return request({
    url: '/api.admin/v1/users/myPage',
    method: 'get',
    params: params
  })
}