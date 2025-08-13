<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar>
          <template #buttons>
            <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventRoute" v-if="dialogStatus != 'view'">新增行</el-button>
            <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventRoute" v-if="dialogStatus != 'view'">删除行</el-button>
            <span style="margin-left: 10px; font-weight: 600;">工价模板：</span>
            <el-select v-model="form.wageId" clearable size="mini" :disabled="dialogStatus == 'view'" style="width: 280px;" @change="wageChg">
              <el-option v-for="item in wageOptions" :key="item.id" :label="item.label" :value="item.id">
              </el-option>
            </el-select>
            <span style="color: red; margin-left: 20px;">注：工序号 请填入整数，工序的前后顺序 将按照 工序号由小到大排列，相同工序号 视为 平行工序。</span>
            <el-button type="primary" size="mini" v-if="dialogStatus == 'view'" @click="updateProcessPrice(form)">更新工价</el-button>
          </template>
        </vxe-toolbar>
        <vxe-table border show-overflow ref="routeTable" :max-height="routeHeight" size="mini" keep-source :data="routeData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }" :edit-rules="validRulesRoute">
          <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
          <!-- <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" /> -->
          <vxe-table-column field="no" title="工序号" align="center" :edit-render="{ name: '$input', props: { type: 'integer', min: '1', step: 1 }, enabled: dialogStatus != 'view' }" key="15" />
          <vxe-table-column field="procedureId" title="工序编码" width="300" align="center" key="20" type="expand">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemProcedureNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.bdProcedure.number" :fetch-suggestions="((queryString, cb) => { queryProcedure(queryString, cb, scope.row) })" @select="handleSelProcedure(scope.row, $event)" style="width: 240px;" :disabled="dialogStatus == 'view'" placeholder="请选择 工序">
                <i slot="suffix" v-if="!!scope.row.procedureId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowProcedure(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowProcedure(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
            <template #content="{ row }">
              <div class="expand-wrapper" style="width: 96%; margin: 10px auto;">
                <vxe-toolbar>
                  <template #buttons>
                    <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventRouteSpecial(row)" v-if="dialogStatus != 'view'">新增行</el-button>
                    <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventRouteSpecial(row)" v-if="dialogStatus != 'view'">删除行</el-button>
                  </template>
                </vxe-toolbar>
                <vxe-table border show-overflow :ref="'rsTable' + row.index" :max-height="rsHeight" size="mini" keep-source :data="row.routeSpecials" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
                  <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
                  <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
                  <vxe-table-column field="avatar" title="照片" align="center" key="20">
                    <template slot-scope="scope">
                      <el-image style="width: 60px; height: 60px" :src="scope.row.staff.avatar" fit="cover" v-if="!!scope.row.staff && !!scope.row.staff.avatar && scope.row.staff.avatar != ''" @click="showUserAvatar(scope.row.staff)"></el-image>
                      <span v-else></span>
                    </template>
                  </vxe-table-column>
                  <vxe-table-column field="staffId" title="员工" align="center" key="30" width="280">
                    <template slot-scope="scope">
                      <el-autocomplete :ref="'itemStaffElac' + row.index + '-' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.staff.nickname" :fetch-suggestions="((queryString, cb) => { queryRsStaff(queryString, cb, scope.row, row) })" @select="handleSelRsStaff(scope.row, row, $event)" style="width: 240px;" :disabled="dialogStatus == 'view'" placeholder="请选择 员工">
                        <i slot="suffix" v-if="!!scope.row.staffId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowRsStaff(scope.row)" />
                        <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowRsStaff(scope, row)" v-if="dialogStatus != 'view'" />
                      </el-autocomplete>
                    </template>
                  </vxe-table-column>
                  <vxe-table-column field="staff.mobile" title="手机号码" align="center" key="40" />
                  <vxe-table-column field="price" title="工价(元)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }" key="50" />
                  <vxe-table-column field="remark" title="备注" align="center" :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" key="60" />
                  <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
                    <template slot-scope="scope">
                      <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventRouteSpeical(scope.row, row)"></i>
                    </template>
                  </vxe-table-column>
                </vxe-table>
              </div>
            </template>
          </vxe-table-column>
          <vxe-table-column field="bdProcedure.name" title="工序名称" align="center" key="30" />
          <vxe-table-column field="bdProcedure.remark" title="工序说明" align="center" key="40" />
          <vxe-table-column field="price" title="工价(元)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }" key="50" />
          <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
            <template slot-scope="scope">
              <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventRoute(scope.row)"></i>
            </template>
          </vxe-table-column>
        </vxe-table>
      </el-col>
    </el-row>

    <procedureSelDialog ref="procedureSelDialog" :selMode="true" :selMultiple="selProcedureMultiple" :excludeIds="excludeProcedureIds" @chooseData="handleRetProcedure"></procedureSelDialog>

    <staffSelDialog ref="staffSelDialog" :selMultiple="selRsStaffMultiple" :excludeIds="excludeRsStaffIds" @chooseData="handleRetRsStaff"></staffSelDialog>

  </div>
