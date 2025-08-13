import Vue from 'vue'

import Cookies from 'js-cookie'
import VCharts from 'v-charts'
Vue.use(VCharts)

import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/antd.css';
Vue.use(Antd);

import Print from 'vue-print-nb'
Vue.use(Print)

import 'normalize.css/normalize.css' // a modern alternative to CSS resets
import dialogDrag from './components/dialogDrag/dialogDrag'

import Element from 'element-ui'
import './styles/element-variables.scss'
import enLang from 'element-ui/lib/locale/lang/en' // 如果使用中文语言包请默认支持，无需额外引入，请删除该依赖

import '@/styles/index.scss' // global css

import App from './App'
import store from './store'
import router from './router'

import i18n from './lang' // internationalization
import './icons' // icon
import './permission' // permission control
import './utils/error-log' // error log

import * as filters from './filters' // global filters
import * as myMath from '@/utils/myMath'
import * as myMath2 from '@/utils/myMath2.js'
import Pagination from '@/components/Pagination'


import 'font-awesome/css/font-awesome.min.css';
import './assets/icon/iconfont.css'

import VideoPlayer from 'vue-video-player'
import 'vue-video-player/src/custom-theme.css'
import 'video.js/dist/video-js.css'
Vue.use(VideoPlayer)

import { listByDictCode } from "@/api/system/dict_item"
// 字典数据组件
import DictData from '@/components/DictData'
DictData.install()
import { selectDictLabel, selectDictDesc, toViewByPath, toViewByName,toViewByPathUrl } from "@/utils/index";
Vue.prototype.selectDictLabel = selectDictLabel
Vue.prototype.selectDictDesc = selectDictDesc
Vue.prototype.toViewByPath = toViewByPath
Vue.prototype.toViewByName = toViewByName
Vue.prototype.toViewByPathUrl =toViewByPathUrl

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online ! ! !
 */

/* if (process.env.NODE_ENV === 'production') {
  const { mockXHR } = require('../mock')
  mockXHR()
}*/
//
import vuescroll from 'vuescroll/dist/vuescroll-native'
import 'vuescroll/dist/vuescroll.css'
Vue.use(vuescroll)
import vueEsign from 'vue-esign'
Vue.use(vueEsign)

import Container from "@/layout/components/Container"
Vue.component('container', Container)
// 全局组件挂载
Vue.component('Pagination', Pagination)

import nodeWrap from '@/components/Flowable/nodeWrap'
import func from './plugins/preload.js'
Vue.prototype.$func = func
Vue.use(nodeWrap)
Vue.component('nodeWrap', nodeWrap)
import addNode from '@/components/Flowable/addNode'
Vue.use(addNode)
Vue.component('addNode', addNode)

/**constants */
import Constants from './libs/constants.js'
Vue.prototype.CONSTANTS = Constants

/** vxe */
import 'xe-utils'
import utils from 'xe-utils'
import VXETable from 'vxe-table'
import 'vxe-table/lib/index.css'
import VXETablePluginElement from 'vxe-table-plugin-element'
import 'vxe-table-plugin-element/dist/style.css'
Vue.use(VXETable)
VXETable.use(VXETablePluginElement)
// 创建一个空内容渲染

import * as prototypes from '@/utils/prototypes';
Object.keys(prototypes).forEach(key => {
  Vue.prototype[key] = prototypes[key] //插入过滤器名和对应方法
})

Vue.prototype.$utils = utils
// 全局指令注册
import permission from './directive/permission'
Vue.use(permission)

function isActive(route) {
  return route.path === this.$route.path
}

function toLastView(visitedViews, view) {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    this.$router.push(latestView.fullPath)
  } else {
    // now the default is to redirect to the home page if there is no tags-view,
    // you can adjust it according to your needs.
    if (view.name === 'Dashboard') {
      // to reload home page
      this.$router.replace({
        path: '/redirect' + view.fullPath
      })
    } else {
      this.$router.push('/')
    }
  }
}

