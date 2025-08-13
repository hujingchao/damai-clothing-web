<template>
  <el-dialog title="发起流程" :visible.sync="initiationProcessDialogVisible" append-to-body :close-on-click-modal="false" :close-on-press-escape="false" width="30%" :before-close="handleClose1">
    <h4 style="margin-left: 30px">是否确认发起流程？</h4>
    <el-form ref="form" label-width="120px">
      <el-form-item :label="'抄送人' + (index + 1)" v-for="(childNode, index) in childNodes" :key="index">
        <span v-if="childNode.ccSelfSelectFlag == 0">
          <span v-for="(nodeUser, index) in nextChildNode.nodeUserList" :key="index">
            {{ nodeUser.name }}
          </span>
        </span>
        <span v-if="childNode.ccSelfSelectFlag == 1">
          <el-select v-model="childNode.nodeUserIds" multiple placeholder="请选择" size="mini">
            <el-option v-for="item in employees" :key="item.id" :label="item.employeeName" :value="item.id">
            </el-option>
          </el-select>
        </span>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-cancel-button @click="cancelWorkFlow">取 消</el-cancel-button>
      <el-save-button @click="doStartWorkFlow" :loading="startFlowLoading">确 定</el-save-button>
    </span>
  </el-dialog>
</template>


<script>
import { mapGetters } from "vuex";
import { getEmployees } from "@/api/workflow/flowable";
export default {
  props: {
    workFlow: {
      default: () => [],
    },
  },
  inject: ["api"],
  data() {
    return {
      initiationProcessDialogVisible: false,
      startFlowLoading: false,
      ids: [],
      childNodes: [],
      billStatus: null,
      employees: [],
      isBatch: false,
    };
  },
  created() {
    getEmployees().then((res) => {
      this.employees = res.data;
    });
  },
  computed: {
    ...mapGetters(["userObj"]),
  },
  methods: {
    cancelWorkFlow() {
      this.initiationProcessDialogVisible = false;
      if (!this.isBatch) {
        this.$emit("showView", null);
      } else {
        this.$emit("resetList");
      }
    },
    doStartWorkFlow() {
      this.startFlowLoading = true;
      if (this.isBatch) {
        this.api
          .batchDoAction({
            ids: this.ids,
            workFlow: this.workFlow,
            workFlowId: this.workFlow.id,
            status: this.billStatus,
            billStatus: this.billStatus,
            userId: this.userObj.id,
            childNodes: this.childNodes,
          })
          .then((res) => {
            this.$notify({
              title: "成功",
              message: "流程发起成功",
              type: "success",
            });
            this.startFlowLoading = false;
            this.initiationProcessDialogVisible = false;
            this.$emit("resetList");
          })
          .catch((err) => {
            this.startFlowLoading = false;
            this.$notify.error({
              title: "错误",
              message: "流程发起失败",
            });
          });
      } else {
        let obj = { ...this.formData };
        obj.workFlowId = this.workFlow.id;
        obj.userId = this.userObj.id;
        obj.childNodes = this.childNodes;
        obj.workFlow = this.workFlow;
        this.api
          .doAction(obj)
          .then((res) => {
            this.$notify({
              title: "成功",
              message: "流程发起成功",
              type: "success",
            });
            this.startFlowLoading = false;
            this.initiationProcessDialogVisible = false;
            this.$emit("showView", res.data);
          })
          .catch((err) => {
            this.startFlowLoading = false;
            this.$notify.error({
              title: "错误",
              message: "流程发起失败",
            });
          });
      }
    },
    handleClose1(done) {
      done();
    },
  },
};
</script>
