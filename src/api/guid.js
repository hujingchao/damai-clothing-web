// 获取绑定参数
export function guid() {
  function S4() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
  }
  return (S4() + S4() + S4() + S4() + S4() + S4() + S4() + S4());
}

export function getDateStr(val) {
  var date = null
  if (!!val && val != "") {
    date = new Date(val)
  } else {
    date = new Date()
  }
  let year = date.getFullYear()
  let month = date.getMonth() + 1
  month = month < 10 ? '0' + month : month
  let date1 = date.getDate() < 10 ? '0' + date.getDate() : date.getDate()

  return year.toString() +
    '-' +
    month.toString() +
    '-' +
    date1.toString();

}

export function getTimeStr(val) {
  var date = null
  if (!!val && val != "") {
    date = new Date(val)
  } else {
    date = new Date()
  }

  let hour = date.getHours() < 10 ? '0' + date.getHours() : date.getHours()
  let minute =
    date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()
  let second =
    date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()

  return hour.toString() + ":" +
    minute.toString() + ":" +
    second.toString();

}

export function getNumStr(type) {
  let date = new Date()
  let year = date.getFullYear()
  let month = date.getMonth() + 1
  month = month < 10 ? '0' + month : month
  let date1 = date.getDate() < 10 ? '0' + date.getDate() : date.getDate()
  let hour = date.getHours() < 10 ? '0' + date.getHours() : date.getHours()
  let minute =
    date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()
  let second =
    date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()

  return type +
    year.toString() +
    month.toString() +
    date1.toString() +
    hour.toString() +
    minute.toString() +
    second.toString();
}


export function getCodeStr(type) {
  let date = new Date()
  let year = date.getFullYear()
  let month = date.getMonth() + 1
  month = month < 10 ? '0' + month : month
  let date1 = date.getDate() < 10 ? '0' + date.getDate() : date.getDate()
  let hour = date.getHours() < 10 ? '0' + date.getHours() : date.getHours()
  let minute =
    date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()
  let second =
    date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()

  return year.toString() +
    month.toString() +
    date1.toString() +
    hour.toString() +
    minute.toString() +
    second.toString() + type;
}

export function formatDate(val) {
  var date = null
  if (!!val && val != "") {
    date = new Date(val)
  } else {
    date = new Date()
  }

  let year = date.getFullYear(); // 年
  let month = date.getMonth() + 1; // 月
  month = month < 10 ? "0" + month : month;
  let day = date.getDate(); // 日
  day = day < 10 ? "0" + day : day;
  let week = date.getDay(); // 星期
  let weekArr = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  let hour = date.getHours(); // 时
  hour = hour < 10 ? "0" + hour : hour; // 如果只有一位，则前面补零
  let minute = date.getMinutes(); // 分
  minute = minute < 10 ? "0" + minute : minute; // 如果只有一位，则前面补零
  let second = date.getSeconds(); // 秒
  second = second < 10 ? "0" + second : second; // 如果只有一位，则前面补零
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

export function getDateExcelStr() {
  let date = new Date();
  let year = date.getFullYear(); // 年
  let month = date.getMonth() + 1; // 月
  month = month < 10 ? "0" + month : month;
  let day = date.getDate(); // 日
  day = day < 10 ? "0" + day : day;
  let hour = date.getHours(); // 时
  hour = hour < 10 ? "0" + hour : hour; // 如果只有一位，则前面补零
  let minute = date.getMinutes(); // 分
  minute = minute < 10 ? "0" + minute : minute; // 如果只有一位，则前面补零
  let second = date.getSeconds(); // 秒
  second = second < 10 ? "0" + second : second; // 如果只有一位，则前面补零
  return `${year}${month}${day}${hour}${minute}${second}`;
}

export function getNowTimeLineStr() {
  let date = new Date();
  let year = date.getFullYear(); // 年
  let month = date.getMonth() + 1; // 月
  month = month < 10 ? "0" + month : month;
  let day = date.getDate(); // 日
  day = day < 10 ? "0" + day : day;
  let week = date.getDay(); // 星期
  let weekArr = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  let hour = date.getHours(); // 时
  hour = hour < 10 ? "0" + hour : hour; // 如果只有一位，则前面补零
  let minute = date.getMinutes(); // 分
  minute = minute < 10 ? "0" + minute : minute; // 如果只有一位，则前面补零
  let second = date.getSeconds(); // 秒
  second = second < 10 ? "0" + second : second; // 如果只有一位，则前面补零
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

export function getNowTimeStr() {
  let date = new Date();
  let year = date.getFullYear(); // 年
  let month = date.getMonth() + 1; // 月
  let day = date.getDate(); // 日
  let hour = date.getHours(); // 时
  hour = hour < 10 ? "0" + hour : hour; // 如果只有一位，则前面补零
  let minute = date.getMinutes(); // 分
  minute = minute < 10 ? "0" + minute : minute; // 如果只有一位，则前面补零
  let second = date.getSeconds(); // 秒
  second = second < 10 ? "0" + second : second; // 如果只有一位，则前面补零
  return `${year}${month}${day}${hour}${minute}${second}`;
}

export function formatYYYYMMDD(value) {
  let date = new Date(value);
  let year = date.getFullYear(); // 年
  let month = date.getMonth() + 1; // 月
  month = month < 10 ? "0" + month : month;
  let day = date.getDate(); // 日
  day = day < 10 ? "0" + day : day;
  return `${year}-${month}-${day}`;
}

export function trimString(str) {
  return str.replace(/^\s+|\s+$/g, "");
}

/**
 * 日期格式化
 */
 export function transDateFormat(dateOrStr, format = 'yyyy-MM-dd hh:mm:ss') {
  let date = dateOrStr;
  if (typeof dateOrStr == 'string') {
    date = new Date(dateOrStr)
  }
  if (!!date && date !== 'Invalid Date') {
    var o = {
      'M+': date.getMonth() + 1, // month
      'd+': date.getDate(), // day
      'h+': date.getHours(), // hour
      'm+': date.getMinutes(), // minute
      's+': date.getSeconds(), // second
      'q+': Math.floor((date.getMonth() + 3) / 3), // quarter
      'S': date.getMilliseconds() // millisecond
    }
    if (/(y+)/.test(format)) {
      format = format.replace(RegExp.$1,
        (date.getFullYear() + '').substr(4 - RegExp.$1.length))
    }
    for (var k in o) {
      if (new RegExp('(' + k + ')').test(format)) {
        format = format.replace(RegExp.$1,
          RegExp.$1.length === 1 ? o[k]
            : ('00' + o[k]).substr(('' + o[k]).length))
      }
    }
    return format
  }
  return ''
}