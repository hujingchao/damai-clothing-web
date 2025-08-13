<template>
  <div class="app-container">
    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button size="mini" type="primary" plain :loading="loading" @click="handleReturnData" v-if="selMode">返回数据</el-button>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSearch(true)">刷新</el-button>
        <el-button size="mini" type="success" :loading="loading" @click="handleCreate">新增</el-button>
        <el-button size="mini" type="success" plain :loading="loading" @click="handleCopy">复制</el-button>
        <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px" v-if="!selMode">删除</el-button>
      </template>
    </vxe-toolbar>

    <vxe-toolbar :refresh="{ query: handleSearch }" custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <span style="font-weight: 600;">编码：</span>
          <el-input v-model="queryParams.number" clearable size="mini" style="width:190px"></el-input>

          <span style="font-weight: 600; margin-left: 10px;">名称：</span>
          <el-input v-model="queryParams.name" clearable size="mini" style="width:190px"></el-input>

          <span style="font-weight: 600; margin-left: 10px;">工序：</span>
          <el-autocomplete ref="procedureElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="procedureVal" :fetch-suggestions="queryProcedure" @select="handleSelProcedure" style="width: 260px;">
            <i slot="suffix" v-if="!!procedureVal" class="el-icon-circle-close el-input__icon" @click="clearProcedure" />
            <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseProcedure" />
          </el-autocomplete>

          <span style="font-weight: 600; margin-left: 10px;">员工：</span>
          <el-select v-model="queryParams.staffId" clearable size="mini" style="width:220px">
            <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
            </el-option>
          </el-select>

          <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
          <el-button @click="cancel" type="primary" size="mini" :loading="loading" style="margin-left: 10px;">重置</el-button>
        </div>
      </template>
    </vxe-toolbar>
    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox" align="center" width="55" v-if="!!selMultiple" />
      <vxe-table-column type="seq" align="center" width="55" title="序号" />
      <vxe-table-column field="number" title="编码" align="center" type="expand">
        <template #default="{ row }">
          <span @click="toDetail(row)" style="color: #1890ff; cursor: pointer;">{{ row.number }}</span>
        </template>
        <template #content="{ row }">
          <div class="expand-wrapper">
            <el-form :model="row" :ref="'form' + row.index" size="mini" label-width="120px" style="margin: 20px 40px;">
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item label="编码" prop="number" size="mini">
                    <span>{{ row.number }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="名称" prop="name" size="mini">
                    <span>{{ row.name }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="负责人" prop="leaderId" size="mini">
                    <span v-if="!!row.leader">{{ row.leader.nickname + " " + row.leader.mobile }}</span>
                    <span v-else></span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="6">
                  <el-form-item label="创建人" prop="creator" size="mini">
                    <span>{{ row.creator }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="创建时间" prop="createTime" size="mini">
                    <span>{{ row.createTime }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="修改人" prop="updater" size="mini">
                    <span>{{ row.updater }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="修改时间" prop="updateTime" size="mini">
                    <span>{{ row.updateTime }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="备注" prop="remark" size="mini">
                    <span>{{ row.remark }}</span>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="10">
                <el-col :span="24">
                  <el-tabs v-model="row.activeTableName">
                    <el-tab-pane label="工序信息" name="procedure">
                      <vxe-table border show-overflow :ref="'procedureTable' + row.index" size="mini" :data="row.procedures">
                        <vxe-table-column type="seq" width="60" title="序号" align="center" />
                        <vxe-table-column field="procedureNumber" title="工序编码" align="center" />
                        <vxe-table-column field="procedureName" title="工序名称" align="center" />
                        <vxe-table-column field="procedureRemark" title="工序说明" align="center" />
                      </vxe-table>
                    </el-tab-pane>
                    <el-tab-pane label="员工信息" name="staff">
                      <vxe-table border show-overflow :ref="'staffTable' + row.index" size="mini" :data="row.staffs">
                        <vxe-table-column type="seq" width="60" title="序号" align="center" />
                        <vxe-table-column field="staffName" title="员工名称" align="center" />
                        <vxe-table-column field="staffPhone" title="员工手机号码" align="center" />
                      </vxe-table>
                    </el-tab-pane>
                  </el-tabs>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="name" title="名称" align="center" />
      <vxe-table-column field="leader" title="负责人" align="center">
        <template slot-scope="scope">
          <span v-if="!!scope.row.leader">{{ scope.row.leader.nickname + " " + scope.row.leader.mobile }}</span>
          <span v-else></span>
        </template>
      </vxe-table-column>
      <vxe-table-column title="操作" align="center" width="160" v-if="!selMode">
        <template slot-scope="scope">
          <el-button v-if="checkPermission(['1'])" type="text" size="mini" @click="handleEdit(scope.row)">编辑</el-button>
          <el-popover style="margin-left: 10px;" :ref="scope.row.id" placement="top" width="180">
            <p>确定删除吗？</p>
            <div style="text-align: right; margin: 0">
              <el-button size="mini" type="text" @click="$refs[scope.row.id].doClose()">取消</el-button>
              <el-button :loading="loading" type="primary" size="mini" @click="subDelete(scope.row)">确定
              </el-button>
            </div>
            <el-button v-if="checkPermission(['1'])" slot="reference" type="text" size="mini">删除</el-button>
          </el-popover>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

    <procedureSelDialog ref="procedureSelDialog" :selMode="true" :selMultiple="selProcedureMultiple" @chooseData="handleRetProcedure"></procedureSelDialog>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { page, del, deleteByIds } from "@/api/basedata/manualLedger";
import { list as procedureList } from "@/api/basedata/procedure";
import { getAllUsers } from "@/api/system/user";

import procedureSelDialog from "@/views/basedata/procedure/listDialog.vue";

export default {
  name: "manualLedgerList",
  props: {
    selMode: {
      type: Boolean,
      default: false,
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
  },
  components: {
    procedureSelDialog,
  },
  data() {
    return {
      loading: false,
      staffOptions: [],
      selProcedureMultiple: false,
      queryParams: {
        number: null,
        name: null,
        procedureId: null,
        staffId: null,
        current: 1,
        size: 50,
      },
      procedureVal: null,
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
    };
  },
  provide() {
    return {};
  },
  created() {
    this.handleSearch(true);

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

    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    queryProcedure(queryString, cb) {
      this.queryParams.procedureId = null;
      let params = {
        commFilter: queryString,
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
          console.log("🚀 ~ file: index.vue:225 ~ procedureList ~ err:", err);
          cb([]);
        });
    },
    handleSelProcedure(item) {
      this.queryParams.procedureId = item.id;
      this.procedureVal = item.number + "  " + item.name;
    },
    clearProcedure() {
      this.queryParams.procedureId = null;
      this.procedureVal = null;
    },
    chooseProcedure() {
      this.$refs.procedureElac.activated = false;

      this.selProcedureMultiple = false;
      this.$refs.procedureSelDialog.dialog = true;
    },
    handleRetProcedure(data) {
      if (!!this.selProcedureMultiple) {
      } else {
        this.queryParams.procedureId = data.id;
        this.procedureVal = data.number + "  " + data.name;
      }

      this.$refs.procedureSelDialog.dialog = false;
    },
    checkPermission,
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;
      page(this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          this.tableData.map((r) => {
            this.$set(r, "activeTableName", "procedure");
          });

          this.loading = false;

          if (!!isReset) {
            if (!!this.$refs.xTable) {
              this.$refs.xTable.clearCheckboxReserve();
            }
            this.selectionRows = [];
          }
        })
        .catch((err) => {
          console.log(err);
          this.loading = false;
        });
    },
    dbClick(item) {
      if (item.row) {
        if (!this.selMultiple) {
          this.$emit("chooseData", item.row);
        } else {
          let selRows = this.selectionRows;
          selRows.push(item.row);
          this.$emit("chooseData", selRows);
        }
      }
    },
    handleReturnData() {
      if (this.selMultiple) {
        let selRows = this.selectionRows;
        console.log("selRows", selRows);
        if (!!selRows && selRows.length > 0) {
          this.$emit("chooseData", selRows);
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      } else {
        let selRow = this.$refs.xTable.getCurrentRecord();
        if (!!selRow) {
          this.$emit("chooseData", selRow);
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      }
    },
    handleBatchDel() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let ids = [];
        selRows.map((r) => {
          ids.push(r.id);
        });
        this.$confirm("是否确认删除", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            deleteByIds(ids)
              .then((res) => {
                this.loading = false;

                if (!!this.$refs.xTable) {
                  this.$refs.xTable.clearCheckboxReserve();
                }
                this.selectionRows = [];

                this.$notify({
                  title: "删除成功",
                  type: "success",
                  duration: 2500,
                });
                this.handleSearch();
              })
              .catch((err) => {
                this.loading = false;
                console.log(
                  "🚀 ~ file: list.vue:194 ~ deleteByIds ~ err:",
                  err
                );
              });
          })
          .catch(() => {
            this.loading = false;
          });
      } else {
        this.loading = false;

        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    toDetail(row) {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "detail";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "view",
          id: row.id,
        },
      });
    },
    handleEdit(row) {
      const editFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "edit";
      this.$router.push({
        path: editFullPath,
        query: {
          dialogStatus: "edit",
          id: row.id,
        },
      });
    },
    handleCopy() {
      let selRows = this.selectionRows;
      if (!!selRows && selRows.length == 1) {
        const addFullPath =
          this.$route.fullPath.substring(
            0,
            this.$route.fullPath.lastIndexOf("/") + 1
          ) + "add";
        this.$router.push({
          path: addFullPath,
          query: {
            dialogStatus: "add",
            id: selRows[0].id,
          },
        });
      } else {
        this.$notify({
          title: "请选择一行数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    handleCreate() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
        },
      });
    },
    cancel() {
      this.resetForm();
      
      this.handleSearch(true);
    },
    resetForm() {
      this.procedureVal = null;
      this.queryParams = {
        number: null,
        name: null,
        procedureId: null,
        staffId: null,
        current: 1,
        size: 50,
      };
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    subDelete(row) {
      this.loading = true;
      del(row.id)
        .then((res) => {
          this.loading = false;
          this.$refs[row.id].doClose();

          this.selectionRows = this.selectionRows.filter((r) => r.id != row.id);

          this.handleSearch();
          this.$notify({
            title: "删除成功",
            type: "success",
            duration: 2500,
          });
        })
        .catch((err) => {
          this.loading = false;
          this.$refs[row.id].doClose();

          console.log(err);
        });
    },
    // 复选框事件(保留翻页选中的数据)
    checkboxChange({ checked, records, reserves, row }) {
      // console.log(checked ? '勾选事件' : '取消事件')
      // console.log('当前选中的数据：' + records)
      // console.log('翻页时其他页的数据：' + reserves)
      // console.log('当前选中的数据行：' + row )
      //勾选选中时
      if (checked) {
        //第一次选数据，还未进行翻页时
        if (reserves.length == 0) {
          this.selectionRows = records;
        } else {
          //数据集合，翻页存在已选中的数据时,拼接新选中的数据
          this.selectionRows = [...reserves, ...records];
        }
      } else {
        //取消选中时
        this.selectionRows = this.selectionRows.filter(
          (item) => item.id !== row.id
        );
      }
    },
    //vxe复选框当前页全选中方法(保留翻页选中的数据)：
    selectAllCheckboxChange({ checked, records, reserves }) {
      // console.log(checked ? '勾选事件' : '取消事件')
      // console.log('当前选中的数据：' + records)
      // console.log('翻页时其他页的数据：' + reserves)
      //全选中时
      if (checked) {
        //第一次选数据，还未进行翻页时
        if (reserves.length == 0) {
          this.selectionRows = records;
        } else {
          //数据集合，翻页存在已选中的数据时,拼接新选中的数据
          this.selectionRows = [...reserves, ...records];
        }
      } else {
        //取消全选时,直接将翻页数据赋值，当前页数据不用加上
        this.selectionRows = reserves;
      }
    },
  },
};
</script>

<style scoped></style>