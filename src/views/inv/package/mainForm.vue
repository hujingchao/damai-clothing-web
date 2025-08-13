<template>
  <div class="app-container"
       style="padding-top: 0px;">
    <div style="padding: 10px 0px; display: flex;"
         v-if="!!isApprove && !!workFlow && form.billStatus == 1">
      <span style="font-size: 14px;">审批流程：</span>
      <el-steps :active="nodeActiveIdx"
                align-center>
        <el-step :title="item.nodeName"
                 :description="item.nodeUsers"
                 v-for="(item, index) in nodeList"
                 :key="index"></el-step>
      </el-steps>
    </div>

    <vxe-toolbar ref="xToolbar"
                 v-if="!isDialog">
      <template #buttons>
        <el-button type="primary"
                   size="mini"
                   :loading="loading"
                   @click="confirmEvent"
                   v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认
        </el-button>
        <el-button type="primary"
                   size="mini"
                   :loading="loading"
                   @click="toEdit"
                   style="margin-left: 10px;"
                   v-if="dialogStatus == 'view' && form.billStatus != 1 && form.billStatus != 2 && !isApprove">修改
        </el-button>
        <el-button type="warning"
                   size="mini"
                   :loading="loading"
                   @click="doSubmit"
                   style="margin-left: 10px;"
                   v-if="dialogStatus == 'view' && (form.billStatus == 0 || form.billStatus == 3) && !isApprove">提交</el-button>
        <el-button type="danger"
                   size="mini"
                   :loading="loading"
                   @click="doUnAudit"
                   style="margin-left: 10px;"
                   v-if="dialogStatus == 'view' && form.billStatus == 2 && !isApprove">反审核</el-button>
        <el-button type="primary"
                   plain
                   size="mini"
                   @click="toList"
                   style="margin-left: 10px;"
                   v-if="!isApprove || !workFlow">列表</el-button>

        <el-button type="success"
                   size="mini"
                   :loading="loading"
                   v-if="dialogStatus == 'view' && form.billStatus == 1 && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton"
                   @click="approvalFunc">审批</el-button>
        <el-button type="primary"
                   plain
                   size="mini"
                   :loading="loading"
                   v-if="dialogStatus == 'view' && !!isApprove && !!workFlow"
                   @click="toApproving">列表</el-button>
        <el-button v-if="form.billStatus == 2"
                   @click="printPackageNoEvent(form)"
                   :disabled="loading"
                   size="mini"
                   type="primary">打印包号</el-button>

      </template>
    </vxe-toolbar>

    <el-form :model="form"
             :rules="rules"
             ref="form"
             label-width="100px"
             style="height: 80vh; margin-top: 4px;">
      <div style="height: 100%; width: 100%; display: flex; justify-content: flex-start;">
        <div style="width: 100%;"
             class="mainCls"
             id="cutMainDiv">
          <el-card id="cutFirstCard">
            <div slot="header"
                 class="clearfix">
              <span>基本信息</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="单号"
                              prop="no">
                  <el-input v-model="form.no"
                            placeholder="请输入单号"
                            style="width: 300px;"
                            :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="打包日期"
                              prop="packTime">
                  <el-date-picker align="right"
                                  type="date"
                                  :picker-options="pickerOptions"
                                  v-model="form.packTime"
                                  value-format="yyyy-MM-dd"
                                  placeholder="请选择打包日期"
                                  style="width: 300px;"
                                  :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="备注"
                              prop="remark">
                  <el-input type="textarea"
                            style="width: 80%;"
                            v-model="form.remark"
                            :disabled="dialogStatus == 'view'"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="cutSecondCard"
                   style="margin-top: 10px;">
            <div slot="header"
                 class="clearfix">
              <span>包装信息</span>
            </div>
            <el-row :gutter="20">
              <el-col :span="24">
                <vxe-toolbar>
                  <template #buttons>
                    <el-button size="mini"
                               type="primary"
                               plain
                               icon="el-icon-circle-plus-outline"
                               @click="insertEvent"
                               v-if="dialogStatus != 'view'">新增行</el-button>
                    <el-button size="mini"
                               type="danger"
                               plain
                               icon="el-icon-remove-outline"
                               @click="removeEvent"
                               v-if="dialogStatus != 'view'">删除行</el-button>
                  </template>
                </vxe-toolbar>
                <el-table ref="table"
                          :data="form.packageItems"
                          border
                          @selection-change="selectionChangeEvent"
                          class="table-row">
                  <el-table-column type="selection"
                                   align="center"
                                   width="55"></el-table-column>
                  <el-table-column label="名称"
                                   resizable
                                   align="center"
                                   prop="productName"
                                   min-width="100"></el-table-column>
                  <el-table-column label="颜色"
                                   resizable
                                   align="center"
                                   prop="color"
                                   min-width="60"></el-table-column>
                  <el-table-column label="尺码"
                                   resizable
                                   align="center"
                                   prop="specification"
                                   min-width="60"></el-table-column>
                  <el-table-column label="单位"
                                   resizable
                                   align="center"
                                   prop="unitName"
                                   min-width="60"></el-table-column>
                  <el-table-column label="库存数"
                                   resizable
                                   align="center"
                                   prop="allQty"
                                   min-width="60"></el-table-column>
                  <el-table-column label="打包数量"
                                   resizable
                                   align="center"
                                   prop="usedQty"
                                   min-width="100">
                  </el-table-column>
                  <el-table-column label="每包数"
                                   resizable
                                   align="center"
                                   prop="perQty"
                                   min-width="100">
                    <template slot-scope="scope">
                      <el-form-item label-width="0"
                                    :prop="'packageItems.' + scope.$index + '.perQty'"
                                    :rules="rules.perQty">
                        <el-input-number class="clear-bg"
                                         v-model="scope.row.perQty"
                                         @change="(currentValue, oldValue) => usedQtyAndPerQtyChangeEvent(currentValue, oldValue, scope.row, 'perQty')"
                                         style="width: 100%;"
                                         :controls="false"
                                         placeholder="请输入"
                                         :disabled="dialogStatus == 'view'"></el-input-number>
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column label="包数"
                                   resizable
                                   align="center"
                                   prop="count"
                                   min-width="60">
                    <template slot-scope="scope">
                      <el-form-item label-width="0"
                                    :prop="'packageItems.' + scope.$index + '.count'"
                                    :rules="rules.count">
                        <el-input-number class="clear-bg"
                                         v-model="scope.row.count"
                                         @change="(currentValue, oldValue) => countChangeEvent(currentValue, oldValue, scope.row)"
                                         style="width: 100%;"
                                         :controls="false"
                                         placeholder="请输入"
                                         :disabled="dialogStatus == 'view'"></el-input-number>
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column label="仓库"
                                   resizable
                                   align="center"
                                   prop="repositoryName"
                                   min-width="60"></el-table-column>
                  <el-table-column label="货位"
                                   resizable
                                   align="center"
                                   prop="positionName"
                                   min-width="60"></el-table-column>
                </el-table>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="cutFourthCard"
                   style="margin-top: 10px;">
            <div slot="header"
                 class="clearfix">
              <span>包号信息</span>
            </div>
            <el-table :data="form.packageNos"
                      border
                      class="table-row">
              <el-table-column label="序号"
                               resizable
                               align="center"
                               type="index"
                               width="55" />
              <el-table-column label="包号"
                               resizable
                               align="center"
                               prop="packageNo"
                               min-width="100"></el-table-column>
            </el-table>
          </el-card>
        </div>
      </div>
    </el-form>

    <submitProcess ref="submitProcess"
                   :workFlow="workFlow"
                   @showView="showView"></submitProcess>
    <approval ref="approval"
              :sub_this="sup_this"
              :userObj="userObj"
              :workFlow="workFlow"
              @showView="showView"></approval>

    <printPackageNo ref="printPackageNoRef"
                    :packages="packages" />

    <chooseInventory ref="chooseInventoryRef"
                     :selectedIds="form.packageItems.map(t=>t.invId)"
                     @chooseData="returnInventoryEvent" />
  </div>