function verifyBillStatusBeforeUpdate(rows, billStatus, action) {
  let thisRows = []
  if (!rows && rows.length === 0) {
    return "请先选择需要操作的数据！";
  } else {
    if (!(rows instanceof Array)) {
      thisRows.push(rows)
    } else {
      thisRows.push(...rows)
    }
  }
  if (this.CONSTANTS.billStatus.C === billStatus) {
    // 点击审核，单据状态变为已审核
    let result = thisRows.every((row) => {
      return this.CONSTANTS.billStatus.B === row.billStatus;
    });
    if (!result) {
      return "非审核中无法审核！";
    }
  } else if (this.CONSTANTS.billStatus.B === billStatus) {
    // 点击提交，单据状态变为审核中
    let result = thisRows.every((row) => {
      return (
        (this.CONSTANTS.billStatus.B !== row.billStatus ||
          (this.CONSTANTS.billStatus.B === row.billStatus &&
            (action === this.CONSTANTS.action.APPROVAL ||
              action === this.CONSTANTS.action.REJECT))) &&
        this.CONSTANTS.billStatus.C !== row.billStatus
      );
    });
    if (!result) {
      return "审核中和已审核不允许提交！";
    }
  } else if (this.CONSTANTS.billStatus.D === billStatus) {
    // 点击反审核，单据状态变为重新审核
    let result = thisRows.every((row) => {
      return this.CONSTANTS.billStatus.C === row.billStatus;
    });
    if (!result) {
      return "尚未审核";
    }
  } else if (this.CONSTANTS.billStatus.A === billStatus) {
    // 点击撤销，单据状态变为创建
    let result = thisRows.every((row) => {
      return this.CONSTANTS.billStatus.B === row.billStatus;
    });
    if (!result) {
      return "非审核中无法撤销";
    }
  }
  return "true";
}

function setSeq(rows, firstSeq = 1, seqKey = 'seq') {
  rows.forEach(row => {
    row[seqKey] = firstSeq++;
  })
}

// 全局方法挂载
Vue.prototype.listByDictCode = listByDictCode
Vue.prototype.isActive = isActive
Vue.prototype.toLastView = toLastView
Vue.prototype.$setSeq = setSeq
Vue.prototype.verifyBillStatusBeforeUpdate = verifyBillStatusBeforeUpdate



Vue.use(Element, {
  size: Cookies.get('size') || 'medium', // set element-ui default size
  i18n: (key, value) => i18n.t(key, value)
})

// register global utility filters
Object.keys(filters).forEach(key => {
  Vue.filter(key, filters[key])
})
Object.keys(myMath).forEach(key => {
  Vue.prototype["$" + key] = myMath[key]
})
Vue.prototype.BigDecimal = myMath2.BigDecimal

Vue.config.productionTip = false
Vue.prototype.$XPrint = VXETable.print
Vue.prototype.$confirm = MessageBox.confirm

import {
  MessageBox,
  Row,
  Col,
  Button,
  Input,
  Loading,
  Dialog,
  Dropdown,
  DropdownMenu,
  DropdownItem,
  Checkbox,
  CheckboxGroup
} from 'element-ui'

import * as myCustomElement from './components/elementCustom'
for (let key in myCustomElement.default) {
  for (let key2 in myCustomElement.default[key].default) {
    Vue.component(key2, myCustomElement.default[key].default[key2])
  }
}


import VueClipboard from 'vue-clipboard2'

Vue.use(Button)
Vue.use(Row)
Vue.use(Col)
Vue.use(Input)
Vue.use(Loading)
Vue.use(Dialog)
Vue.use(Dropdown)
Vue.use(DropdownMenu)
Vue.use(DropdownItem)
Vue.use(VueClipboard)
Vue.use(Checkbox)
Vue.use(CheckboxGroup)

new Vue({
  el: '#app',
  router,
  store,
  i18n,
  render: h => h(App)
})
