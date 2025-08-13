<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialog" title="选择" destroy-on-close width="90%" top="50px" :close-on-click-modal="false">

    <eList ref="eList" v-if="dialog" :selMode="selMode" :selStatus="selStatus" :selMultiple="selMultiple" :excludeIds="excludeIds" @chooseData="handleReturnData"></eList>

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
    selStatus: {
      type: String,
      default: "",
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