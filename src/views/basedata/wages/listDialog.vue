<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialog" title="选择工价" destroy-on-close width="80%" top="50px" :close-on-click-modal="false" style="text-align: center;">

    <eList ref="eList" v-if="dialog" :selMode="selMode" :selStatus="selStatus" :selEnable="selEnabled" :selMultiple="selMultiple" @chooseData="handleReturnData"></eList>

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
    selEnabled: {
      type: Boolean,
      default: null,
    },
    selMultiple: {
      type: Boolean,
      default: true,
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