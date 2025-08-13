<template>
  <div class="container">
    <div class="header">
      <slot name="header"></slot>
    </div>
    <div class="body">
      <slot></slot>
    </div>
    <div class="footer">
      <slot name="footer"></slot>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    headerNeedBottomLine: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {

    }
  }
};
</script>
<style scoped>
.container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  /* background: rgb(240, 242, 245); */
}
.header {
  /* border-bottom: 1px solid #e4e7ed; */
  /* background: rgb(240, 242, 245); */
  padding: 10px 20px;
}
.body {
  height: calc(100% - 85px);
  padding: 0 20px 0 20px;
  overflow: auto;
}
.body > div {
  height: 100%;
}
.footer {
  /* background: rgb(240, 242, 245); */
  position: absolute;
  padding: 0 20px;
  bottom: 0;
  width: 100%;
  z-index: 99;
}
</style>
