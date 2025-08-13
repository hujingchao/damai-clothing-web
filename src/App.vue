<template>
  <div id="app">
    <keep-alive :include="cachedViews">
      <router-view v-if="isRouteAlive" />
    </keep-alive>
  </div>
</template>

<script>
export default {
  name: "App",
  provide() {
    return {
      reload: this.reload,
    };
  },
  data() {
    return {
      isRouteAlive: true,
      cachedViews: ["mainContent"],
    };
  },
  created() {
    // window.onbeforeunload = function (e) {
    //   // 注意这里要替换成自己的当前页面的路由
    //   e = e || window.event;
    //   // 兼容IE8和Firefox 4之前的版本
    //   if (e) {
    //     e.returnValue = "系统将不会对您的操作进行任何保存，确定离开？";
    //   }
    //   // Chrome, Safari, Firefox 4+, Opera 12+ , IE 9+
    //   return "系统将不会对您的操作进行任何保存，确定离开？";
    // };
  },
  methods: {
    reload() {
      this.isRouteAlive = false;
      this.$nextTick(() => {
        this.isRouteAlive = true;
      });
    },
  },
};
</script>

<style lang="scss">
body .el-table th.gutter {
  display: table-cell !important;
}

.myLabelClassName {
  color: black;
  font-size: 14px;
}
</style>