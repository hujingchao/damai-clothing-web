import axios from 'axios'
import {
  MessageBox,
  Message,
  Notification
} from 'element-ui'
import store from '@/store'
import {
  getToken,
  getRefreshToken,
  getOrganization
} from '@/utils/auth'

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'

const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API,
  timeout: 50000
})

service.interceptors.request.use(
  config => {
    if (store.getters.token) {
      config.headers['Authorization'] = getToken()
      // config.headers['Organization'] = getOrganization() === null ? '-1' : getOrganization().id
    }
    // if (config && config.data) {
    //   if (config.data && config.data instanceof Array) {
    //     handleArr(config.data)
    //   } else {
    //     hanleObj(config.data)
    //   }
    // }
    return config
  },
  error => {
    Promise.reject(error)
  }
)

function handleArr(arr) {
  arr.forEach(item => {
    hanleObj(item)
  });
}

function hanleObj(obj) {
  for (let key in obj) {
    if (obj[key] instanceof Array) {
      handleArr(obj[key])
    } else if (obj[key] instanceof Object) {
      hanleObj(obj[key])
    } else if (typeof (obj[key]) === 'string') {
      if (obj[key] === "") {
        obj[key] = null
      }
    }
  }
}

let refreshing = false, // 正在刷新标识，避免重复刷新
  waitQueue = [] // 请求等待队列

service.interceptors.response.use((response) => {
  const {
    config,
    data
  } = response
  const {
    code,
    msg
  } = data
  if (code && code !== '00000') {
    if (code === 'A0230') { // access_token过期，尝试续期token
      if (refreshing == false) {
        refreshing = true // 切换正在刷新标识，其他请求先进请求等待队列中
        const refreshToken = getRefreshToken()
        return store.dispatch('user/refreshToken', refreshToken).then((token) => {
          config.headers['Authorization'] = token
          config.baseURL = '' // 请求重试时，url已包含baseURL
          waitQueue.forEach(callback => callback(token)) // 已成功刷新token，队列中的所有请求重试
          waitQueue = []
          return service(config)
        }).catch(() => { // token续期失败
          MessageBox.confirm(
            '当前页面已失效，请重新登录', '确认退出', {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            store.dispatch('user/resetToken').then(() => {
              location.reload()
            })
          })
          return Promise.reject("登录信息失效，请重新登录！")
        }).finally(() => {
          refreshing = false
        })
      } else {
        return new Promise((resolve => {
          waitQueue.push((token) => {
            config.headers['Authorization'] = token
            config.baseURL = ''
            resolve(service(config))
          })
        }))
      }
    } else if (code === 'A0231') { // token被禁止访问，添加到黑名单，跳转至登录页
      Message({
        message: '很不辛，您已被管理员强制下线',
        type: 'error'
      })
      store.dispatch('user/resetToken').then(() => {
        location.reload()
      })
    } else { // 后台报错
      if (msg && msg.length <= 200) {
        Notification.error({
          title: '提示',
          message: msg
        });
      } else {
        Notification.error({
          title: '错误',
          message: '系统错误！'
        });
      }
      return Promise.reject()
    }
  } else {
    if (config.responseType === 'blob') {
      return response
    } else {
      return data
    }
  }
},
  error => {
    Message({
      message: '网络请求失败，请稍候再试',
      type: 'error'
    })
    return Promise.reject(error)
  }
)
export default service
