<template>
  <div class="app-container">
    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doSave" v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认</el-button>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doEdit" style="margin-left: 10px;" v-if="dialogStatus == 'view'">修改</el-button>
        <el-button type="primary" plain size="mini" @click="toList" style="margin-left: 10px;">列表</el-button>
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
                  <el-form-item label="负责人" prop="leaderId" size="mini">
                    <el-select v-model="form.leaderId" placeholder="请选择 负责人" clearable size="mini" style="width:200px;" :disabled="dialogStatus == 'view'">
                      <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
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
            <el-tabs v-model="activeTableName">
              <el-tab-pane label="工序信息" name="procedure">
                <vxe-toolbar>
                  <template #buttons>
                    <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventProcedure" v-if="dialogStatus != 'view'">新增行</el-button>
                    <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventProcedure" v-if="dialogStatus != 'view'">删除行</el-button>
                  </template>
                </vxe-toolbar>
                <vxe-table border show-overflow ref="procedureTable" :max-height="tableHeight" size="mini" keep-source :edit-rules="validRulesProcedure" :data="procedureData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
                  <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
                  <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
                  <vxe-table-column field="procedureId" title="工序编码" align="center" key="20">
                    <template slot-scope="scope">
                      <el-autocomplete :ref="'itemProcedureNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.procedureNumber" :fetch-suggestions="((queryString, cb) => { queryProcedure(queryString, cb, scope.row) })" @select="handleSelProcedure(scope.row, $event)" style="width: 260px;" :disabled="dialogStatus == 'view'" placeholder="请选择 工序">
                        <i slot="suffix" v-if="!!scope.row.procedureId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowProcedure(scope.row)" />
                        <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowProcedure(scope)" v-if="dialogStatus != 'view'" />
                      </el-autocomplete>
                    </template>
                  </vxe-table-column>
                  <vxe-table-column field="procedureName" title="工序名称" align="center" key="30" />
                  <vxe-table-column field="procedureRemark" title="工序说明" align="center" key="40" />
                  <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
                    <template slot-scope="scope">
                      <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventProcedure(scope.row)"></i>
                    </template>
                  </vxe-table-column>
                </vxe-table>
              </el-tab-pane>
              <el-tab-pane label="员工信息" name="staff">
                <vxe-toolbar>
                  <template #buttons>
                    <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventStaff" v-if="dialogStatus != 'view'">新增行</el-button>
                    <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventStaff" v-if="dialogStatus != 'view'">删除行</el-button>
                  </template>
                </vxe-toolbar>
                <vxe-table border show-overflow ref="staffTable" :max-height="tableHeight" size="mini" keep-source :edit-rules="validRulesStaff" :data="staffData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
                  <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
                  <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
                  <vxe-table-column field="staffId" title="员工编码" align="center" key="20">
                    <template slot-scope="scope">
                      <el-select v-model="scope.row.staffId" placeholder="请选择 员工" clearable size="mini" style="width:220px;" :disabled="dialogStatus == 'view'" @change="staffChg($event, scope.row)">
                        <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                        </el-option>
                      </el-select>
                    </template>
                  </vxe-table-column>
                  <vxe-table-column field="staffName" title="员工名称" align="center" key="30" />
                  <vxe-table-column field="staffPhone" title="员工手机号码" align="center" key="40" />
                  <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
                    <template slot-scope="scope">
                      <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventStaff(scope.row)"></i>
                    </template>
                  </vxe-table-column>
                </vxe-table>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-col>
      </el-row>
    </el-form>

    <procedureSelDialog ref="procedureSelDialog" :selMode="true" :selMultiple="selProcedureMultiple" :excludeIds="excludeProcedureIds" @chooseData="handleRetProcedure"></procedureSelDialog>
  </div>
</template>

<script>
import { add, update, detail } from "@/api/basedata/manualLedger";
import checkPermission from "@/utils/permission";
import { getNumStr, getNowTimeLineStr, guid } from "@/api/guid";
import { list as procedureList } from "@/api/basedata/procedure";
import { getAllUsers } from "@/api/system/user";

import procedureSelDialog from "@/views/basedata/procedure/listDialog.vue";