</template>

<script>
import {
  add,
  update,
  detail,
  submit,
  unAudit,
  doAction,
  listPackageNoById
} from "@/api/inv/invPackage";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getProcessChain,
} from "@/api/workflow/flowable";
import { mapGetters } from "vuex";
import { getNowTimeLineStr } from "@/api/guid";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";
import printPackageNo from '@/views/inv/package/components/printPackageNo'

import { parseDate } from "@/utils"

export default {
  name: "packageMainForm",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
      type: String,
      default: null,
    },
    srcId: {
      type: String,
      default: null,
    },
    isApprove: {
      type: Boolean,
      default: false,
    },
    isDialog: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    submitProcess,
    approval,
    printPackageNo,
    chooseInventory: () => import("@/views/components/chooseInventory")
  },
  computed: {
    ...mapGetters(["userObj"]),
  },
  provide() {
    return {
      api: {
        doAction: doAction,
      },
    };
  },
  data() {
    const checkUsedQty = (rule, value, callback) => {
      if (!value || value <= 0) {
        return callback(new Error("总数量必须大于0！"));
      }
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.packageItems[index];
      if (row.allQty < value) {
        return callback(new Error(`总数量不能大于${row.allQty}`));
      }
      callback();
    };
    const checkPerQty = (rule, value, callback) => {
      if (!value || value <= 0) {
        return callback(new Error("每包数量必须大于0！"));
      }
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.packageItems[index];
      if (value > row.usedQty) {
        return callback(new Error(`每包数量不能大于${row.usedQty}`));
      }
      callback();
    };
    const checkCount = (rule, value, callback) => {
      if (!value || value <= 0) {
        return callback(new Error("包数必须大于0！"));
      }
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.packageItems[index];
      if (row.usedQty > row.allQty) {
        return callback(new Error("打包数量不能超过库存数量！"));
      }
      callback();
    };
    return {
      workFlow: null,
      nodeList: [],
      nodeActiveIdx: 0,
      sup_this: this,
      loading: false,
      pickerOptions: {
        shortcuts: [
          {
            text: "今天",
            onClick(picker) {
              picker.$emit("pick", new Date());
            },
          },
          {
            text: "明天",
            onClick(picker) {
              const date = new Date();
              date.setTime(date.getTime() + 3600 * 1000 * 24);
              picker.$emit("pick", date);
            },
          },
          {
            text: "一周后",
            onClick(picker) {
              const date = new Date();
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 7);
              picker.$emit("pick", date);
            },
          },
        ],
      },
      form: {
        id: null,
        no: null,
        packerId: null,
        packer: null,
        packTime: null,
        remark: null,
        /** 包装单分录 */
        packageItems: [],
        /** 包号信息 */
        packageNos: [],
      },
      rules: {
        packTime: [
          { required: true, message: "请选择打包日期", trigger: "blur" },
        ],
        usedQty: [
          { required: true, message: "请输入总数量", trigger: "blur" },
          { validator: checkUsedQty, trigger: "blur" },
        ],
        perQty: [
          { required: true, message: "请输入每包数量", trigger: "blur" },
          { validator: checkPerQty, trigger: "blur" },
        ],
        count: [
          { required: true, message: "请输入包数", trigger: "blur" },
          { validator: checkCount, trigger: "blur" },
        ],
      },
      activeTabName: "first",
      /** 需要打印的包号 */
      packages: [],
      /** 选中行 */
      selectedRow: [],
    };
  },
  created() {
    this.init();
  },
  methods: {
    /** 确定事件 */
    confirmEvent() {
      if (this.dialogStatus == "add") {
        this.doSave();
      } else {
        this.doEidt();
      }
    },
    showView(val) {
      this.loading = false;
      if (!!val) {
        this.form.billStatus = val.billStatus;
        this.form.id = val.id;
      }

      this.getDetail(this.form.id);

      this.$store.dispatch("setApprovingCount", 0);
    },
    toApproving() {
      this.$router.push({
        path: "/approving/approving",
        query: {},
      });
    },
    approvalFunc() {
      this.$refs.approval.isBatch = false;
      this.$refs.approval.formData = this.form;
      this.$refs.approval.billStatus = 2;
      this.$refs.approval.dialog = true;
    },
    doUnAudit() {
      this.loading = true;
      unAudit(this.form.id)
        .then((res) => {
          this.loading = false;

          this.$notify({
            title: "提交成功",
            type: "success",
            duration: 2500,
          });

          this.getDetail(this.form.id);
        })
        .catch((err) => {
          this.loading = false;
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["prdPackageList"],
          });
        });
    },
    doSubmit() {
      if (!this.workFlow) {
        this.loading = true;
        submit(this.form.id)
          .then((res) => {
            this.loading = false;

            this.form.billStatus = res.data.billStatus;
            this.form.id = res.data.id;

            this.$notify({
              title: "提交成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail(this.form.id);
          })
          .catch((err) => {
            this.loading = false;
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["prdPackageList"],
            });
          });
      } else {
        this.loading = true;
        let form = { ...this.form };
        form.billStatus = 1;
        let queryData = { workFlowId: this.workFlow.id };
        getCCNode(queryData).then((res) => {
          if (!!res && !!res.data) {
            res.data.map((c) => {
              if (c.ccSelfSelectFlag === "1") {
                c.nodeUserIds = [];
                if (c.nodeUserList.length > 0) {
                  c.nodeUserList.map((n) => {
                    c.nodeUserIds.push(n.targetId);
                  });
                }
              }
            });
            this.$refs.submitProcess.childNodes = res.data;
          }
        });
        this.$refs.submitProcess.formData = form;
        this.$refs.submitProcess.isBatch = false;
        this.$refs.submitProcess.initiationProcessDialogVisible = true;
      }
    },
    /** 修改事件 */
    toEdit() {
      const view = this.$route;
      this.$store
        .dispatch("tagsView/delView", view)
        .then(({ visitedViews }) => {
          const editFullPath =
            this.$route.fullPath.substring(
              0,
              this.$route.fullPath.lastIndexOf("/") + 1
            ) + "edit";
          this.$router.push({
            path: editFullPath,
            query: {
              id: this.form.id,
              dialogStatus: "edit",
            },
          });
        });
    },
    /** 初始化事件 */
    init() {
      this.resetForm();

      if (this.dialogStatus == "edit") {
        this.form.updateTime = getNowTimeLineStr();
        this.form.updaterId = this.$store.getters.userObj.id;
        this.form.updater = this.$store.getters.userObj.nickname;
      }

      if (!!this.id && this.id != "") {
        this.form.id = this.id;
        this.getDetail(this.form.id);
      }
    },
    /** 获取详情 */
    getDetail(id) {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      this.loading = true;
      detail(id)
        .then((res) => {
          this.form = res.data;

          getWorkFlowByTableId("11111", "外部表单")
            .then((res) => {
              if (!!res) {
                this.workFlow = res.data;
              }
            })
            .finally(() => {
              if (!!this.workFlow) {
                let userObj = this.userObj;
                let formIds = [];
                formIds.push(this.form.id);
                getCurrentNodes({
                  formIds: formIds,
                  flowUser: {
                    employeeName: userObj.name,
                    id: userObj.id,
                  },
                  workFlowId: this.workFlow.id,
                })
                  .then((res) => {
                    if (!!res && !!res.data && res.data.length > 0) {
                      res.data.map((re) => {
                        if (this.form.id == re.fromId) {
                          if (
                            re.workFlowInstantiateStatus == 0 &&
                            re.status == 1
                          ) {
                            this.$set(
                              this.form,
                              "isShowDoNextFlowButton",
                              true
                            );
                          } else {
                            this.$set(
                              this.form,
                              "isShowDoNextFlowButton",
                              false
                            );
                          }

                          this.$set(
                            this.form,
                            "workFlowInstantiateStatus",
                            re.workFlowInstantiateStatus
                          );
                          this.$set(
                            this.form,
                            "workFlowInstantiateId",
                            re.workFlowInstantiateId
                          );
                          this.$set(this.form, "currentNodeId", re.id);
                          this.$set(this.form, "flowStatus", re.status);
                        }
                      });
                    }
                    if (
                      this.form.workFlowInstantiateStatus == null ||
                      (this.form.workFlowInstantiateStatus == 2 &&
                        this.form.isShowDoNextFlowButton == false)
                    ) {
                      this.$set(this.form, "isShowStartFlowButton", true);
                    }
                  })
                  .finally(() => {
                    if (
                      !!this.isApprove &&
                      !!this.form &&
                      !!this.form.billStatus &&
                      this.form.billStatus == 1
                    ) {
                      this.tgetProcessChain();
                    }
                  });
              }
            });
        })
        .finally(() => {
          this.loading = false;
        });
    },
    tgetProcessChain() {
      let queryData = {
        workFlowInstantiateId: this.form.workFlowInstantiateId,
        currentNodeId: this.form.currentNodeId,
        formData: this.form,
        userId: this.$store.getters.userObj.id,
      };
      this.nodeList = [];
      // this.nextChildNode = null;
      getProcessChain(queryData).then((res) => {
        res.data.map((c, index) => {
          if (c.id === this.form.currentNodeId) {
            this.nodeActiveIdx = index;
          }

          let nodeUsers = [];
          if (!!c.nodeUserList && c.nodeUserList.length > 0) {
            c.nodeUserList.map((r) => {
              nodeUsers.push(r.name);
            });
          }
          this.$set(c, "nodeUsers", nodeUsers.join(","));
          this.nodeList.push(c);
        });

        this.nodeList.push({
          nodeName: "完成",
          nodeUSers: "",
        });
        // if (this.activeIndex + 1 < this.childNodes.length) {
        //   this.nextChildNode = this.childNodes[this.activeIndex + 1];
        // }
      });
    },
    /** 跳转列表事件 */
    toList() {
      const view = this.$route;
      this.$store
        .dispatch("tagsView/delView", view)
        .then(({ visitedViews }) => {
          const listFullPath =
            this.$route.fullPath.substring(
              0,
              this.$route.fullPath.lastIndexOf("/") + 1
            ) + "list";
          this.$router.push({
            path: listFullPath,
          });
        });
    },
    /** 保存事件 */
    doSave() {
      if (!this.form.packageItems || this.form.packageItems.length == 0) {
        this.$message.error("请选择需要打包的数据")
        return
      }
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.loading = true;
          add(this.form)
            .then((res) => {
              this.form = res.data;
              this.$notify.success("保存成功！");
              this.$store.dispatch("tagsView/refreshCachedView", {
                name: ["prdPackageList"],
              });
              this.toDetail();
            })
            .finally(() => {
              this.loading = false;
            });
        }
      });
    },
    /** 修改事件 */
    doEidt() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.loading = true;
          update(this.form)
            .then((res) => {
              this.$notify.success("修改成功！");
              this.$store.dispatch("tagsView/refreshCachedView", {
                name: ["prdPackageList"],
              });
              this.toDetail();
            })
            .finally(() => {
              this.loading = false;
            });
        }
      });
    },
    /** 跳转查看界面 */
    toDetail() {
      this.toViewByPath(
        this.$route,
        "detail",
        { dialogStatus: "view", id: this.form.id },
        true
      );
    },
    /** 重置表单事件 */
    resetForm() {
      this.form = {
        id: null,
        no: null,
        packerId: null,
        packer: null,
        packTime: parseDate(new Date()),
        remark: null,
        /** 包装单分录 */
        packageItems: [],
        /** 包号信息 */
        packageNos: [],
      }
      this.activeName = "first";
    },
    /** 总数量和票数值更新事件 */
    usedQtyAndPerQtyChangeEvent(currentValue, oldValue, row, type) {
      let minCount = Math.floor(row.allQty / row.perQty)
      this.form.packageItems.forEach(t => {
        let count = Math.floor(t.allQty / t.perQty)
        if (minCount > count) {
          minCount = count
        }
      })
      if (minCount > row.count && row.count > 0) {
        minCount = row.count
      }
      this.form.packageItems.forEach(t => {
        t.usedQty = this.$accMul(minCount, t.perQty)
        t.count = minCount
      })

      this.form.packageNos.splice(0)
      for (let i = 0; i < minCount; i++) {
        this.form.packageNos.push({
          packageNo: "P" + Date.now() + i
        })
      }
    },
    /** 打印包号事件 */
    printPackageNoEvent(row) {
      this.loading = true
      listPackageNoById(row.id).then((res) => {
        this.packages = res.data
        this.$refs.printPackageNoRef.visible = true
      }).finally((err) => {
        this.loading = false
      });
    },
    /** 插入行 */
    insertEvent() {
      this.$refs.chooseInventoryRef.materialGroupArr = [0],
        this.$refs.chooseInventoryRef.canChange = true,
        this.$refs.chooseInventoryRef.visible = true
    },
    /** 返回选择的库存 */
    returnInventoryEvent(invs) {
      invs.forEach(inv => {
        let newItem = {
          invId: inv.id,
          materialDetailId: inv.skuId,
          productId: inv.productId,
          productName: inv.productName,
          mainPic: inv.mainPicUrl,
          color: inv.color,
          specification: inv.specification,
          allQty: inv.qty,
          usedQty: 0,
          perQty: 0,
          count: 0,
          price: inv.price,
          repositoryId: inv.repositoryId,
          positionId: inv.positionId,
          repositoryName: inv.repositoryName,
          positionName: inv.positionName,
          unitName: inv.unitName,
          unitId: inv.unitId
        }
        this.form.packageItems.push(newItem)
      })
    },
    /** 删除行 */
    removeEvent() {
      this.selectedRow.forEach(row => {
        this.form.packageItems.splice(this.form.packageItems.findIndex(t => t.invId == row.invId), 1)
      })
      this.selectedRow = []
      this.$refs.table.clearSelection()
    },
    /** 选中行值更新事件 */
    selectionChangeEvent(selection) {
      this.selectedRow = selection
    },
    /** 包数值更新事件 */
    countChangeEvent(currentValue, oldValue, row) {
      this.form.packageItems.some(t => {
        let usedQty = this.$accMul(t.perQty, currentValue)
        t.count = currentValue
        t.usedQty = usedQty
      })
      this.form.packageNos.splice(0)
      for (let i = 0; i < currentValue; i++) {
        this.form.packageNos.push({
          packageNo: "P" + Date.now() + i
        })
      }
      this.$refs["form"].validate()
    }
  },
};
</script>

