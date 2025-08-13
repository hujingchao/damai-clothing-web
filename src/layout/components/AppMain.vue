<template>
  <section class="app-main">
    <transition name="fade-transform" mode="out-in">
      <keep-alive :include="cachedViews" :exclude="unCachedViews">
        <router-view :key="key" />
      </keep-alive>
    </transition>
  </section>
</template>
<script>
export default {
  name: "mainContent",
  components: {},
  computed: {
    cachedViews() {
      return this.$store.state.tagsView.cachedViews;
    },
    unCachedViews() {
      return this.$store.state.tagsView.unCachedViews;
    },
    key() {
      return this.$route.fullPath;
    },
  },
  data() {
    return {};
  },
  props: {},
  watch: {},
  methods: {},
};
</script>
<style scoped>
.app-main {
  z-index: 88;
  /*84 = navbar + tags-view = 50 +34 */
  min-height: calc(100vh - 84px);
  width: 100%;
  position: relative;
  overflow: hidden;
  border-left: 1px solid rgb(240, 242, 245);
}
</style>
