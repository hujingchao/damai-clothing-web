<template>
  <div class="app-container">
    <el-container v-loading="loading">
      <el-aside width="250px" style="background: transparent; padding: 0;">
        <vxe-toolbar ref="xToolbar" style="padding: 0 0;">
          <template #buttons>
            <el-button class="treeBtnCls" type="text" icon="el-icon-document-add" :loading="loading" @click="handleCreateCate"></el-button>
            <el-button class="treeBtnCls" type="text" icon="el-icon-edit-outline" :loading="loading" @click="handleEditCate"></el-button>
            <el-button class="treeBtnCls" type="text" icon="el-icon-document-delete" :loading="loading" @click="handleDelCate"></el-button>
          </template>
        </vxe-toolbar>
        <el-input size="mini" v-model="filterText" />
        <div :style="{ height: heightNumber + 'px', display: 'block', overflowY: 'auto', marginTop: '3px' }">
          <el-tree class="filter-tree" node-key="id" @node-click="clickNode" :expand-on-click-node="false" :data="customerCateData" :props="defaultProps" default-expand-all :filter-node-method="filterNode" ref="elTree" highlight-current>
          </el-tree>
        </div>
      </el-aside>

      <el-main style="padding: 0; margin-left: 6px;">
        <vxe-toolbar ref="xToolbar">
          <template #buttons>
            <el-form>
              <el-row>
                <el-button size="mini" type="primary" plain :loading="loading" @click="handleReturnData" v-if="selMode">返回数据</el-button>
                <el-button size="mini" type="primary" :loading="loading" @click="handleSearch(true)">刷新</el-button>
                <el-button size="mini" type="success" :loading="loading" @click="handleCreate" v-if="checkPermission(['1'])">新增</el-button>
                <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px" v-if="checkPermission(['1']) && !selMode">删除</el-button>
              </el-row>
              <el-row style="margin-top: 5px;">
                <span style="font-weight: 600;">编码：</span>
                <el-input v-model="queryParams.number" clearable size="mini" style="width:190px"></el-input>

                <span style="font-weight: 600; margin-left: 10px;">名称：</span>
                <el-input v-model="queryParams.name" clearable size="mini" style="width:190px"></el-input>

                <span style="font-weight: 600; margin-left: 10px;">简称：</span>
                <el-input v-model="queryParams.simpleName" clearable size="mini" style="width:190px"></el-input>

                <span style="font-weight: 600; margin-left: 10px;">联系电话：</span>
                <el-input v-model="queryParams.contactNumber" clearable size="mini" style="width:190px"></el-input>

                <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
                <el-button @click="cancel" type="primary" size="mini" :loading="loading" style="margin-left: 10px;">重置</el-button>
              </el-row>
            </el-form>
          </template>
        </vxe-toolbar>
        <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
          <vxe-table-column type="checkbox" align="center" width="55" v-if="!!selMultiple" />
          <vxe-table-column type="seq" align="center" width="55" title="序号" />
          <vxe-table-column field="number" title="客户编码" align="center">
            <template slot-scope="scope">
              <span @click="toDetail(scope.row)" style="color: #1890ff; cursor: pointer;">{{ scope.row.number }}</span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="name" title="名称" align="center" />
          <vxe-table-column field="simpleName" title="简称" align="center" />
          <vxe-table-column field="customerCateName" title="分类" align="center" />
          <vxe-table-column field="contactNumber" title="联系电话" align="center" />
          <vxe-table-column field="fax" title="传真" align="center" />
          <vxe-table-column field="address" title="地址" align="center" />
          <vxe-table-column title="操作" align="center" width="140" v-if="!selMode">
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
      </el-main>
    </el-container>

    <e-dialog ref="eDialog" :sup_this="sup_this"></e-dialog>

    <cate-dialog ref="cateDialog" @refreshTree="refreshTree"></cate-dialog>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { page, del, deleteByIds } from "@/api/basedata/customer";
import {
  list as listCustomerCate,
  del as delCustomerCate,
} from "@/api/basedata/customerCate";

import eDialog from "./dialog";
import cateDialog from "./cateDialog";

