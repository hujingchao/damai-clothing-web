<template>
  <div class="app-container">
    <vxe-toolbar>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">单据编码：</span>
              <el-input v-model="queryParams.no" placeholder="搜索 单据编码" clearable size="mini" style="width: 190px;"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">采购日期：</span>
              <el-date-picker v-model="value1" type="daterange" align="right" unlink-panels range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" :picker-options="pickerOptions" size="mini" style="width: 220px;" value-format="yyyy-MM-dd">
              </el-date-picker>

              <span style="font-weight: 600; margin-left: 10px;">辅料/原材料：</span>
              <el-autocomplete ref="mtrlElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="mtrlVal" :fetch-suggestions="queryMtrl" @select="handleSelMtrl" style="width: 260px;">
                <i slot="suffix" v-if="!!mtrlVal" class="el-icon-circle-close el-input__icon" @click="clearMtrl" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">单据状态：</span>
              <el-select v-model="billStatusArr" placeholder="搜索单据状态" multiple clearable filterable size="mini" style="width: 190px;">
                <el-option v-for="item in billStatusOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">采购类型：</span>
              <el-select v-model="billTypeArr" placeholder="搜索采购类型" multiple clearable filterable size="mini" style="width: 190px;">
                <el-option v-for="item in billTypeOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <el-button type="primary" plain :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'" @click="openVal = !openVal" size="mini" :loading="loading" style="margin-left: 10px;">{{ !!openVal ? '收起'
                  :
                  '展开' }}</el-button>
              <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
            </el-row>

            <el-row style="margin-top: 10px;" v-if="!!openVal">
              <span style="font-weight: 600; margin-left: 10px;">采购员：</span>
              <el-select v-model="purchaserArr" placeholder="搜索跟单员" multiple clearable filterable size="mini" style="width: 380px;">
                <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">跟单员：</span>
              <el-select v-model="followerArr" placeholder="搜索跟单员" multiple clearable filterable size="mini" style="width: 380px;">
                <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">供应商：</span>
              <el-select v-model="itemSupplierArr" placeholder="搜索供应商" multiple clearable filterable size="mini" style="width: 380px;">
                <el-option v-for="item in supplierOptions" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>

            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSearch">刷新</el-button>
        <el-button size="mini" type="danger" :loading="loading" @click="handleCreateAux">辅料新增</el-button>
        <el-button size="mini" type="success" :loading="loading" @click="handleCreateRaw">原材料新增</el-button>
        <el-button size="mini" type="success" plain :loading="loading" @click="handleCopy">复制</el-button>
        <el-button size="mini" type="warning" :loading="loading" @click="handleBatchSubmit">提交</el-button>
        <el-button size="mini" type="warning" plain :loading="loading" @click="handleBatchUnAudit" v-if="!selMode">反审核</el-button>
        <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button>
        <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px" v-if="!selMode">删除</el-button>
      </template>
    </vxe-toolbar>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id" :row-config="{ height: 60 }" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox" align="center" width="55" />
      <vxe-table-column type="seq" title="序号" align="center" width="55" />
      <vxe-table-column field="billStatus" title="单据状态" align="center" width="140">
        <template #default="{ row }">
          <span style="color: #F56C6C;" v-if="row.billStatus === 0">未提交</span>
          <span style="color: #E6A23C;" v-else-if="row.billStatus === 1">流转中</span>
          <span style="color: #67C23A;" v-else-if="row.billStatus === 2">已完成</span>
          <span style="color: #F56C6C;" v-else-if="row.billStatus === 3">重新审核</span>
          <span style="color: #909399;" v-else>暂存</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="no" title="单据编号" align="center" type="expand">
        <template #default="{ row }">
          <span @click="toDetail(row)" style="color: #1890ff; cursor: pointer;">{{ row.no }}</span>
        </template>
        <template #content="{ row }">
          <div class="expand-wrapper">
            <el-form :model="row" :ref="'form' + row.index" size="mini" label-width="120px" style="margin: 20px 40px;">
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="单据编码" prop="no" size="mini">
                    <span>{{ row.no }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="采购日期" prop="no" size="mini">
                    <span>{{ row.bizDate }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="采购员" prop="purchaser" size="mini">
                    <span>{{ row.purchaser }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="跟单员" prop="follower" size="mini">
                    <span>{{ row.follower }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="采购类型" prop="billType" size="mini">
                    <span>{{ row.billType }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="单据状态" prop="billStatus" size="mini">
                    <el-tag type="primary" v-if="row.billStatus === 0">未提交</el-tag>
                    <el-tag type="warning" v-else-if="row.billStatus === 1">流转中</el-tag>
                    <el-tag type="success" v-else-if="row.billStatus === 2">已完成</el-tag>
                    <el-tag type="primary" v-else-if="row.billStatus === 3">重新审核</el-tag>
                    <el-tag v-else>暂存</el-tag>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="24">
                  <el-form-item label="备注" prop="remark" size="mini">
                    <span>{{ row.remark }}</span>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="10">
                <el-col :span="24">
                  <vxe-table border show-overflow :ref="'xTable' + row.index" size="mini" :data="row.purchaseOrderItems">
                    <vxe-table-column type="seq" width="60" title="序号" align="center" />
                    <vxe-table-column field="mainPic" title="主图" width="76" align="center">
                      <template slot-scope="scope">
                        <el-image style="width: 60px; height: 60px" :src="scope.row.material.mainPic.url" fit="cover" v-if="!!scope.row.material && !!scope.row.material.mainPic" :preview-src-list="[scope.row.material.mainPic.url]"></el-image>
                        <span v-else></span>
                      </template>
                    </vxe-table-column>
                    <vxe-table-column field="material.number" :title="row.billType + '编码'" align="center" />
                    <vxe-table-column field="material.name" :title="row.billType + '名称'" align="center" />
                    <vxe-table-column field="color" title="颜色/色号" align="center" />
                    <vxe-table-column field="specification" title="规格" align="center" />
                    <vxe-table-column field="material.unitName" title="单位" align="center" />
                    <vxe-table-column field="qty" title="数量" align="center" />
                    <vxe-table-column field="instockQty" title="入库数量" align="center" v-if="row.billStatus == 2" />
                    <vxe-table-column field="supplier.name" title="供应商" align="center" />
                    <vxe-table-column field="supplier.contact" title="联系人" align="center" />
                    <vxe-table-column field="supplier.contactNumber" title="联系电话" align="center" />
                    <vxe-table-column field="supplier.address" title="地址" align="center" />
                    <vxe-table-column field="remark" title="备注" align="center" />
                  </vxe-table>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="billType" title="采购类型" align="center" />
      <vxe-table-column field="bizDate" title="采购日期" align="center">
        <template #default="{ row }">
          <span>{{ getDateStr(row.bizDate) }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="purchaser" title="采购员" align="center" />
      <vxe-table-column field="follower" title="跟单员" align="center" />

      <vxe-table-column field="creator" title="创建人" align="center" />
      <vxe-table-column field="auditTime" title="发布日期" align="center">
        <template #default="{ row }">
          <span>{{ getDateStr(row.auditTime) }}</span>
        </template>
      </vxe-table-column>

      <vxe-table-column field="options" title="操作" align="center" width="200" v-if="!selMode">
        <template slot-scope="scope">
          <div class="optionsCellClass">
            <el-button v-if="scope.row.billStatus == 2" type="text" size="mini" @click="handleListInstock(scope.row)">查看入库</el-button>
            <el-button v-if="scope.row.billStatus == 2&&!scope.row.isAllInStock" type="text" size="mini" @click="handleAddInstock(scope.row)">采购入库</el-button>
            <el-button v-if="scope.row.billStatus != 1 && scope.row.billStatus != 2" type="text" size="mini" @click="handleEdit(scope.row)">修改</el-button>
            <el-button type="text" size="mini" @click="toDetail(scope.row)">详情</el-button>
            <el-button type="text" size="mini" v-if="scope.row.billStatus != 1 && scope.row.billStatus != 2" @click="submitData(scope.row)" style="margin-left: 10px;">提交</el-button>
            <el-button type="text" size="mini" v-if="scope.row.billStatus == 2" @click="unAuditData(scope.row)">反审核</el-button>
            <el-button v-if="scope.row.billStatus != 1 && scope.row.billStatus != 2" type="text" size="mini" @click="handleDel(scope.row)">删除</el-button>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

    <mtrlSelDialog ref="mtrlSelDialog" :selMode="true" :selStatus="'2'" :selMultiple="selMtrlMultiple" @chooseData="handleRetMtrl"></mtrlSelDialog>

    <submitProcess ref="submitProcess" :workFlow="workFlow" @resetList="resetList" @showView="showView"></submitProcess>

    <listDialogPurchaseInstock ref="listDialogPurchaseInstock" :selMode="false"></listDialogPurchaseInstock>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import {
  page,
  del,
  deleteByIds,
  submit,
  batchSubmitByIds,
  unAudit,
  batchUnAuditByIds,
  doAction,
  batchDoAction,
  purchaseItemExport,
} from "@/api/pur/purPurchaseOrder";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
} from "@/api/workflow/flowable";
import { list as listMtrl } from "@/api/basedata/material";
import { list as supplierList } from "@/api/basedata/supplier";
import { getAllUsers } from "@/api/system/user";
import { getDateStr } from "@/api/guid";

import submitProcess from "@/components/Flowable/submitProcess";
import mtrlSelDialog from "@/views/basedata/material/components/listDialog.vue";
import listDialogPurchaseInstock from "@/views/pur/purPurchaseInstock/listDialog.vue";

export default {
  name: "purPurchaseOrderList",
  props: {
    selMode: {
      type: Boolean,
      default: false,
    },
    selStatus: {
      type: String,
      default: "",
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
  },
  components: {
    submitProcess,
    mtrlSelDialog,
    listDialogPurchaseInstock,
  },
  data() {
    return {
      loading: false,
      openVal: false,
      sup_this: this,
      workFlow: null,
      billStatusOptions: [
        {
          label: "未提交",
          value: 0,
        },
        {
          label: "流转中",
          value: 1,
        },
        {
          label: "已完成",
          value: 2,
        },
        {
          label: "重新提交",
          value: 3,
        },
      ],
      billTypeOptions: [
        {
          label: "辅料",
          value: "辅料",
        },
        {
          label: "原材料",
          value: "原材料",
        },
      ],
      staffOptions: [],
      supplierOptions: [],
      purchaserArr: [],
      followerArr: [],
      billStatusArr: [],
      billTypeArr: [],
      itemSupplierArr: [],
      /** 时间控件配置参数 */
      pickerOptions: {
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit("pick", [start, end]);
            },
          },
        ],
      },
      value1: null,
      queryParams: {
        no: null,
        inbillStatus: null,
        billTypes: null,
        purchaserId: null,
        purchaserIds: null,
        followerId: null,
        followerIds: null,
        bizDateBegin: null,
        bizDateEnd: null,
        auditTimeBegin: null,
        auditTimeEnd: null,
        itemProductId: null,
        itemProductIds: null,
        itemSupplierId: null,
        itemSupplierIds: null,
        current: 1,
        size: 50,
      },
      mtrlVal: null,
      selMtrlMultiple: false,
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
    return {
      api: {
        doAction: doAction,
        batchDoAction: batchDoAction,
      },
    };
  },
  created() {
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

    this.supplierOptions = [];
    supplierList().then((res) => {
      res.data.map((r) => {
        this.supplierOptions.push(r);
      });
    });

    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    handleListInstock(row) {
      this.$refs.listDialogPurchaseInstock.srcId = row.id;
      this.$refs.listDialogPurchaseInstock.dialog = true;
    },
    handleAddInstock(row) {
      this.$router.push({
        path: "/pur/purPurchaseInstock/add",
        query: {
          dialogStatus: "add",
          srcId: row.id,
        },
      });
    },
    getDateStr,
    queryMtrl(queryString, cb) {
      this.queryParams.itemProductId = null;

      let inMaterialGroup = [1, 2];

      let params = {
        commFilter: queryString,
        inMaterialGroup: inMaterialGroup.join(","),
      };
      listMtrl(params)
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
          console.log("🚀 ~ file: index.vue:359 ~ queryMtrl ~ err:", err);
          cb([]);
        });
    },
    handleSelMtrl(item) {
      console.log("🚀 ~ handleSelMtrl ~ item:", item);
      this.queryParams.itemProductId = item.id;
      this.mtrlVal = item.number + "  " + item.name;
    },
    clearMtrl() {
      this.queryParams.itemProductId = null;
      this.mtrlVal = null;
    },
    chooseMtrl() {
      this.$refs.mtrlElac.activated = false;

      this.selMtrlMultiple = false;

      let inMaterialGroup = [1, 2];
      this.$refs.mtrlSelDialog.queryParams.inMaterialGroup =
        inMaterialGroup.join(",");

      this.$refs.mtrlSelDialog.dialog = true;
    },
    handleRetMtrl(data) {
      if (!!this.selMtrlMultiple) {
      } else {
        this.queryParams.itemProductId = data.id;
        this.mtrlVal = data.number + "  " + data.name;
      }

      this.$refs.mtrlSelDialog.dialog = false;
    },
    checkPermission,
    handleSearch(isReset = false) {
      getWorkFlowByTableId("71b19fe484b64bc1b2a5b34db30012ef", "外部表单").then(
        (res) => {
          this.workFlow = res.data;
        }
      );

      if (!!isReset) {
        this.tablePage.current = 1;
      }

      this.queryParams.purchaserIds = this.purchaserArr.join(",");
      this.queryParams.followerIds = this.followerArr.join(",");
      this.queryParams.inbillStatus = this.billStatusArr.join(",");
      this.queryParams.billTypes = this.billTypeArr.join(",");
      this.queryParams.itemSupplierIds = this.itemSupplierArr.join(",");

      this.queryParams.bizDateBegin = null;
      this.queryParams.bizDateEnd = null;
      if (!!this.value1) {
        if (!!this.value1[0]) {
          this.queryParams.bizDateBegin = this.value1[0];
        }
        if (!!this.value1[1]) {
          this.queryParams.bizDateEnd = this.value1[1];
        }
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = false;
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
    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.purchaserArr = [];
      this.followerArr = [];
      this.billStatusArr = [];
      this.billTypeArr = [];
      this.itemSupplierArr = [];
      this.value1 = null;
      this.queryParams = {
        no: null,
        inbillStatus: null,
        billTypes: null,
        purchaserId: null,
        purchaserIds: null,
        followerId: null,
        followerIds: null,
        bizDateBegin: null,
        bizDateEnd: null,
        auditTimeBegin: null,
        auditTimeEnd: null,
        itemProductId: null,
        itemProductIds: null,
        itemSupplierId: null,
        itemSupplierIds: null,
        current: 1,
        size: 50,
      };
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    handleCreateAux() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
          billType: "辅料",
        },
      });
    },
    handleCreateRaw() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
          billType: "原材料",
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
    handleBatchSubmit() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let ids = [];
        selRows.map((r) => {
          ids.push(r.id);
        });

        if (!this.workFlow) {
          this.loading = true;

          this.$confirm("是否确认提交", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              batchSubmitByIds(ids)
                .then((res) => {
                  this.loading = false;

                  this.selectionRows.map((r) => {
                    if (ids.indexOf(r.id) >= 0) {
                      r.billStatus = this.CONSTANTS.billStatus.C;
                    }
                  });

                  if (!!res) {
                    this.$notify({
                      title: res.data,
                      type: "success",
                      duration: 2500,
                    });
                  }
                })
                .catch((err) => {
                  this.loading = false;
                  // this.$message.warning("审核异常：" + err);
                })
                .finally(() => {
                  this.handleSearch();
                });
            })
            .catch(() => {
              this.loading = false;
            });
        } else {
          let verifyResult = this.verifyBillStatusBeforeUpdate(selRows);
          if (verifyResult !== "true") {
            this.$message.error(verifyResult);
          } else {
            this.$confirm("确认提交？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                let queryData = { workFlowId: this.workFlow.id };
                getCCNode(queryData).then((res) => {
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
                });
                this.$refs.submitProcess.isBatch = true;
                this.$refs.submitProcess.ids = ids;
                this.$refs.submitProcess.billStatus = 1;
                this.$refs.submitProcess.initiationProcessDialogVisible = true;
              })
              .catch(() => {});
          }
        }
      } else {
        this.loading = false;

        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    handleBatchUnAudit() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let ids = [];
        selRows.map((r) => {
          ids.push(r.id);
        });
        this.$confirm("是否确认反审核", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            batchUnAuditByIds(ids)
              .then((res) => {
                this.loading = false;

                this.selectionRows.map((r) => {
                  if (ids.indexOf(r.id) >= 0) {
                    r.billStatus = this.CONSTANTS.billStatus.D;
                  }
                });

                if (!!res) {
                  this.$notify({
                    title: res.data,
                    type: "success",
                    duration: 2500,
                  });
                }
              })
              .catch((err) => {
                this.loading = false;
                // this.$message.warning("反审核异常：" + err);
              })
              .finally(() => {
                this.handleSearch();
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
    handleExport() {
      purchaseItemExport(this.queryParams).then((res) => {
        const blob = new Blob([res.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }); // 处理文档流

        console.log("🚀 ~ purchaseItemExport ~ res.headers:", res.headers);
        const headInfo = res.headers["content-disposition"];
        const fileName = headInfo
          ? decodeURI(headInfo.substring(headInfo.lastIndexOf("=") + 1))
          : "采购订单详情导出.xlsx";
        const elink = document.createElement("a");
        elink.download = fileName;
        elink.style.display = "none";
        elink.href = URL.createObjectURL(blob);
        document.body.appendChild(elink);
        elink.click();
        URL.revokeObjectURL(elink.href); // 释放URL 对象
        document.body.removeChild(elink);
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
                // this.$message.warning("删除异常：" + err);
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
      if (!this.selMode) {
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
      }
    },
    unAuditData(row) {
      this.loading = true;
      unAudit(row.id)
        .then((res) => {
          this.loading = false;

          this.$notify({
            title: "提交成功",
            type: "success",
            duration: 2500,
          });
        })
        .catch((err) => {
          this.loading = false;
          // this.$message.warning("反审核异常：" + err);
          console.log("🚀 ~ file: list.vue:798 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.handleSearch();
        });
    },
    submitData(row) {
      if (!this.workFlow) {
        this.loading = true;
        submit(row.id)
          .then((res) => {
            this.loading = false;

            this.$store.dispatch("setApprovingCount", 0);

            this.$notify({
              title: "提交成功",
              type: "success",
              duration: 2500,
            });
          })
          .catch((err) => {
            this.loading = false;
            // this.$message.warning("提交异常：" + err);
            console.log("🚀 ~ file: list.vue:822 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.handleSearch();
          });
      } else {
        let form = { ...row };
        form.billStatus = 1;
        let queryData = { workFlowId: this.workFlow.id };
        getCCNode(queryData).then((res) => {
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
        });
        this.$refs.submitProcess.formData = form;
        this.$refs.submitProcess.isBatch = false;
        this.$refs.submitProcess.initiationProcessDialogVisible = true;
      }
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
    handleListCutting(row) {
      this.$refs.listDialogCutting.srcId = row.id;
      this.$refs.listDialogCutting.dialog = true;
    },
    handleAddCutting(row) {
      this.$router.push({
        path: "/prd/prdCutting/add",
        query: {
          dialogStatus: "add",
          srcId: row.id,
        },
      });
    },
    handleDel(row) {
      this.loading = true;

      this.$confirm("是否确认删除", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          del(row.id)
            .then((res) => {
              this.loading = false;

              this.selectionRows = this.selectionRows.filter((r) => {
                return r.id != row.id;
              });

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
            });
        })
        .catch(() => {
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
    resetList() {
      this.loading = false;

      this.handleSearch();

      this.$store.dispatch("setApprovingCount", 0);

      this.selectionRows.map((r) => {
        r.billStatus = this.CONSTANTS.billStatus.B;
      });
    },
    showView(val) {
      this.loading = false;

      this.handleSearch();

      this.$store.dispatch("setApprovingCount", 0);

      let currRow = this.$refs.xTable.getCurrentRecord();
      this.selectionRows.some((r) => {
        if (r.id == currRow.id) {
          r.billStatus = this.CONSTANTS.billStatus.B;

          return true;
        }
      });
    },
  },
};
</script>

<style scoped>
::v-deep .data-order {
  color: #5e67ff;
  font-size: 14px;
  margin-right: 10px;
}

::v-deep .data-num {
  color: #ff494e;
  font-size: 14px;
  margin-right: 10px;
}

.optionsCellClass {
  white-space: normal;
}
</style>
