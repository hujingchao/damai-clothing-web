<template>
  <el-button :type="type"
             :size="size"
             :loading="loading"
             :disabled="disabled"
             :round="round"
             :circle="circle"
             :icon="icon"
             :native-type="nativeType"
             :autofocus="autofocus"
             :plain="plain"
             @click="clickEvent">
    <template v-if="!$slots.default && !circle">{{title}}</template>
    <slot v-else></slot>
    <slot name="titleBehind"></slot>
  </el-button>
</template>

<script>
export default {
  name: "el-save-and-new-button",
  props: {
    title: {
      type: String,
      default: "保存新增",
    },
    type: {
      type: String,
      default: "success",
    },
    plain: {
      type: Boolean,
      default: true,
    },
    size: {
      type: String,
      default: 'mini'
    },
    loading: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    round: {
      type: Boolean,
      default: false
    },
    circle: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String,
      default: 'el-icon-folder-add'
    },
    autofocus: {
      type: Boolean,
      default: false
    },
    nativeType: {
      type: String,
      default: 'button'
    }
  },
  data() {
    return {};
  },
  methods: {
    clickEvent(evt) {
      this.$emit("click", evt);
    },
  },
};
</script>

<style>
</style>