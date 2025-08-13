export class BigDecimal {
  constructor(val){
    this.val = val
  }

  MathToFixed(num, decimal) {
    return parseFloat(Math.round(num, decimal)).toFixed(decimal)
  }
  /**
   * 乘法
   * @param {*} num 
   * @returns 
   */
  accMul(num) {
    if (!num || !this.val) {
      return 0
    }
    let m = 0,
      s1 = num.toString(),
      s2 = this.val.toString()
    try {
      let arr = s1.split(".")
      if (arr.length === 2) {
        m += arr[1].length
      }
    } catch (e) {
      throw e
    }
    try {
      let arr2 = s2.split(".")
      if (arr2.length === 2) {
        m += arr2[1].length
      }
    } catch (e) {
      throw e
    }
    this.val = Number(s1.replace(".", "") * Number(s2.replace(".", ""))) / Math.pow(10, m)
    return this
  }

  /**
   * 加法
   * @param {*} num
   * @returns 
   */
  accAdd(num) {
    let baseNum, baseNum1, baseNum2;
    try {
      baseNum1 = this.val.toString().split(".")[1].length;
    } catch (e) {
      baseNum1 = 0;
    }
    try {
      baseNum2 = num.toString().split(".")[1].length;
    } catch (e) {
      baseNum2 = 0;
    }
    baseNum = Math.pow(10, Math.max(baseNum1, baseNum2));
    this.val = (this.val * baseNum + num * baseNum) / baseNum;
    return this
  }

  /**
   * 减法
   * @param {*} num 
   * @returns 
   */
  accSub(num) {
    let baseNum, baseNum1, baseNum2;
    let precision; // 精度 
    try {
      baseNum1 = this.val.toString().split(".")[1].length;
    } catch (e) {
      baseNum1 = 0;
    }
    try {
      baseNum2 = num.toString().split(".")[1].length;
    } catch (e) {
      baseNum2 = 0;
    }
    baseNum = Math.pow(10, Math.max(baseNum1, baseNum2));
    precision = (baseNum1 >= baseNum2) ? baseNum1 : baseNum2;
    this.val = ((this.val * baseNum - num * baseNum) / baseNum).toFixed(precision);
    return this
  }

  /**
   * 除法
   * @param {*} num 
   * @returns 
   */
  accDiv(num) {
    let baseNum1 = 0
    let baseNum2 = 0;
    try {
      baseNum1 = this.val.toString().split(".")[1].length;
    } catch (e) {
      baseNum1 = 0;
    }
    try {
      baseNum2 = num.toString().split(".")[1].length;
    } catch (e) {
      baseNum2 = 0;
    }
    let baseNum3 = Number(this.val.toString().replace(".", ""));
    let baseNum4 = Number(num.toString().replace(".", ""));
    this.val = (baseNum3 / baseNum4) * Math.pow(10, baseNum2 - baseNum1);
    return this
  }
}