</template>

<script>
import { list as procedureList } from "@/api/basedata/procedure";
import { getUsers as staffList } from "@/api/system/user";
import { detail as wageDetail } from "@/api/basedata/wages";
import { guid } from "@/api/guid";
import { 
updateProcessPrice,
} from "@/api/basedata/material";

import procedureSelDialog from "@/views/basedata/procedure/listDialog.vue";
import staffSelDialog from "@/components/chooseUser";

export default {
  name: "routes",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
    form: {
      type: Object,
      default: () => ({}),
    },
    wageOptions: {
      type: Array,
      default: [],
    },
  },
  components: {
    procedureSelDialog,
    staffSelDialog,
  },
  data() {
    return {
      routeHeight: 400,
      selProcedureMultiple: false,
      routeIndex: null,
      excludeProcedureIds: [],
      routeData: [],
      validRulesRoute: {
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
            message: "工价(元) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "工价(元) 格式不正确",
          },
        ],
      },
      rsHeight: 340,
      selRsStaffMultiple: false,
      routeSpecialIndex: null,
      excludeRsStaffIds: [],
      selRouteSpecialRow: null,
    };
  },
  methods: {
    updateProcessPrice(form) {
      this.$confirm("是否确认更新工价", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.loading = true;
        updateProcessPrice(form.id)
          .then(() => {
            this.loading = false;
            this.$message.success("更新成功！");
          })
          .catch(() => {
            this.loading = false;
          });
      });
    },
    showUserAvatar(user) {
      this.$emit("showUserAvatar", user);
    },
    queryRsStaff(queryString, cb, row, prtRow) {
      if (!prtRow.procedureId || prtRow.procedureId == "") {
        this.$message.warning("请选择工序");
        return;
      }

      row.staffId = null;
      row.staff.id = null;
      row.staff.nickname = null;
      row.staff.mobile = null;

      this.excludeRsStaffIds = [];
      this.$refs["rsTable" + prtRow.index].getTableData().fullData.map((r) => {
        if (!!r.staffId && r.staffId != "" && r.index != row.index) {
          this.excludeRsStaffIds.push(r.staffId);
        }
      });

      let params = {
        commFilter: queryString,
        excludeIds: this.excludeRsStaffIds.join(","),
      };
      staffList(params)
        .then((res) => {
          let arr = [];
          res.data.map((r) => {
            arr.push({
              value: r.nickname + "  " + r.mobile,
              ...r,
            });
          });
          cb(arr);
        })
        .catch((err) => {
          console.log("🚀 ~ file: dialog.vue:684 ~ queryRsStaff ~ err:", err);
          cb([]);
        });
    },
    handleSelRsStaff(row, prtRow, item) {
      let rows = this.$refs["rsTable" + prtRow.index].getTableData().fullData;
      let tf = rows.some((r) => {
        if (r.index != row.index && r.staffId == item.id) {
          return true;
        }
      });
      if (!tf) {
        row.staffId = item.id;
        row.staff = {
          id: item.id,
          nickname: item.nickname,
          mobile: item.mobile,
        };
      } else {
        row.staffId = null;
        row.staff = {
          id: null,
          nickname: null,
          mobile: null,
        };
      }
    },
    handleRetRsStaff(data) {
      if (!this.selRouteSpecialRow) {
        this.$message.warning("未检测到工序工价选中行，请重新选择数据行");
        return;
      }

      if (!!this.selRsStaffMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // 获取现有数据
          let staffArr = [];
          let rows =
            this.$refs["rsTable" + this.selRouteSpecialRow.index].getTableData()
              .tableData;
          if (!!rows && rows.length > 0) {
            rows.map((r) => {
              if (!!r.staffId && r.staffId != "") {
                staffArr.push(r.staffId);
              }
            });
          }

          // 筛选新增数据
          let retData = [];
          data.map((r) => {
            if (staffArr.indexOf(r.id) < 0) {
              retData.push(r);
            }
          });
          if (retData.length > 0) {
            // 第一行覆盖
            let tf = this.$refs["rsTable" + this.selRouteSpecialRow.index]
              .getTableData()
              .tableData.some((r) => {
                if (r.index == this.routeSpecialIndex) {
                  r.staffId = retData[0].id;
                  r.staff = {
                    id: retData[0].id,
                    nickname: retData[0].nickname,
                    mobile: retData[0].mobile,
                  };

                  return true;
                }
              });

            var startIdx = 1;
            if (!tf) {
              startIdx = 0;
            }

            // 后续行新增
            if (retData.length > startIdx) {
              for (var i = startIdx; i < retData.length; i++) {
                this.$refs["rsTable" + this.selRouteSpecialRow.index].insertAt(
                  {
                    index: guid(),
                    staffId: retData[i].id,
                    staff: {
                      id: retData[i].id,
                      nickname: retData[i].nickname,
                      mobile: retData[i].mobile,
                    },
                    price: null,
                    remark: null,
                  },
                  -1
                );
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs["rsTable" + this.selRouteSpecialRow.index]
              .getTableData()
              .tableData.some((r) => {
                if (r.index == this.routeSpecialIndex) {
                  r.staffId = null;
                  r.staff = {
                    id: null,
                    nickname: null,
                    mobile: null,
                  };
                }
              });
          }

          this.$refs["rsTable" + this.selRouteSpecialRow.index].$forceUpdate();
          this.routeData.some((r) => {
            if (r.index == this.selRouteSpecialRow.index) {
              r.routeSpecials =
                this.$refs[
                  "rsTable" + this.selRouteSpecialRow.index
                ].getTableData().fullData;

              // 最后一行不为空时，新增行
              if (
                !!rows[rows.length - 1].staffId &&
                rows[rows.length - 1].staffId != ""
              ) {
                this.addItemRouteSpecial(r);
              }

              return true;
            }
          });
        }
      } else {
        // 单选
      }

      this.selRouteSpecialRow = null;
      this.$refs.staffSelDialog.dialogVisible = false;
    },
    clearRowRsStaff(row) {
      row.staffId = null;
      row.staff = {
        id: null,
        nickname: null,
        mobile: null,
      };
    },
    chooseRowRsStaff(scope, prtRow) {
      this.$refs[
        "itemStaffElac" + prtRow.index + "-" + scope.rowIndex
      ].activated = false;

      if (!prtRow.procedureId || prtRow.procedureId == "") {
        this.$message.warning("请选择工序");
        return;
      }

      this.routeSpecialIndex = scope.row.index;
      this.selRouteSpecialRow = prtRow;

      this.excludeRsStaffIds = [];
      this.$refs["rsTable" + prtRow.index].getTableData().fullData.map((r) => {
        if (!!r.staffId && r.staffId != "") {
          this.excludeRsStaffIds.push(r.staffId);
        }
      });

      this.selRsStaffMultiple = true;
      this.$refs.staffSelDialog.dialogVisible = true;
    },
    removeEventRouteSpecial(row) {
      let selRows = this.$refs["rsTable" + row.index].getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs["rsTable" + row.index].removeCheckboxRow();
          this.$refs["rsTable" + row.index].$forceUpdate();
          row.routeSpecials =
            this.$refs["rsTable" + row.index].getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventRouteSpecial(row) {
      this.addItemRouteSpecial(row);
    },
    addItemRouteSpecial(row) {
      row.routeSpecials.push({
        index: guid(),
        staffId: null,
        staff: {
          id: null,
          nickname: null,
          mobile: null,
        },
        price: null,
        remark: null,
      });
    },
    removeRowEventRouteSpeical(row, prtRow) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs["rsTable" + prtRow.index].remove(row);
        this.$refs["rsTable" + prtRow.index].$forceUpdate();
        prtRow.routeSpecials =
          this.$refs["rsTable" + prtRow.index].getTableData().fullData;
      });
    },
    queryProcedure(queryString, cb, row) {
      row.procedureId = null;
      row.bdProcedure.id = null;
      row.bdProcedure.name = null;
      row.bdProcedure.remark = null;

      this.excludeProcedureIds = [];
      this.$refs.routeTable.getTableData().fullData.map((r) => {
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
          console.log("🚀 ~ file: dialog.vue:670 ~ queryProcedure ~ err:", err);
          cb([]);
        });
    },
    handleSelProcedure(row, item) {
      let rows = this.$refs.routeTable.getTableData().fullData;
      let tf = rows.some((r) => {
        if (r.index != row.index && r.procedureId == item.id) {
          return true;
        }
      });
      if (!tf) {
        row.procedureId = item.id;
        row.bdProcedure = {
          id: item.id,
          number: item.number,
          name: item.name,
          remark: item.remark,
        };
      } else {
        row.procedureId = null;
        row.bdProcedure = {
          id: null,
          number: null,
          name: null,
          remark: null,
        };
      }
    },
    handleRetProcedure(data) {
      if (!!this.selProcedureMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // 获取现有数据
          let procedureArr = [];
          let rows = this.$refs.routeTable.getTableData().fullData;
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
            let tf = this.$refs.routeTable.getTableData().fullData.some((r) => {
              if (r.index == this.routeIndex) {
                r.procedureId = retData[0].id;
                r.bdProcedure = {
                  id: retData[0].id,
                  number: retData[0].number,
                  name: retData[0].name,
                  remark: retData[0].remark,
                };

                return true;
              }
            });

            var startIdx = 1;
            if (!tf) {
              startIdx = 0;
            }

            // 后续行新增
            if (retData.length > startIdx) {
              for (var i = startIdx; i < retData.length; i++) {
                this.$refs.routeTable.insertAt(
                  {
                    index: guid(),
                    procedureId: retData[i].id,
                    bdProcedure: {
                      id: retData[i].id,
                      number: retData[i].number,
                      name: retData[i].name,
                      remark: retData[i].remark,
                    },
                    price: null,
                    routeSpecials: [],
                  },
                  -1
                );
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.routeTable.getTableData().fullData.some((r) => {
              if (r.index == this.routeIndex) {
                r.procedureId = null;
                r.bdProcedure = {
                  id: null,
                  number: null,
                  name: null,
                  remark: null,
                };
              }
            });
          }

          this.$refs.routeTable.$forceUpdate();
          this.routeData = this.$refs.routeTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          if (
            !!rows[rows.length - 1].procedureId &&
            rows[rows.length - 1].procedureId != ""
          ) {
            this.addItemRoute();
          }
        }
      } else {
        // 单选
      }

      this.$refs.procedureSelDialog.dialog = false;
    },
    clearRowProcedure(row) {
      row.procedureId = null;
      row.bdProcedure = {
        id: null,
        number: null,
        name: null,
        remark: null,
      };
    },
    chooseRowProcedure(scope) {
      this.$refs["itemProcedureNumElac" + scope.rowIndex].activated = false;

      this.routeIndex = scope.row.index;

      this.excludeProcedureIds = [];
      this.$refs.routeTable.getTableData().fullData.map((r) => {
        if (!!r.procedureId && r.procedureId != "") {
          this.excludeProcedureIds.push(r.procedureId);
        }
      });

      this.selProcedureMultiple = true;
      this.$refs.procedureSelDialog.dialog = true;
    },
    removeEventRoute() {
      let selRows = this.$refs.routeTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.routeTable.removeCheckboxRow();
          this.$refs.routeTable.$forceUpdate();
          this.routeData = this.$refs.routeTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventRoute() {
      this.addItemRoute();
    },
    addItemRoute() {
      let item = {
        index: guid(),
        no: (this.routeData.length + 1) * 10,
        procedureId: null,
        bdProcedure: {
          id: null,
          number: null,
          name: null,
          remark: null,
        },
        price: null,
        routeSpecials: [],
      };
      this.addItemRouteSpecial(item);
      this.routeData.push(item);
    },
    removeRowEventRoute(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.routeTable.remove(row);
        this.$refs.routeTable.$forceUpdate();
        this.routeData = this.$refs.routeTable.getTableData().fullData;
      });
    },
    wageChg(val) {
      this.$refs.routeTable.remove();
      this.routeData = [];

      wageDetail(val).then((res) => {
        if (!!res && !!res.data) {
          res.data.bdWagesItems.map((r) => {
            let item = {
              index: guid(),
              no: r.no,
              procedureId: r.procedureId,
              bdProcedure: {
                id: r.procedureId,
                number: r.procedureNumber,
                name: r.procedureName,
                remark: r.remark,
              },
              price: r.price,
              routeSpecials: [],
            };
            this.addItemRouteSpecial(item);
            this.routeData.push(item);
          });
        }
      });
    },
  },
};
</script>

<style scoped>
</style>