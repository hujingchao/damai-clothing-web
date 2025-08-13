// import parseTime, formatTime and set to filter
import Vue from "vue";

export { parseTime, formatTime } from '@/utils'

import { parseDate } from "@/utils";

/**
 * Show plural label if time is plural number
 * @param {number} time
 * @param {string} label
 * @return {string}
 */
function pluralize(time, label) {
  if (time === 1) {
    return time + label
  }
  return time + label + 's'
}

/**
 * @param {number} time
 */
export function timeAgo(time) {
  const between = Date.now() / 1000 - Number(time)
  if (between < 3600) {
    return pluralize(~~(between / 60), ' minute')
  } else if (between < 86400) {
    return pluralize(~~(between / 3600), ' hour')
  } else {
    return pluralize(~~(between / 86400), ' day')
  }
}

/**
 * Number formatting
 * like 10000 => 10k
 * @param {number} num
 * @param {number} digits
 */
export function numberFormatter(num, digits) {
  const si = [
    { value: 1E18, symbol: 'E' },
    { value: 1E15, symbol: 'P' },
    { value: 1E12, symbol: 'T' },
    { value: 1E9, symbol: 'G' },
    { value: 1E6, symbol: 'M' },
    { value: 1E3, symbol: 'k' }
  ]
  for (let i = 0; i < si.length; i++) {
    if (num >= si[i].value) {
      return (num / si[i].value).toFixed(digits).replace(/\.0+$|(\.[0-9]*[1-9])0+$/, '$1') + si[i].symbol
    }
  }
  return num.toString()
}

/**
 * 10000 => "10,000"
 * @param {number} num
 */
export function toThousandFilter(num) {
  return (+num || 0).toString().replace(/^-?\d+/g, m => m.replace(/(?=(?!\b)(\d{3})+$)/g, ','))
}

/**
 * Upper case first char
 * @param {String} string
 */
export function uppercaseFirst(string) {
  return string.charAt(0).toUpperCase() + string.slice(1)
}


/**
 * 金额转换（分->元）
 * 100 => 1
 * @param {number} num
 */
export function moneyFormatter(num) {
  return '¥' + (isNaN(num) ? 0.00 : parseFloat((num / 100).toFixed(2)))
}

/**
 * 设置金额显示的精度，显示￥
 * @param {*} value 需要设置精度的值
 * @param {*} precision 精度位数
 * @returns 
 */
export function moneyPrecisionFilter(num, precision = 2) {
  if (!num) {
    let r = 0
    return "￥" + r.toFixed(precision);
  }
  return "￥" + Number(num).toFixed(precision);
}


/**
 * 设置显示的精度
 * @param {*} value 需要设置精度的值
 * @param {*} precision 精度位数
 * @returns 
 */
export function numberPrecisionFilter(num, precision = 2) {
  if (!num) {
    let r = 0
    return r.toFixed(precision);
  }
  return Number(num).toFixed(precision);
}

/**
 * 隐藏手机号码
 * @param val {Number, String} 转换的字符串对象
 * @param retain {Number} 保留位数
 * @return {String}
 */
export function privatePhone(val, retain = 4) {
  if (!NUMBER(val) || String(val).length !== 11 || retain == 0) return val;
  let phone = String(val)
  let digit = 11 - 3 - retain
  let reg = new RegExp(`^(\\d{3})\\d{${digit}}(\\d{${retain}})$`)
  return mobile.replace(reg, `$1${'*'.repeat(digit)}$2`)
}

/**
 * 日期只显示年月日
 * @returns 
 */
export function dateFilter(value) {
  if (!value) return null;
  return parseDate(value);
}

/**
 * 隐藏sku标题
 * @param {*} value sku文本
 * @returns 
 */
export function skuFormat(value) {
  let skuTextRes = "";
  if (value) {
    let skuTextArr = value.split(";");
    skuTextArr.forEach((t) => {
      if (!!t) {
        skuTextRes += t.split(":")[1] + ";";
      }
    });
    skuTextRes = skuTextRes.substring(0, skuTextRes.length - 1);
  }
  return skuTextRes;
}

/**
 * 时间戳转年月日
 * @returns 
 */
export function timeStamp2YYYYMMDD(timestamp) {
  if (timestamp) {
    let date = new Date(Number(timestamp)); //时间戳为10位需*1000，时间戳为13位的话不需乘1000
    let Y = date.getFullYear() + '-';
    let M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-';
    let D = date.getDate();
    return Y + M + D;
  }
  return null;
}

/**
 * 性别filter，0-未知，1-男，2-女
 * @returns 
 */
export function sexFilter(value) {
  if (value == 0) {
    return '未知'
  } else if (value == 1) {
    return '男'
  } else if (value == 1) {
    return '女'
  } else {
    return null
  }
}

/**
 * 保留两位小数的百分比，小数末尾0不显示
 * @param {*} num 
 * @returns 
 */
export function unifyNumber(num) {
  num = num * 100
  if (num === '') {
    return '0%'
  } else {
    let handleNum = parseFloat(num)
    let isToFixed = handleNum.toString().includes('.') && handleNum.toString().split('.')[1].length > 2
    if (isToFixed) {
      if (handleNum.toFixed(2).toString().split('.')[1] == "00") {
        return handleNum.toFixed(0) + '%'
      } else {
        return handleNum.toFixed(2) + '%'
      }
    } else {
      return handleNum + '%'
    }
  }
}

// 单据状态文字显示
export function billStatusLabel(billStatus) {
  if(billStatus == 0) {
    return '未提交'
  } else if(billStatus == 1) {
    return '流转中'
  } else if(billStatus == 2) {
    return '已完成'
  } else if(billStatus == 3) {
    return '重新提交'
  }
}