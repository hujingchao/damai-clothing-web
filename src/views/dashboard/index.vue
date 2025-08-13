<template>
  <div class="dashboard-container">
    <component :is="currentRole" />
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import adminDashboard from "./admin";
import editorDashboard from "./editor";
import commonDashboard from "./common";

export default {
  name: "Dashboard",
  components: { adminDashboard, editorDashboard, commonDashboard },
  data() {
    return {
      currentRole: "commonDashboard",
    };
  },
  computed: {
    ...mapGetters(["roles"]),
  },
  created() {
    if (!this.roles.includes("admin")) {
      this.currentRole = "commonDashboard";
    }
  },
};
</script>

<style lang="scss" scoped>
.dashboard-container {
  height: calc(100vh - 84px);
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
}

.fix-float:after {
  clear: both;
}

::-webkit-scrollbar {
  width: 0 !important;
}

::-webkit-scrollbar {
  width: 0 !important;
  height: 0;
}
</style>
