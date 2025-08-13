<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialog" title="选择供应商" destroy-on-close width="80%" top="50px" :close-on-click-modal="false" style="text-align: center;">

    <eList ref="eList" v-if="dialog" :selMode="selMode" :selMultiple="selMultiple" :excludeIds="excludeIds" @chooseData="handleReturnData"></eList>

  </el-dialog>
</template>

<script>
const eList = () => import('./index.vue');

export default {
  components: { eList },
  props: {
    selMode: {
      type: Boolean,
      default: false,
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
    excludeIds: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
    }
  },
  methods: {
    handleReturnData(data) {
      console.log("🚀 ~ file: listDialog.vue:39 ~ handleReturnData ~ data:", data)
      this.$emit("chooseData", data);
    },
  },
}
</script>

<style scoped>
::v-deep .el-dialog__body {
  padding: 0px 20px;
}
</style>