<style scoped>
.mainCls {
  height: 100%;
  overflow-y: scroll;
}

::v-deep .el-card__header {
  padding: 10px 20px;
}

::v-deep .el-form-item--mini {
  margin-bottom: 10px;
}

::v-deep .el-upload--picture-card {
  width: 100px;
  height: 100px;
  line-height: 100px;
}

::v-deep .el-upload-list__item {
  width: 100px;
  height: 100px;
  line-height: 100px;
}

::v-deep .el-step__title {
  width: 200px;
}

::v-deep .el-input.is-disabled .el-input__inner {
  color: #75777a;
}

::v-deep .vxe-table--render-default .vxe-cell {
  white-space: pre-line;
  word-break: break-all;
  padding-left: 10px;
  padding-right: 10px;
  width: 96%;
  margin: 0 auto;
}

::v-deep .table-row .el-form-item__error {
  position: absolute !important;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  text-align: center;
  filter: alpha(Opacity=40);
  width: 100%;
  height: 26px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 21px;
  z-index: 0;
  pointer-events: none;
  text-indent: 15px;
  color: rgba(255, 73, 73, 0.6);
}
::v-deep .table-row .el-form-item {
  margin-bottom: 0;
}

.clear-bg {
  z-index: 1;
}

::v-deep .clear-bg .el-input__inner {
  background-color: transparent;
}
</style>
