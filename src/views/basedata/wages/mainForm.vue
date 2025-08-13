<template>
  <div class="app-container" style="padding-top: 0px;">
    <div style="padding: 10px 0px; display: flex;" v-if="!!isApprove && !!workFlow && form.status == 1">
      <span style="font-size: 14px;">审批流程：</span>
      <el-steps :active="nodeActiveIdx" align-center>
        <!-- <el-step title="发起"></el-step> -->
        <el-step :title="item.nodeName" :description="item.nodeUsers" v-for="(item, index) in nodeList" :key="index"></el-step>
      </el-steps>
    </div>

    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doSave" v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认</el-button>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doEdit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.status != 1 && !!form.enabled && !isApprove">修改</el-button>
        <el-button type="warning" size="mini" :loading="loadingSubmit" @click="doSubmit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && (form.status == 0 || form.status == 3) && !!form.enabled && !isApprove">提交</el-button>
        <el-button type="danger" size="mini" :loading="loadingSubmit" @click="doUnAudit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.status == 2 && !!form.enabled && !isApprove">反审核</el-button>
        <el-button type="danger" plain size="mini" :loading="loadingSubmit" @click="handleCancel" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.status != 1 && !!form.enabled && checkPermission(['1']) && !isApprove">禁用</el-button>
        <el-button type="success" plain size="mini" :loading="loadingSubmit" @click="handleUnCancel" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.status != 1 && !form.enabled && checkPermission(['1']) && !isApprove">反禁用</el-button>
        <el-button type="primary" plain size="mini" @click="toList" style="margin-left: 10px;" v-if="!isApprove || !workFlow">列表</el-button>

        <el-button type="success" size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && form.status == 1 && !!form.enabled && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton" @click="approvalFunc">审批</el-button>
        <el-button type="primary" plain size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && !!form.enabled && !!isApprove && !!workFlow" @click="toApproving">列表</el-button>
      </template>
    </vxe-toolbar>

    <el-form :model="form" :rules="rules" ref="form" size="mini" label-width="100px">
      <el-row justify="center" type="flex">
        <el-col :span="24">
          <el-tabs v-model="activeName">
            <el-tab-pane label="基本信息" name="first">
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item label="编码" prop="number" size="mini">
                    <el-input v-model="form.number" placeholder="请填写 编号" style="width:200px;" :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="名称" prop="name" size="mini">
                    <el-input v-model="form.name" placeholder="请填写 名称" style="width:200px;" :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="创建人" prop="creator" size="mini">
                    <el-input v-model="form.creator" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="创建时间" prop="createTime" size="mini">
                    <el-input v-model="form.createTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item label="修改人" prop="updater" size="mini">
                    <el-input v-model="form.updater" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="修改时间" prop="updateTime" size="mini">
                    <el-input v-model="form.updateTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="审核人" prop="auditor" size="mini">
                    <el-input v-model="form.auditor" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="审核时间" prop="auditTime" size="mini">
                    <el-input v-model="form.auditTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item label="数据状态" prop="status" size="mini">
                    <el-tag type="primary" v-if="form.status === 0">未提交</el-tag>
                    <el-tag type="warning" v-else-if="form.status === 1">流转中</el-tag>
                    <el-tag type="success" v-else-if="form.status === 2">已完成</el-tag>
                    <el-tag type="primary" v-else-if="form.status === 3">重新审核</el-tag>
                    <el-tag v-else>暂存</el-tag>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="禁用状态" prop="enabled" size="mini">
                    <el-tag type="primary" v-if="!!form.enabled">启用</el-tag>
                    <el-tag type="danger" v-if="!form.enabled">禁用</el-tag>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="启用人" prop="enabler" size="mini">
                    <el-input v-model="form.enabler" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="启用时间" prop="enableTime" size="mini">
                    <el-input v-model="form.enableTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="备注" prop="remark" size="mini">
                    <el-input type="textarea" v-model="form.remark" style="width:600px;" :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </el-col>
      </el-row>

      <el-row :gutter="10">
        <el-col :span="24">
          <div style="width: 100%; margin: 0 auto;">
            <vxe-toolbar>
              <template #buttons>
                <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEvent" v-if="dialogStatus != 'view'">新增行</el-button>
                <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEvent" v-if="dialogStatus != 'view'">删除行</el-button>
                <span style="color: red; margin-left: 20px;">注：工序号 请填入整数，工序的前后顺序 将按照 工序号由小到大排列，相同工序号 视为 平行工序。</span>
              </template>
            </vxe-toolbar>
            <vxe-table border show-overflow ref="xTable" :max-height="tableHeight" size="mini" keep-source :edit-rules="validRules" :data="tableData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
              <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
              <!-- <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" /> -->
              <vxe-table-column field="no" title="工序号" align="center" :edit-render="{ name: '$input', props: { type: 'integer', min: '1', step: 1 }, enabled: dialogStatus != 'view' }" key="15" />
              <vxe-table-column field="procedureId" title="工序编码" width="260" align="center" key="20">
                <template slot-scope="scope">
                  <el-autocomplete :ref="'itemProcedureNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.procedureNumber" :fetch-suggestions="((queryString,cb)=>{queryProcedure(queryString, cb, scope.row)})" @select="handleSelProcedure(scope.row, $event)" style="width: 220px;" :disabled="dialogStatus == 'view'" placeholder="请选择 工序">
                    <i slot="suffix" v-if="!!scope.row.procedureId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowProcedure(scope.row)" />
                    <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowProcedure(scope)" v-if="dialogStatus != 'view'" />
                  </el-autocomplete>
                </template>
              </vxe-table-column>
              <vxe-table-column field="procedureName" title="工序名称" align="center" key="30" />
              <vxe-table-column field="procedureRemark" title="工序说明" align="center" key="40" />
              <vxe-table-column field="price" title="工价(元)" :edit-render="{ name: '$input', props: { type: 'number', min: 0 }, enabled: dialogStatus != 'view', autoselect: true }" align="center" key="50" />
              <vxe-table-column field="remark" title="备注" :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" align="center" key="60" />
              <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
                <template slot-scope="scope">
                  <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEvent(scope.row)"></i>
                </template>
              </vxe-table-column>
            </vxe-table>
          </div>
        </el-col>
      </el-row>
    </el-form>

    <submitProcess ref="submitProcess" :workFlow="workFlow" @showView="showView"></submitProcess>
    <approval ref="approval" :sub_this="sup_this" :userObj="userObj" :workFlow="workFlow" @showView="showView"></approval>

    <procedureSelDialog ref="procedureSelDialog" :selMode="true" :selMultiple="selProcedureMultiple" :excludeIds="excludeProcedureIds" @chooseData="handleRetProcedure"></procedureSelDialog>
  </div>
