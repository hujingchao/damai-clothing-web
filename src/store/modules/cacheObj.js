import { listByDictCode } from "@/api/system/dict_item"
import { getAllUsers } from '@/api/system/user'
import { list as getDepts } from "@/api/system/dept";

const state = {
  userOptions: [], //用户集合
  deptOptions: [], // 部门集合
}

const mutations = {
  SET_USEROPTIONS: (state, userOptions) => {
    state.userOptions.splice(0, state.userOptions.length)
    state.userOptions.push(...userOptions)
  },
  CLEAR_USEROPTIONS: (state) => {
    state.userOptions.splice(0, state.userOptions.length)
  },
  SET_DEPT: (state, deptOptions) => {
    state.deptOptions.splice(0, state.deptOptions.length)
    state.deptOptions.push(...deptOptions)
  },
  CLEAR_DEPT: (state) => {
    state.deptOptions.splice(0, state.deptOptions.length)
  },
}

const actions = {
  getAllUser({
    commit
  }) {
    return new Promise((resolve, reject) => {
      if (state.userOptions.length === 0) {
        getAllUsers().then(res => {
          commit('SET_USEROPTIONS', res.data)
          resolve(res)
        }).catch(err => {
          reject()
        })
      } else {
        resolve(state.userOptions)
      }
    })
  },
  refreshAllUser({
    commit
  }) {
    return new Promise((resolve, reject) => {
      getAllUsers().then(res => {
        commit('SET_USEROPTIONS', res.data)
        resolve(res)
      }).catch(err => {
        reject()
      })
    })
  },
  clearAllUser({
    commit
  }) {
    commit('CLEAR_USEROPTIONS')
  },

  getAllDept({
    commit,
    state
  }) {
    return new Promise((resolve, reject) => {
      if (state.deptOptions.length === 0) {
        getDepts({
          queryMode: 'list'
        }).then(res => {
          commit('SET_DEPT', res.data)
          resolve(res)
        }).catch(err => {
          reject()
        })
      } else {
        resolve(state.deptOptions)
      }
    })
  },
  refreshAllDept({
    commit,
    state
  }) {
    return new Promise((resolve, reject) => {
      getDepts({
        queryMode: 'list'
      }).then(res => {
        commit('SET_DEPT', res.data)
        resolve(res)
      }).catch(err => {
        reject()
      })
    })
  },
  clearAllDept({
    commit
  }) {
    commit('CLEAR_DEPT')
  },


  clearAllCache({
    commit
  }) {
    commit('CLEAR_USEROPTIONS')
    commit('CLEAR_DEPT')
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
