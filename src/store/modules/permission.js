import {
  asyncRoutes,
  constantRoutes
} from '@/router'
import Layout from '@/layout'
import {
  list as menuList
} from '@/api/system/menu'
import {
  deepClone
} from '@/utils'

/**
 * Use meta.role to determine if the current user has permission
 * @param roles
 * @param route
 */
function hasPermission(roles, route) {
  //如果是超级管理员
  if (roles.indexOf("1") >= 0) {
    return true
  } else if (route.meta && route.meta.roles) {
    return roles.some(role => route.meta.roles.includes(parseFloat(role)))
  } else {
    return true
  }
}

/**
 * Filter asynchronous routing tables by recursion
 * @param routes asyncRoutes
 * @param roles
 */
export function filterAsyncRoutes(routes, roles) {
  const res = []
  routes.forEach(route => {
    const tmp = {
      ...route
    }
    if (hasPermission(roles, tmp)) {
      const component = tmp.component
      if (route.component) {
        if (component == 'Layout') {
          tmp.component = Layout
        } else {
          tmp.component = (resolve) => require([`@/views/${component}`], resolve)
        }
        if (tmp.children) {
          tmp.children = filterAsyncRoutes(tmp.children, roles)
        }
      }
      res.push(tmp)
    }
  })
  return res
}

export function reduceRouteLevel(parentPath, oldRoutes) {
  let realRoutes = []
  oldRoutes.forEach(route => {
    route.path = parentPath + (route.path.startsWith("/") ? "" : "/") + route.path
    let childRoute = route.children
    if (childRoute && childRoute.length > 0) {
      let res = reduceRouteLevel(route.path, childRoute)
      realRoutes.push(...res)
    } else {
      realRoutes.push(route)
    }
  })
  return realRoutes
}

const state = {
  routes: [],
  addRoutes: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes
    state.routes = constantRoutes.concat(routes)
  }
}

const actions = {
  generateRoutes({
    commit
  }, roles) {
    return new Promise((resolve, reject) => {
      menuList({
        queryMode: 'router'
      }).then(response => {
        let accessedRoutes = filterAsyncRoutes(response.data, roles)
        commit('SET_ROUTES', accessedRoutes)
        // resolve(accessedRoutes)
        // 注释上面增加下面是为了将三级路由转成二级路由，并且全部放到Layout下面，菜单还是三级
        let realRoutes = deepClone(accessedRoutes[0])
        realRoutes.name = 'mainContent'
        realRoutes.path = ""
        realRoutes.children = reduceRouteLevel(realRoutes.path, accessedRoutes)
        resolve([realRoutes])
      }).catch(err => {
        reject(err)
      })
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