</template>

<script>
import { detail, unAudit, cancel, unCancel } from "@/api/basedata/wages";
import {
  add as addTemp,
  update as updateTemp,
  detail as detailTemp,
  submit as submitTemp,
  cancel as cancelTemp,
  unCancel as unCancelTemp,
  doAction as doActionTemp,
} from "@/api/basedata/tempWages";
import checkPermission from "@/utils/permission";
import { getNumStr, getNowTimeLineStr, guid } from "@/api/guid";
import { list as procedureList } from "@/api/basedata/procedure";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getProcessChain,
} from "@/api/workflow/flowable";
import { mapGetters } from "vuex";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";
import procedureSelDialog from "@/views/basedata/procedure/listDialog.vue";

export default {
  name: "wagesDialog",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
      type: String,
      default: null,
    },
    isApprove: {
      type: Boolean,
      default: false,
    },
    isTemp: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    submitProcess,
    approval,
    procedureSelDialog,
  },
  computed: {
    ...mapGetters(["userObj"]),
  },
  provide() {
    return {
      api: {
        doAction: doActionTemp,
      },
    };
  },
  data() {
    return {
      nodeActiveIdx: 0,
      sup_this: this,
      workFlow: null,
      nodeList: [],
      thindex: null,
      selProcedureMultiple: false,
      excludeProcedureIds: [],
      activeName: "first",
      form: {
        id: null,
        // number: getNumStr("GJ"),
        number: null,
        name: null,
        remark: null,
        status: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        auditTime: null,
        auditorId: null,
        auditor: "",
        enabled: true,
        enableTime: null,
        enablerId: null,
        enabler: "",
        bdWagesItems: [],
        originalId: null,
      },
      rules: {
        // number: [
        //   {
        //     required: true,
        //     message: "编码必填",
        //   },
        // ],
        name: [
          {
            required: true,
            message: "名称必填",
          },
        ],
      },
      tableData: [],
      validRules: {
        no: [
          {
            required: true,
            message: "工序号 必填",
          },
        ],
        procedureId: [
          {
            required: true,
            message: "工序 必选",
          },
        ],
        price: [
          {
            required: true,
            message: "单价(元) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "单价(元) 格式不正确",
          },
        ],
      },
      loadingSubmit: false,
      tableHeight: 250,
    };
  },
  created() {
    this.init();
    this.tableHeight = document.body.clientHeight - 480;
  },
  watch: {},
  mounted() {},
  methods: {
    changeRouteQuery() {
      const query = JSON.parse(JSON.stringify(this.$route.query));
      query.id = this.form.id;
      if (this.form.status == 2) {
        query.isTemp = false;
      } else {
        query.isTemp = true;
      }
      this.$router.push({ path: this.$route.path, query });
    },
    showView(val) {
      this.loadingSubmit = false;

      if (!!val) {
        this.form.status = val.status;
        this.form.id = val.id;
        this.form.originalId = val.originalId;
        this.changeRouteQuery();
      }

      this.getDetail();

      this.$store.dispatch("setApprovingCount", 0);
    },
    toApproving() {
      this.$router.push({
        path: "/approving/approving",
        query: {},
      });
    },
    queryProcedure(queryString, cb, row) {
      row.procedureId = null;
      row.procedureName = null;
      row.procedureRemark = null;

      this.excludeProcedureIds = [];
      this.$refs.xTable.getTableData().fullData.map((r) => {
        if (!!r.procedureId && r.procedureId != "" && r.index != row.index) {
          this.excludeProcedureIds.push(r.procedureId);
        }
      });

      let params = {
        commFilter: queryString,
        excludeIds: this.excludeProcedureIds.join(","),
      };
      procedureList(params)
        .then((res) => {
          let arr = [];
          res.data.map((r) => {
            arr.push({
              value: r.number + "  " + r.name,
              ...r,
            });
          });
          cb(arr);
        })
        .catch((err) => {
          console.log("🚀 ~ file: dialog.vue:263 ~ procedureList ~ err:", err);
          cb([]);
        });
    },
    handleSelProcedure(row, item) {
      let rows = this.$refs.xTable.getTableData().fullData;
      let tf = rows.some((r) => {
        if (r.index != row.index && r.procedureId == item.id) {
          return true;
        }
      });
      if (!tf) {
        row.procedureId = item.id;
        row.procedureNumber = item.number;
        row.procedureName = item.name;
        row.procedureRemark = item.remark;
      } else {
        row.procedureId = null;
        row.procedureNumber = null;
        row.procedureName = null;
        row.procedureRemark = null;
      }
    },
    handleRetProcedure(data) {
      if (!!this.selProcedureMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // 获取现有数据
          let procedureArr = [];
          let rows = this.$refs.xTable.getTableData().fullData;
          if (!!rows && rows.length > 0) {
            rows.map((r) => {
              if (!!r.procedureId && r.procedureId != "") {
                procedureArr.push(r.procedureId);
              }
            });
          }

          // 筛选新增数据
          let retData = [];
          data.map((r) => {
            if (procedureArr.indexOf(r.id) < 0) {
              retData.push(r);
            }
          });
          if (retData.length > 0) {
            // 第一行覆盖
            let tf = this.$refs.xTable.getTableData().fullData.some((r) => {
              if (r.index == this.thindex) {
                r.procedureId = retData[0].id;
                r.procedureNumber = retData[0].number;
                r.procedureName = retData[0].name;
                r.procedureRemark = retData[0].remark;
                r.price = 0;
                r.remark = null;

                return true;
              }
            });

            var startIdx = 1;
            if (!tf) {
              startIdx = 0;
            }

            // 后续行新增
            if (retData.length > startIdx) {
              console.log(
                "🚀 ~ file: dialog.vue:253 ~ handleRetProcedure ~ retData.length:",
                retData.length
              );
              for (var i = startIdx; i < retData.length; i++) {
                this.$refs.xTable.insertAt(
                  {
                    index: guid(),
                    procedureId: retData[i].id,
                    procedureNumber: retData[i].number,
                    procedureName: retData[i].name,
                    procedureRemark: retData[i].remark,
                    price: 0,
                    remark: null,
                  },
                  -1
                );
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.xTable.getTableData().fullData.some((r) => {
              if (r.index == this.thindex) {
                r.procedureId = null;
                r.procedureNumber = null;
                r.procedureName = null;
                r.procedureRemark = null;
                r.price = null;
                r.remark = null;
              }
            });
          }

          this.$refs.xTable.$forceUpdate();
          this.tableData = this.$refs.xTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          if (
            !!rows[rows.length - 1].procedureId &&
            rows[rows.length - 1].procedureId != ""
          ) {
            this.addItem();
          }
        }
      } else {
        // 单选
      }

      this.$refs.procedureSelDialog.dialog = false;
    },
    clearRowProcedure(row) {
      row.procedureId = null;
      row.procedureNumber = null;
      row.procedureName = null;
      row.procedureRemark = null;
    },
    chooseRowProcedure(scope) {
      this.$refs["itemProcedureNumElac" + scope.rowIndex].activated = false;

      this.thindex = scope.row.index;

      this.excludeProcedureIds = [];
      this.$refs.xTable.getTableData().fullData.map((r) => {
        if (!!r.procedureId && r.procedureId != "") {
          this.excludeProcedureIds.push(r.procedureId);
        }
      });

      this.selProcedureMultiple = true;
      this.$refs.procedureSelDialog.dialog = true;
    },
    removeEvent() {
      let selRows = this.$refs.xTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.xTable.removeCheckboxRow();
          this.$refs.xTable.$forceUpdate();
          this.tableData = this.$refs.xTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEvent() {
      this.addItem();
    },
    addItem() {
      this.tableData.push({
        index: guid(),
        no: (this.tableData.length + 1) * 10,
        procedureId: null,
        procedureNumber: null,
        procedureName: null,
        procedureRemark: null,
        price: 0,
        remark: null,
      });
    },
    removeRowEvent(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.xTable.remove(row);
        this.$refs.xTable.$forceUpdate();
        this.tableData = this.$refs.xTable.getTableData().fullData;
      });
    },
    approvalFunc() {
      this.$refs.approval.isBatch = false;
      this.$refs.approval.formData = this.form;
      this.$refs.approval.billStatus = 2;
      this.$refs.approval.dialog = true;
    },
    doUnAudit() {
      this.loadingSubmit = true;
      unAudit(this.form.id)
        .then((res) => {
          this.loadingSubmit = false;

          this.form.status = res.data.status;
          this.form.id = res.data.id;
          this.form.originalId = res.data.originalId;
          this.changeRouteQuery();

          this.$notify({
            title: "反审核成功",
            type: "success",
            duration: 2500,
          });

          this.getDetail();
        })
        .catch((err) => {
          this.loadingSubmit = false;
          // this.$message.warning("反审核异常：" + err);
          console.log("🚀 ~ file: list.vue:566 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["wagesList"],
          });
        });
    },
    doSubmit() {
      if (!this.workFlow) {
        this.loadingSubmit = true;
        submitTemp(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.form.status = res.data.status;
            this.form.id = res.data.id;
            this.form.originalId = res.data.originalId;
            this.changeRouteQuery();

            this.$notify({
              title: "提交成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail();
          })
          .catch((err) => {
            this.loadingSubmit = false;
            // this.$message.warning("提交异常：" + err);
            console.log("🚀 ~ file: dialog.vue:596 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["wagesList"],
            });
          });
      } else {
        this.loadingSubmit = true;
        let form = { ...this.form };
        form.status = 1;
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
    doEdit() {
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
              isTemp: this.dialogStatus == "add" ? true : this.isTemp,
            },
          });
        });
    },
    init() {
      this.resetForm();

      if (this.dialogStatus == "add") {
        this.addItem();
      }
      if (this.dialogStatus == "edit") {
        this.form.updateTime = getNowTimeLineStr();
        this.form.updaterId = this.$store.getters.userObj.id;
        this.form.updater = this.$store.getters.userObj.nickname;
      }

      if (!!this.id && this.id != "") {
        this.form.id = this.id;
        this.getDetail();
      }
    },
    getDetail() {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      if (
        !this.isTemp ||
        (!!this.form && !!this.form.status && this.form.status == 2)
      ) {
        detail(this.form.id)
          .then((res) => {
            if (!!res) {
              console.log("🚀 ~ file: mainForm.vue:677 ~ .then ~ res:", res);
              this.form = res.data;

              this.tableData = [];
              if (
                !!this.form.bdWagesItems &&
                this.form.bdWagesItems.length > 0
              ) {
                this.form.bdWagesItems.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.tableData.push(item);
                });
              }

              getWorkFlowByTableId(
                "6b288ab2138146ffa2105be4145c8889",
                "外部表单"
              )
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
                          !!this.form.status &&
                          this.form.status == 1
                        ) {
                          this.tgetProcessChain();
                        }
                      });
                  }
                });
            }
          })
          .finally(() => {
            if (this.dialogStatus == "add") {
              this.form.id = null;
              // this.form.number = getNumStr("GJ");
              this.form.number = null;
            }
          });
      } else {
        detailTemp(this.form.id)
          .then((res) => {
            if (!!res) {
              console.log("🚀 ~ file: mainForm.vue:784 ~ .then ~ res:", res);
              this.form = res.data;

              this.tableData = [];
              if (
                !!this.form.bdWagesItems &&
                this.form.bdWagesItems.length > 0
              ) {
                this.form.bdWagesItems.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.tableData.push(item);
                });
              }

              getWorkFlowByTableId(
                "6b288ab2138146ffa2105be4145c8889",
                "外部表单"
              )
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
                        console.log("🚀 ~ .finally ~ this.form:", this.form);
                        if (
                          !!this.isApprove &&
                          !!this.form &&
                          !!this.form.status &&
                          this.form.status == 1
                        ) {
                          this.tgetProcessChain();
                        }
                      });
                  }
                });
            }
          })
          .finally(() => {
            if (this.dialogStatus == "add") {
              this.form.id = null;
              // this.form.number = getNumStr("GJ");
              this.form.number = null;
            }
          });
      }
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
    toList() {
      const listFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "list";
      this.$router.push({
        path: listFullPath,
        query: {},
      });
    },
    handleCancel() {
      this.loadingSubmit = true;

      if (!!this.isTemp) {
        cancelTemp(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.$notify({
              title: "禁用成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail();
          })
          .catch((err) => {
            console.log("🚀 ~ file: dialog.vue:340 ~ handleCancel ~ err:", err);
            this.loadingSubmit = false;
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["wagesList"],
            });
          });
      } else {
        cancel(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.$notify({
              title: "禁用成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail();
          })
          .catch((err) => {
            console.log("🚀 ~ file: dialog.vue:340 ~ handleCancel ~ err:", err);
            this.loadingSubmit = false;
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["wagesList"],
            });
          });
      }
    },
    handleUnCancel() {
      this.loadingSubmit = true;

      if (!!this.isTemp) {
        unCancelTemp(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.$notify({
              title: "反禁用成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail();
          })
          .catch((err) => {
            console.log(
              "🚀 ~ file: dialog.vue:364 ~ handleUnCancel ~ err:",
              err
            );
            this.loadingSubmit = false;
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["wagesList"],
            });
          });
      } else {
        unCancel(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.$notify({
              title: "反禁用成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail();
          })
          .catch((err) => {
            console.log(
              "🚀 ~ file: dialog.vue:364 ~ handleUnCancel ~ err:",
              err
            );
            this.loadingSubmit = false;
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["wagesList"],
            });
          });
      }
    },
    checkPermission,
    doSave() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          let thatTableDatas = [];
          this.tableData.map((v) => {
            if (v.procedureId !== null && v.procedureId !== "") {
              thatTableDatas.push(v);
            }
          });
          console.log("thatTableDatas", thatTableDatas);
          const errMap = this.$refs.xTable
            .validate(thatTableDatas)
            .catch((errMap) => errMap);
          errMap.then((res) => {
            if (typeof res === "undefined") {
              this.form.bdWagesItems = [];
              this.form.bdWagesItems = thatTableDatas;

              this.loadingSubmit = true;
              if (this.dialogStatus == "add") {
                addTemp(this.form)
                  .then((res) => {
                    this.$notify({
                      title: "添加成功",
                      type: "success",
                      duration: 2500,
                    });

                    this.loadingSubmit = false;

                    const view = this.$route;
                    this.$store
                      .dispatch("tagsView/delView", view)
                      .then(({ visitedViews }) => {
                        const detailFullPath =
                          this.$route.fullPath.substring(
                            0,
                            this.$route.fullPath.lastIndexOf("/") + 1
                          ) + "detail";
                        this.$router.push({
                          path: detailFullPath,
                          query: {
                            dialogStatus: "view",
                            id: res.data.id,
                            isTemp: true,
                          },
                        });
                      });
                  })
                  .catch((err) => {
                    // this.$message.success(`保存异常：` + err);
                    console.log(
                      "🚀 ~ file: mainForm.vue:1092 ~ add ~ err:",
                      err
                    );
                    this.loadingSubmit = false;
                  })
                  .finally(() => {
                    this.$store.dispatch("tagsView/refreshCachedView", {
                      name: ["wagesList"],
                    });
                  });
              } else if (this.dialogStatus == "edit") {
                if (!!this.form.status && this.form.status == 2) {
                  this.form.status = 3;
                  this.form.originalId = this.form.id;
                  this.form.id = null;

                  addTemp(this.form)
                    .then((res) => {
                      this.$notify({
                        title: "保存成功",
                        type: "success",
                        duration: 2500,
                      });

                      this.loadingSubmit = false;

                      const view = this.$route;
                      this.$store
                        .dispatch("tagsView/delView", view)
                        .then(({ visitedViews }) => {
                          const detailFullPath =
                            this.$route.fullPath.substring(
                              0,
                              this.$route.fullPath.lastIndexOf("/") + 1
                            ) + "detail";
                          this.$router.push({
                            path: detailFullPath,
                            query: {
                              dialogStatus: "view",
                              id: res.data.id,
                              isTemp: true,
                            },
                          });
                        });
                    })
                    .catch((err) => {
                      // this.$message.success(`保存异常：` + err);
                      console.log(
                        "🚀 ~ file: mainForm.vue:1140 ~ add ~ err:",
                        err
                      );
                      this.loadingSubmit = false;
                    })
                    .finally(() => {
                      this.$store.dispatch("tagsView/refreshCachedView", {
                        name: ["wagesList"],
                      });
                    });
                } else {
                  updateTemp(this.form)
                    .then((res) => {
                      this.$notify({
                        title: "保存成功",
                        type: "success",
                        duration: 2500,
                      });

                      this.loadingSubmit = false;

                      const view = this.$route;
                      this.$store
                        .dispatch("tagsView/delView", view)
                        .then(({ visitedViews }) => {
                          const detailFullPath =
                            this.$route.fullPath.substring(
                              0,
                              this.$route.fullPath.lastIndexOf("/") + 1
                            ) + "detail";
                          this.$router.push({
                            path: detailFullPath,
                            query: {
                              dialogStatus: "view",
                              id: res.data.id,
                              isTemp: true,
                            },
                          });
                        });
                    })
                    .catch((err) => {
                      // this.$message.success(`保存异常：` + err);
                      console.log(
                        "🚀 ~ file: mainForm.vue:1183 ~ update ~ err:",
                        err
                      );
                      this.loadingSubmit = false;
                    })
                    .finally(() => {
                      this.$store.dispatch("tagsView/refreshCachedView", {
                        name: ["wagesList"],
                      });
                    });
                }
              }
            } else {
              this.loadingSubmit = false;
              this.$XModal.message({
                status: "error",
                message: "校验不通过！",
              });
            }
          });
        } else {
          return false;
        }
      });
    },
    resetForm() {
      this.form = {
        id: null,
        // number: getNumStr("GJ"),
        number: null,
        name: null,
        remark: null,
        status: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        auditTime: null,
        auditorId: null,
        auditor: "",
        enabled: true,
        enableTime: null,
        enablerId: null,
        enabler: "",
        bdWagesItems: [],
        originalId: null,
      };
      this.activeName = "first";
    },
  },
};
</script>

<style scoped>
::v-deep .el-step__title {
  width: 200px;
}

::v-deep .el-input.is-disabled .el-input__inner {
  color: #75777a;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  color: #75777a;
}
</style>