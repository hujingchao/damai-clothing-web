<template>
  <el-dialog title="发起流程"
             :visible.sync="initiationProcessDialogVisible"
             append-to-body
             :close-on-click-modal="false"
             :close-on-press-escape="false"
             width="30%"
             :before-close="handleClose1">
    <h4 style="margin-left: 30px">是否确认发起流程？</h4>
    <el-form ref="form"
             label-width="120px">
      <el-form-item :label="'抄送人' + (index + 1)"
                    v-for="(childNode, index) in childNodes"
                    :key="index">
        <span v-if="childNode.ccSelfSelectFlag == 0">
          <span v-for="(nodeUser, index) in nextChildNode.nodeUserList"
                :key="index">
            {{ nodeUser.name }}
          </span>
        </span>
        <span v-if="childNode.ccSelfSelectFlag == 1">
          <el-select v-model="childNode.nodeUserIds"
                     multiple
                     placeholder="请选择"
                     size="mini">
            <el-option v-for="item in employees"
                       :key="item.id"
                       :label="item.employeeName"
                       :value="item.id">
            </el-option>
          </el-select>
        </span>
      </el-form-item>
    </el-form>
    <span slot="footer"
          class="dialog-footer">
      <el-cancel-button @click="initiationProcessDialogVisible = false">取 消</el-cancel-button>
      <el-save-button @click="doStartWorkFlow"
                      :loading="startFlowLoading">确 定</el-save-button>
    </span>
  </el-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import { getCCNode, startWorkFlow, getEmployees } from "@/api/workflow/flowable";
export default {
  props: {
    workFlow: {
      default: () => [],
    },
  },
  data() {
    return {
      initiationProcessDialogVisible: false,
      childNodes: [],
      startFlowLoading: false,
      formData: [],
      employees: [],
    };
  },
  created() {
    getEmployees().then((employees) => {
      this.employees = employees;
    });
  },
  computed: {
    ...mapGetters(["userObj"]),
  },
  methods: {
    doStartWorkFlow() {
      this.startFlowLoading = true;
      startWorkFlow({
        workFlowId: this.workFlow.id,
        userId: this.userObj.id,
        formData: this.formData,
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
    },
    handleClose1(done) {
      done();
    },
  },
};
</script>