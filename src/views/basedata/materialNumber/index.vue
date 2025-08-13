<template>
  <div class="app-container">
    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSearch(true)">刷新</el-button>
        <el-button size="mini" type="success" :loading="loading" @click="handleCreate">新增</el-button>
        <el-button size="mini" type="success" plain :loading="loading" @click="handleCopy">复制</el-button>
        <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px">删除</el-button>
      </template>
    </vxe-toolbar>

    <vxe-toolbar :refresh="{ query: handleSearch }" custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">货品编码：</span>
              <el-input v-model="queryParams.number" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">名称：</span>
              <el-input v-model="queryParams.name" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">辅料：</span>
              <el-autocomplete ref="auxMtrlElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="auxMtrlVal" :fetch-suggestions="queryAuxMtrl" @select="handleSelAuxMtrl" style="width: 260px;">
                <i slot="suffix" v-if="!!auxMtrlVal" class="el-icon-circle-close el-input__icon" @click="clearAuxMtrl" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseAuxMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">工序：</span>
              <el-autocomplete ref="procedureElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="procedureVal" :fetch-suggestions="queryProcedure" @select="handleSelProcedure" style="width: 260px;">
                <i slot="suffix" v-if="!!procedureVal" class="el-icon-circle-close el-input__icon" @click="clearProcedure" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseProcedure" />
              </el-autocomplete>
            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row row-id="id" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox" align="center" width="55" />
      <vxe-table-column type="seq" align="center" width="55" title="序号" />
      <vxe-table-column field="number" title="货品编码" align="center">
        <template #default="{ row }">
          <span @click="toDetail(row)" style="color: #1890ff; cursor: pointer;">{{ row.number }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="name" title="名称" align="center" />
      <vxe-table-column field="unitName" title="单位" align="center" />
      <vxe-table-column title="操作" align="center" width="160">
        <template slot-scope="scope">
          <el-button type="text" size="mini" @click="handleEdit(scope.row)">编辑</el-button>
          <el-popover style="margin-left: 10px;" :ref="scope.row.id" placement="top" width="180">
            <p>确定删除吗？</p>
            <div style="text-align: right; margin: 0">
              <el-button size="mini" type="text" @click="$refs[scope.row.id].doClose()">取消</el-button>
              <el-button :loading="loading" type="primary" size="mini" @click="subDelete(scope.row)">确定
              </el-button>
            </div>
            <el-button slot="reference" type="text" size="mini">删除</el-button>
          </el-popover>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

    <procedureSelDialog ref="procedureSelDialog" :selMode="true" :selMultiple="selProcedureMultiple" @chooseData="handleRetProcedure"></procedureSelDialog>

    <auxMtrlSelDialog ref="auxMtrlSelDialog" :selMode="true" :selStatus="'2'" :selMultiple="selAuxMtrlMultiple" @chooseData="handleRetAuxMtrl"></auxMtrlSelDialog>

  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { page, list, del, delByIds } from "@/api/basedata/material";
import { list as procedureList } from "@/api/basedata/procedure";

import procedureSelDialog from "@/views/basedata/procedure/listDialog.vue";
import auxMtrlSelDialog from "@/views/basedata/material/auxMaterial/listDialog.vue";

export default {
  name: "materialNumberList",
  props: {},
  components: {
    procedureSelDialog,
    auxMtrlSelDialog,
  },
  data() {
    return {
      loading: false,
      selAuxMtrlMultiple: false,
      selProcedureMultiple: false,
      queryParams: {
        materialGroup: 0,
        number: null,
        name: null,
        auxMtrlId: null,
        procedureId: null,
        current: 1,
        size: 50,
      },
      procedureVal: null,
      auxMtrlVal: null,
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
  created() {
    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    queryAuxMtrl(queryString, cb) {
      this.queryParams.auxMtrlId = null;
      let params = {
        commFilter: queryString,
        materialGroup: 1,
      };
      list(params)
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
          console.log("🚀 ~ file: index.vue:385 ~ queryAuxMtrl ~ err:", err);
          cb([]);
        });
    },
    handleSelAuxMtrl(item) {
      this.queryParams.auxMtrlId = item.id;
      this.auxMtrlVal = item.number + "  " + item.name;
    },
    clearAuxMtrl() {
      this.queryParams.auxMtrlId = null;
      this.auxMtrlVal = null;
    },
    chooseAuxMtrl() {
      this.$refs.auxMtrlElac.activated = false;

      this.selAuxMtrlMultiple = false;
      this.$refs.auxMtrlSelDialog.dialog = true;
    },
    handleRetAuxMtrl(data) {
      if (!!this.selAuxMtrlMultiple) {
      } else {
        this.queryParams.auxMtrlId = data.id;
        this.auxMtrlVal = data.number + "  " + data.name;
      }

      this.$refs.auxMtrlSelDialog.dialog = false;
    },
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
          console.log("🚀 ~ file: index.vue:470 ~ queryProcedure ~ err:", err);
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
            delByIds(ids)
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
                // this.$message.warning("删除异常：" + err);
                console.log("🚀 ~ file: list.vue:828 ~ delByIds ~ err:", err);
              });
          })
          .catch(() => {
            this.loading = false;
          });
      } else {
        this.loading = false;

        this.$notify({
          title: "请选择可删除数据",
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
        materialGroup: 0,
        number: null,
        name: null,
        inStatus: null,
        auxMtrlId: null,
        rawMtrlId: null,
        procedureId: null,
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
          // this.$message.warning("删除异常：" + err);
          console.log("🚀 ~ file: list.vue:971 ~ del ~ err:", err);

          this.$refs[row.id].doClose();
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
