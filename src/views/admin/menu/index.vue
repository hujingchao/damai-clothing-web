<template>
  <div style="padding: 0px 20px;">
  <!-- <container :is-back-to-top="true"> -->
    <el-row :gutter="10">
      <el-col :sm="24" :xs="48">
        <menus @menuClick="menuClick" @resetPermission="resetPermission"></menus>
      </el-col>
    </el-row>
  <!-- </container> -->
  </div>
</template>

<script>
import Menus from "./components/Menu";
import Permission from "./components/Permission";

export default {
  name: "sysMenuList",
  components: { Menus, Permission },
  data() {
    return {};
  },
  methods: {
    menuClick(row) {
      // // this.$refs.routePermission.menuClick(row)
      // this.$refs.buttonPermission.menuClick(row);
    },
    resetPermission() {
      // this.menuName = undefined;
      // // this.$refs.routePermission.resetPermission()
      // this.$refs.buttonPermission.resetPermission();
    },
  },
};
</script>

<style scoped>
.box-card {
  margin-bottom: 20px;
}
</style>

