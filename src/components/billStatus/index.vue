<template>
  <div class="circle"
       :style="customerStyle">{{status}}</div>
</template>

<script>
export default {
  name: 'billStatus',
  props: {
    // 状态文本
    status: {
      type: String,
      required: true
    },
    // 字体颜色
    color: {
      type: String,
      default: '#ff0000'
    },
    // 外框颜色
    borderColor: {
      type: String,
      default: '#ff0000'
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: 'rgba(255, 255, 255, 0.1)'
    },
    // 字体的加粗
    fontWeight: {
      type: String,
      default: '900'
    },
    // ⚪的直径
    diameter: {
      type: String,
      default: '60px'
    },
    // 距离父容器顶部的位置
    top: {
      type: String,
      default: '50px'
    },
    // 距离父容器左侧的位置
    left: {
      type: String,
      default: '50px'
    },
    zIndex: {
      type: Number,
      default: 9999999999999999
    },
    // 文字倾斜角度
    rotate: {
      type: String,
      default: '-15deg'
    }
  },
  computed: {
    customerStyle() {
      return `border: 2px solid ${this.borderColor};background-color: ${this.backgroundColor};color: ${this.color};font-weight: ${this.fontWeight};width: ${this.diameter};height: ${this.diameter};top: ${this.top};left: ${this.left};z-index: ${this.zIndex};transform: rotate(${this.rotate});-ms-transform: rotate(${this.rotate});-moz-transform: rotate(${this.rotate});-webkit-transform: rotate(${this.rotate});-o-transform: rotate(${this.rotate});`
    }
  },
  data() {
    return {

    }
  }
}
</script>

<style scoped>
.circle {
  position: absolute;
  border-radius: 50%;
  /*flex 布局*/
  display: flex;
  /*实现垂直居中*/
  align-items: center;
  /*实现水平居中*/
  justify-content: center;
}
</style>