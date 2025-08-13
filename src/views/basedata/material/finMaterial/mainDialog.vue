<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialogVisible" :title="titleMap[dialogStatus]" top="30px" width="80%" :before-close="beforeClose">
  
    <mainForm ref="mainForm" :mtrlDetailId="mtrlDetailId" :dialogStatus="dialogStatus" :isDialog="isDialog" :isRead="isRead" @changeDialogStatus="changeDialogStatus"></mainForm>

  </el-dialog>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  components: {
    mainForm,
  },
  data() {
    return {
      dialogVisible: false,
      dialogStatus: null,
      titleMap: {
        add: `新增`,
        edit: `编辑`,
        view: `详情`,
      },
      mtrlDetailId: null,
      isDialog: true,
      isRead: false,
    };
  },
  methods: {
    beforeClose(done) {
      this.resetForm();

      this.$emit("refreshList");

      done();
    },
    resetForm() {
      this.dialogVisible = false;
      this.dialogStatus = null;
      this.mtrlDetailId = null;
      this.isRead = false;
    },
    changeDialogStatus(value) {
      this.dialogStatus = value;
    }
  }
}
</script>

<style scoped>
::v-deep .el-dialog__body {
  padding-top: 0px;
  padding-left: 10px;
  padding-right: 10px;
  padding-bottom: 20px;
}
</style>