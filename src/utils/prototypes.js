
export function moneyToFixed(money, num) {
  if (money == null || money === '' || Number(money) == 0 || isNaN(Number(money))) {
    return '';
  }
  return Number(money).toFixed(num)
}

//千分符并保留两位小数
export function priceFormate(str, n) {
  if (!str || str == 0) {
    return 0
  }
  if (isNaN(Number(str))) {
    return str
  } else {
    str = Number(str)
    str = String(str.toFixed(n));
    var re = /(-?\d+)(\d{3})/;
    while (re.test(str)) {
      str = str.replace(re, "$1,$2");
    }
    return str;
  }
}


//千分符并保留两位小数
export function strToDateStr(str) {
  if (str) {
    var pattern = /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/;
    return str.replace(pattern, '$1-$2-$3 $4:$5:$6');
  }
  return ''

}


export function formatLabel(val, key, precision = 0, label = '标体') {
  if (!val) {
    return label
  }
  if (val instanceof Array) {
    if (!val[0][key] || val[0][key] === '0' || val[0][key] === 0) {
      return label
    }
    return this.moneyToFixed(val[0][key], precision)
  } else if (val instanceof Object) {
    if (!val[key] || val[key] === '0' || val[key] === 0 || Number(val[key]) === 0) {
      return label
    }
    return this.moneyToFixed(val[key], precision)
  }
}