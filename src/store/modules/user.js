import {
  login,
  logout,
  getInfo
} from '@/api/system/user'
import {
  getToken,
  setToken,
  removeToken,
  setRefreshToken,
  removeRefreshToken
} from '@/utils/auth'
import router, {
  resetRouter
} from '@/router'

import store from '../index'

const state = {
  token: getToken(),
  id: '',
  name: '',
  nickname: '',
  avatar: '',
  email: '',
  roles: [],
  perms: [],
  sys: null,
  gender: '',
  mobile: '',
  totalMsgUnreadCount: 0
}

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token
  },
  SET_ROLES: (state, roles) => {
    state.roles = roles
  },
  SET_PERMS: (state, perms) => {
    state.perms = perms
  },
  SET_ID: (state, id) => {
    state.id = id
  },
  SET_NAME: (state, name) => {
    state.name = name
  },
  SET_NICKNAME: (state, nickname) => {
    state.nickname = nickname
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar
  },
  SET_EMAIL: (state, email) => {
    state.email = email
  },
  SET_SYS: (state, sys) => {
    state.sys = sys
  },
  SET_GENDER: (state, gender) => {
    state.gender = gender
  },
  SET_MOBILE: (state, mobile) => {
    state.mobile = mobile
  },
  SET_TOTAL_MSG_UN_READ_COUNT: (state, totalMsgUnreadCount) => {
    state.totalMsgUnreadCount = totalMsgUnreadCount
  },
}

const actions = {
  login({
    commit
  }, userInfo) {
    const {
      username,
      password
    } = userInfo
    return new Promise((resolve, reject) => {
      login({
        username: username,
        password: password,
        grant_type: 'password'
      }).then(response => {
        const {
          access_token,
          refresh_token,
          token_type
        } = response
        const token = token_type + " " + access_token
        commit('SET_TOKEN', token)
        setToken(token)
        setRefreshToken(refresh_token)
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  refreshToken({
    commit
  }, refreshToken) {
    commit('SET_TOKEN', undefined)
    return new Promise((resolve, reject) => {
      login({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }).then(response => {
        const {
          access_token,
          refresh_token,
          token_type
        } = response
        const token = token_type + " " + access_token
        commit('SET_TOKEN', token)
        setToken(token)
        setRefreshToken(refresh_token)
        resolve(token)
      }).catch(error => {
        reject(error)
      })
    })
  },
  // get user info
  getInfo({
    commit,
    state
  }) {
    return new Promise((resolve, reject) => {
      getInfo().then(response => {
        const {
          data
        } = response

        if (!data) {
          reject('登录失败，请重新登录！')
        }

        const {
          roles,
          id,
          username,
          nickname,
          perms,
          avatar,
          email,
          sys,
          gender,
          mobile
        } = data
        // roles must be a non-empty array
        if (!roles || roles.length <= 0) {
          reject('登陆人的角色不能为空')
        }

        commit('SET_ROLES', roles)
        commit('SET_ID', id)
        commit('SET_NAME', username)
        commit('SET_NICKNAME', nickname)
        commit('SET_PERMS', perms)
        commit('SET_AVATAR', avatar)
        commit('SET_EMAIL', email)
        commit('SET_SYS', sys)
        commit('SET_GENDER', gender)
        commit('SET_MOBILE', mobile)

        // try {
        //   store.dispatch('permission/generateRoutes', roles).then(res => {
        //     router.addRoutes(res)
        //   }).catch(err => {
        //     store.dispatch("user/resetToken").then(() => {
        //       router.replace("/login")
        //       NProgress.done()
        //     })
        //   })
        // } catch (error) {
        //   store.dispatch('user/resetToken').then(() => {
        //     Message.error(error || 'Has Error')
        //     router.replace("/login")
        //   })
        // }
        resolve(data)
      }).catch(error => {
        reject(error)
      })
    })
  },
  logoutMyself({
    commit,
    state,
    dispatch
  }) {
    return new Promise((resolve, reject) => {
      dispatch("cacheObj/clearAllCache", null, {
        root: true
      });
      dispatch('tagsView/delAllViews', null, {
        root: true
      })
      commit('SET_TOKEN', '')
      commit('SET_ROLES', [])
      commit('SET_PERMS', [])
      removeToken()
      removeRefreshToken()
      resetRouter()

      resolve()
    })
  },
  // user logout
  logout({
    commit,
    state,
    dispatch
  }) {
    return new Promise((resolve, reject) => {
      logout(state.token).then(() => {
        dispatch("cacheObj/clearAllCache", null, {
          root: true
        });
        dispatch('tagsView/delAllViews', null, {
          root: true
        });
        commit('SET_TOKEN', '')
        commit('SET_ROLES', [])
        commit('SET_PERMS', [])
        removeToken()
        removeRefreshToken()
        resetRouter()

        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },

  // remove token
  resetToken({
    commit
  }) {
    return new Promise(resolve => {
      commit('SET_TOKEN', '')
      commit('SET_ROLES', [])
      commit('SET_PERMS', [])
      removeToken()
      removeRefreshToken()
      resolve()
    })
  },

  // dynamically modify permissions
  async changeRoles({
    commit,
    dispatch
  }, role) {
    const token = role + '-token'

    commit('SET_TOKEN', token)
    setToken(token)

    const {
      roles
    } = await dispatch('getInfo')

    resetRouter()

    // generate accessible routes map based on roles
    const accessRoutes = await dispatch('permission/generateRoutes', roles, {
      root: true
    })
    // dynamically add accessible routes
    router.addRoutes(accessRoutes)

    // reset visited views and cached views
    dispatch('tagsView/delAllViews', null, {
      root: true
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