export default {
  name: "manualLedgerDialog",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    procedureSelDialog,
  },
  computed: {},
  data() {
    return {
      activeTableName: "procedure",
      staffOptions: [],
      thindex: null,
      selProcedureMultiple: false,
      excludeProcedureIds: [],
      activeName: "first",
      form: {
        id: null,
        // number: getNumStr("SGZ"),
        number: null,
        name: null,
        leaderId: null,
        remark: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        procedures: [],
        staffs: [],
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
        leaderId: [
          {
            required: true,
            message: "负责人必选",
          },
        ],
      },
      procedureData: [],
      staffData: [],
      validRulesProcedure: {
        procedureId: [
          {
            required: true,
            message: "工序 必选",
          },
        ],
      },
      validRulesStaff: {
        staffId: [
          {
            required: true,
            message: "员工 必选",
          },
        ],
      },
      loadingSubmit: false,
      tableHeight: 250,
    };
  },
  created() {
    this.init();

    this.staffOptions = [];
    getAllUsers().then((res) => {
      if (!!res) {
        res.data.map((r) => {
          this.staffOptions.push({
            label: r.nickname + "  " + r.mobile,
            ...r,
          });
        });
      }
    });

    this.tableHeight = document.body.clientHeight - 480;
  },
  watch: {},
  mounted() {},
  provide() {
    return {};
  },
  methods: {
    staffChg(value, row) {
      let rows = this.$refs.staffTable.getTableData().fullData;
      let tf = rows.some((r) => {
        if (r.index != row.index && r.staffId == value) {
          return true;
        }
      });
      if (!tf) {
        this.staffOptions.some((r) => {
          if (r.id == value) {
            row.staffName = r.nickname;
            row.staffPhone = r.mobile;

            return true;
          }
        });
      } else {
        row.staffId = null;
        row.staffName = null;
        row.staffPhone = null;
      }
    },
    removeEventStaff() {
      let selRows = this.$refs.staffTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.staffTable.removeCheckboxRow();
          this.$refs.staffTable.$forceUpdate();
          this.staffData = this.$refs.staffTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventStaff() {
      this.addItemStaff();
    },
    addItemStaff() {
      this.staffData.push({
        index: guid(),
        staffId: null,
        staffName: null,
        staffPhone: null,
      });
    },
    removeRowEventStaff(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.staffTable.remove(row);
        this.$refs.staffTable.$forceUpdate();
        this.staffData = this.$refs.staffTable.getTableData().fullData;
      });
    },
    queryProcedure(queryString, cb, row) {
      row.procedureId = null;
      row.procedureName = null;
      row.procedureRemark = null;

      this.excludeProcedureIds = [];
      this.$refs.procedureTable.getTableData().fullData.map((r) => {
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
      let rows = this.$refs.procedureTable.getTableData().fullData;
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
          let rows = this.$refs.procedureTable.getTableData().fullData;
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
            let tf = this.$refs.procedureTable
              .getTableData()
              .fullData.some((r) => {
                if (r.index == this.thindex) {
                  r.procedureId = retData[0].id;
                  r.procedureNumber = retData[0].number;
                  r.procedureName = retData[0].name;
                  r.procedureRemark = retData[0].remark;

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
                this.$refs.procedureTable.insertAt(
                  {
                    index: guid(),
                    procedureId: retData[i].id,
                    procedureNumber: retData[i].number,
                    procedureName: retData[i].name,
                    procedureRemark: retData[i].remark,
                  },
                  -1
                );
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.procedureTable.getTableData().fullData.some((r) => {
              if (r.index == this.thindex) {
                r.procedureId = null;
                r.procedureNumber = null;
                r.procedureName = null;
                r.procedureRemark = null;
              }
            });
          }

          this.$refs.procedureTable.$forceUpdate();
          this.procedureData =
            this.$refs.procedureTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          if (
            !!rows[rows.length - 1].procedureId &&
            rows[rows.length - 1].procedureId != ""
          ) {
            this.addItemProcedure();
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
      this.$refs.procedureTable.getTableData().fullData.map((r) => {
        if (!!r.procedureId && r.procedureId != "") {
          this.excludeProcedureIds.push(r.procedureId);
        }
      });

      this.selProcedureMultiple = true;
      this.$refs.procedureSelDialog.dialog = true;
    },
    removeEventProcedure() {
      let selRows = this.$refs.procedureTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.procedureTable.removeCheckboxRow();
          this.$refs.procedureTable.$forceUpdate();
          this.procedureData =
            this.$refs.procedureTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventProcedure() {
      this.addItemProcedure();
    },
    addItemProcedure() {
      this.procedureData.push({
        index: guid(),
        procedureId: null,
        procedureNumber: null,
        procedureName: null,
        procedureRemark: null,
      });
    },
    removeRowEventProcedure(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.procedureTable.remove(row);
        this.$refs.procedureTable.$forceUpdate();
        this.procedureData = this.$refs.procedureTable.getTableData().fullData;
      });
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
            },
          });
        });
    },
    init() {
      this.resetForm();

      if (this.dialogStatus == "add") {
        this.addItemProcedure();
        this.addItemStaff();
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
      detail(this.form.id)
        .then((res) => {
          if (!!res) {
            this.form = res.data;

            this.procedureData = [];
            if (!!this.form.procedures && this.form.procedures.length > 0) {
              this.form.procedures.map((r) => {
                var item = {
                  index: guid(),
                  ...r,
                };
                item.id = null;
                this.procedureData.push(item);
              });
            }

            this.staffData = [];
            if (!!this.form.staffs && this.form.staffs.length > 0) {
              this.form.staffs.map((r) => {
                var item = {
                  index: guid(),
                  ...r,
                };
                item.id = null;
                this.staffData.push(item);
              });
            }
          }
        })
        .finally(() => {
          if (this.dialogStatus == "add") {
            this.form.id = null;
            // this.form.number = getNumStr("SGZ");
            this.form.number = null;
          }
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
      });
    },
    checkPermission,
    doSave() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          let thatProcedureDatas = [];
          this.procedureData.map((v) => {
            if (v.procedureId !== null && v.procedureId !== "") {
              thatProcedureDatas.push(v);
            }
          });
          console.log("thatProcedureDatas", thatProcedureDatas);
          const errMap = this.$refs.procedureTable
            .validate(thatProcedureDatas)
            .catch((errMap) => errMap);
          errMap.then((res) => {
            if (typeof res === "undefined") {
              this.form.procedures = [];
              this.form.procedures = thatProcedureDatas;

              let thatStaffDatas = [];
              this.staffData.map((v) => {
                if (v.staffId !== null && v.staffId !== "") {
                  thatStaffDatas.push(v);
                }
              });
              console.log("thatStaffDatas", thatStaffDatas);
              const errMap2 = this.$refs.staffTable
                .validate(thatStaffDatas)
                .catch((errMap) => errMap);
              errMap2.then((res) => {
                if (typeof res === "undefined") {
                  this.form.staffs = [];
                  this.form.staffs = thatStaffDatas;

                  this.loadingSubmit = true;
                  if (this.dialogStatus == "add") {
                    add(this.form)
                      .then((res) => {
                        this.loadingSubmit = false;

                        this.$notify({
                          title: "添加成功",
                          type: "success",
                          duration: 2500,
                        });

                        const view = this.$route;
                        this.$store
                          .dispatch("tagsView/delView", view)
                          .then(({ visitedViews }) => {
                            const addFullPath =
                              this.$route.fullPath.substring(
                                0,
                                this.$route.fullPath.lastIndexOf("/") + 1
                              ) + "detail";
                            this.$router.push({
                              path: addFullPath,
                              query: {
                                dialogStatus: "view",
                                id: res.data.id,
                              },
                            });
                          });
                      })
                      .catch((err) => {
                        this.loadingSubmit = false;
                        console.error("err", err);
                      })
                      .finally(() => {
                        this.$store.dispatch("tagsView/refreshCachedView", {
                          name: ["manualLedgerList"],
                        });
                      });
                  } else if (this.dialogStatus == "edit") {
                    update(this.form)
                      .then((res) => {
                        this.loadingSubmit = false;

                        this.$notify({
                          title: "修改成功",
                          type: "success",
                          duration: 2500,
                        });

                        const view = this.$route;
                        this.$store
                          .dispatch("tagsView/delView", view)
                          .then(({ visitedViews }) => {
                            const addFullPath =
                              this.$route.fullPath.substring(
                                0,
                                this.$route.fullPath.lastIndexOf("/") + 1
                              ) + "detail";
                            this.$router.push({
                              path: addFullPath,
                              query: {
                                dialogStatus: "view",
                                id: res.data.id,
                              },
                            });
                          });
                      })
                      .catch((err) => {
                        console.log("🚀 ~ file: dialog.vue:374 ~  err:", err);
                        this.loadingSubmit = false;
                      })
                      .finally(() => {
                        this.$store.dispatch("tagsView/refreshCachedView", {
                          name: ["manualLedgerList"],
                        });
                      });
                  }
                }
              });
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
        // number: getNumStr("SGZ"),
        number: null,
        name: null,
        leaderId: null,
        remark: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        procedures: [],
        staffs: [],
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