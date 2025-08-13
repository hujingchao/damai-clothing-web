<template>
  <div>
    <el-dialog v-dialogDrag
               :append-to-body="true"
               :visible.sync="dialog"
               :title="'表单详情'"
               width="1200px"
               top="30px"
               :close-on-click-modal="false">
      <el-form :model="tform"
               :rules="trules"
               ref="tform"
               size="small"
               label-width="100px"
               :inline="true"
               @submit.native.prevent>
        <el-row style="margin-top: 10px">
          <el-col :span="22">
            <el-row>
              <el-col :span="12">
                <div>
                  <el-form-item label="审批结果"
                                prop="result">
                    <el-radio-group v-model="tform.result">
                      <el-radio :label="true">通过</el-radio>
                      <el-radio :label="false">驳回</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </div>
                <div>
                  <el-form-item label="审批意见"
                                prop="opinion">
                    <el-input type="textarea"
                              v-model="tform.opinion"
                              style="width: 400px"></el-input>
                  </el-form-item>
                  <el-form-item v-if="isOverduePayment"
                                label="异常">
                    <el-tag type="danger">该客户存在超账期未付款情况！</el-tag>
                  </el-form-item>
                </div>
              </el-col>
              <el-col :span="12">
                <el-form-item label="签名">
                  <div style="border: 1px solid #cdcdcd">
                    <vue-esign ref="esign"
                               :width="450"
                               :height="200"
                               :isCrop="false"
                               :lineWidth="6"
                               :lineColor="'#000000'"
                               :bgColor="'#ffffff'" />
                  </div>
                  <el-cancel-button @click="handleReset">清空画板</el-cancel-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-col>
        </el-row>
        <el-row type="flex"
                justify="center"
                style="margin-top: 30px; margin-bottom: 20px">
          <el-col :span="22"
                  style="text-align: center">
            <el-save-button :loading="isLoading"
                            @click="toNext">确 认</el-save-button>
            <el-cancel-button @click="dialog = false">取 消</el-cancel-button>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { signature } from "@/api/workflow/flowable";
export default {
  props: ["sub_this", "userObj", "workFlow"],

  props: {
    sub_this: {},
    userObj: {},
    workFlow: {},
    isOverduePayment: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialog: false,
      formData: {},
      trules: {
        result: [
          { required: true, message: "请选择审批结果", trigger: "change" },
        ],
        opinion: [
          { required: true, message: "请填写审批意见", trigger: "blur" },
        ],
      },
      isLoading: false,
      tform: {
        userId: this.userObj.id,
        result: true,
        opinion: null,
        imgPath: null,
      },
      ids: [],
      billStatus: null,
      isBatch: false,
    };
  },
  inject: ["api"],
  methods: {
    realToNext() {
      this.$refs.esign
        .generate()
        .then((data) => {
          signature({
            imgStr: data
          }).then((res) => {
            this.$refs["tform"].validate((valid) => {
              if (valid) {
                if (!res) {
                  this.$message({
                    message: "签名上传失败",
                    type: "warning",
                  });
                  return;
                }
                this.isLoading = true;
                this.tform.imgPath = res.data;
                if (this.isBatch) {
                  let data = {
                    workFlow: this.workFlow,
                    billStatus: this.billStatus,
                    ids: this.ids,
                    childNodeApprovalResult: this.tform,
                    userId: this.userObj.id,
                  };
                  this.api
                    .batchDoAction(data)
                    .then((res) => {
                      this.$notify({
                        title: "审批成功！",
                        type: "success",
                        duration: 2500,
                      });
                      this.isLoading = false;
                      this.dialog = false;
                      this.sub_this.resetList();
                    })
                    .catch((err) => {
                      this.$notify.error({
                        title: "审批错误！",
                        duration: 2500,
                      });
                      this.isLoading = false;
                    });
                } else {
                  let obj = { ...this.formData };
                  obj.childNodeApprovalResult = this.tform;
                  obj.userId = this.userObj.id;
                  obj.workFlow = this.workFlow;
                  this.api
                    .doAction(obj)
                    .then((res) => {
                      this.$notify({
                        title: "审批成功！",
                        type: "success",
                        duration: 2500,
                      });
                      this.isLoading = false;
                      this.dialog = false;
                      this.$emit("showView", res.data);
                    })
                    .catch((err) => {
                      this.$notify.error({
                        title: "审批错误！",
                        duration: 2500,
                      });
                      this.isLoading = false;
                    });
                }
              } else {
                return false;
              }
            });
          });
        })
        .catch(() => {
          this.$message({
            message: "请签名",
            type: "warning",
          });
        });
    },
    toNext() {
      if (this.tform.result && this.isOverduePayment) {
        this.$confirm("该客户存在超账期未付款的情况，确认通过？", "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.realToNext();
        });
      } else {
        this.realToNext();
      }
    },
    handleReset() {
      this.$refs.esign.reset();
    },
  },
};
</script>
<style scoped>
</style>