export default {
  name: "customerList",
  props: {
    selMode: {
      type: Boolean,
      default: false,
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
    excludeIds: {
      type: Array,
      default: () => [],
    },
  },
  components: { eDialog, cateDialog },
  data() {
    return {
      sup_this: this,
      loading: false,
      queryParams: {
        id: null,
        number: null,
        name: null,
        simpleName: null,
        customerCateId: null,
        customerCateIds: null,
        contactNumber: null,
        excludeIds: null,
        current: 1,
        size: 50,
      },
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
      filterText: null,
      customerCateData: [],
      defaultProps: {
        children: "children",
        label: "name",
      },
    };
  },
  created() {
    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    handleGetListCustomerCate() {
      this.customerCateData = [];
      listCustomerCate({}).then((res) => {
        if (!!res) {
          this.customerCateData = [
            {
              id: "0",
              name: "客户分类",
              children: res.data,
            },
          ];

          this.$nextTick(() => {
            if (
              !this.queryParams.customerCateId ||
              this.queryParams.customerCateId == ""
            ) {
              this.$refs.elTree.setCurrentKey(this.customerCateData[0].id);
            } else {
              this.$refs.elTree.setCurrentKey(this.queryParams.customerCateId);
            }
          });
        }
      });
    },
    handleCreateCate() {
      this.$refs.cateDialog.form.id = null;
      this.$refs.cateDialog.dialog = {
        visible: true,
      };
    },
    handleEditCate() {
      if (
        !this.$refs.elTree.getCurrentKey() ||
        this.$refs.elTree.getCurrentKey() == "" ||
        this.$refs.elTree.getCurrentKey() == "0"
      ) {
        this.$message.warning("请选择一个非根节点修改");
        return;
      } else {
        this.$refs.cateDialog.form.id = this.$refs.elTree.getCurrentKey();
        this.$refs.cateDialog.dialog = {
          visible: true,
        };
      }
    },
    handleDelCate() {
      this.loading = true;
      if (
        !this.$refs.elTree.getCurrentKey() ||
        this.$refs.elTree.getCurrentKey() == "" ||
        this.$refs.elTree.getCurrentKey() == "0"
      ) {
        this.loading = false;
        this.$message.warning("请选择一个非根节点删除");
        return;
      } else {
        let cateId = this.$refs.elTree.getCurrentKey();
        delCustomerCate(cateId)
          .then((res) => {
            this.loading = false;
            this.$message.success("删除成功");

            this.queryParams.customerCateId = null;

            this.handleQuery(this.queryParams, false);

            return;
          })
          .catch((err) => {
            this.loading = false;
            // this.$message.error("删除失败：" + err);
            return;
          });
      }
    },
    clickNode(e) {
      this.queryParams = {
        id: null,
        number: null,
        name: null,
        simpleName: null,
        customerCateId: e.id == "0" ? null : e.id,
        customerCateIds: null,
        contactNumber: null,
        excludeIds: null,
        current: 1,
        size: 50,
      };
      this.handleSearch(true);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    refreshTree() {
      this.handleSearch(false);
    },
    checkPermission,
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      this.queryParams.excludeIds = this.excludeIds.join(",");

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;

      this.loading = true;

      this.handleGetListCustomerCate();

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
      this.$refs.eDialog.form.id = row.id;
      this.$refs.eDialog.getInfo();

      this.$refs.eDialog.dialogStatus = "view";
      this.$refs.eDialog.dialogVisible = true;
    },
    handleEdit(row) {
      this.$refs.eDialog.form.id = row.id;
      this.$refs.eDialog.getInfo();

      this.$refs.eDialog.dialogStatus = "update";
      this.$refs.eDialog.dialogVisible = true;
    },
    handleCreate() {
      this.$refs.eDialog.dialogStatus = "create";
      this.$refs.eDialog.dialogVisible = true;
    },
    cancel() {
      this.resetForm();
      
      this.handleSearch(true);
    },
    resetForm() {
      this.queryParams = {
        id: null,
        number: null,
        name: null,
        simpleName: null,
        customerCateId: null,
        customerCateIds: null,
        contactNumber: null,
        excludeIds: null,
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

<style scoped>
.treeBtnCls {
  padding-top: 0px;
  padding-bottom: 0px;
  font-size: 20px;
}
</style>