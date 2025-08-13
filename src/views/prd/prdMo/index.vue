<template>
  <div class="app-container">
    <vxe-toolbar>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">单号：</span>
              <el-input v-model="queryParams.no"
                        placeholder="搜索单号"
                        clearable
                        size="mini"
                        style="width: 190px;"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">大货款号：</span>
              <el-autocomplete ref="finMtrlElac"
                               size="mini"
                               class="inline-input"
                               popper-class="el-autocomplete-suggestion"
                               v-model="finMtrlVal"
                               :fetch-suggestions="queryFinMtrl"
                               @select="handleSelFinMtrl"
                               style="width: 260px;">
                <i slot="suffix"
                   v-if="!!finMtrlVal"
                   class="el-icon-circle-close el-input__icon"
                   @click="clearFinMtrl" />
                <i slot="suffix"
                   class="el-icon-search el-input__icon"
                   @click="chooseFinMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">生产状态：</span>
              <el-select v-model="productionStatusArr"
                         placeholder="搜索生产状态"
                         multiple
                         clearable
                         filterable
                         size="mini"
                         style="width: 190px;">
                <el-option v-for="item in productionStatusOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">单据类型：</span>
              <el-select v-model="billTypeArr"
                         placeholder="搜索单据类型"
                         multiple
                         clearable
                         filterable
                         size="mini"
                         style="width: 190px;">
                <el-option v-for="item in billTypeOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">交货日期：</span>
              <el-date-picker v-model="value1"
                              type="daterange"
                              align="right"
                              unlink-panels
                              value-format="yyyy-MM-dd"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="pickerOptions"
                              size="mini"
                              style="width: 220px;">
              </el-date-picker>

              <el-button type="primary"
                         plain
                         :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'"
                         @click="openVal = !openVal"
                         size="mini"
                         :loading="loading"
                         style="margin-left: 10px;">{{ !!openVal ?
                '收起'
                :
                '展开' }}</el-button>
              <el-button type="primary"
                         @click="handleSearch(true)"
                         size="mini"
                         :loading="loading"
                         style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel"
                         type="primary"
                         size="mini"
                         style="margin-left: 10px;">重置</el-button>
            </el-row>

            <el-row style="margin-top: 10px;"
                    v-if="!!openVal">
              <span style="font-weight: 600; margin-left: 10px;">预开工日：</span>
              <el-date-picker v-model="value2"
                              type="daterange"
                              align="right"
                              unlink-panels
                              value-format="yyyy-MM-dd"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="pickerOptions"
                              size="mini"
                              style="width: 220px;">
              </el-date-picker>

              <span style="font-weight: 600; margin-left: 10px;">预完工日：</span>
              <el-date-picker v-model="value3"
                              type="daterange"
                              align="right"
                              value-format="yyyy-MM-dd"
                              unlink-panels
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="pickerOptions"
                              size="mini"
                              style="width: 220px;">
              </el-date-picker>

              <span style="font-weight: 600; margin-left: 10px;"
                    v-if="!selMode">发布日期：</span>
              <el-date-picker v-model="value4"
                              type="daterange"
                              align="right"
                              value-format="yyyy-MM-dd"
                              unlink-panels
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="pickerOptions"
                              size="mini"
                              style="width: 220px;">
              </el-date-picker>

              <span style="font-weight: 600; margin-left: 10px;">跟单员：</span>
              <el-select v-model="followerArr"
                         placeholder="搜索跟单员"
                         multiple
                         clearable
                         collapse-tags
                         filterable
                         size="mini"
                         style="width: 220px;">
                <el-option v-for="item in staffOptions"
                           :key="item.id"
                           :label="item.label"
                           :value="item.id">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">是否关闭：</span>
              <el-select v-model="queryParams.closeStatus"
                         clearable
                         size="mini"
                         style="width: 80px;">
                <el-option v-for="item in closeStatusOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>

            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button size="mini"
                   type="primary"
                   :loading="loading"
                   @click="handleSearch">刷新</el-button>
        <el-button size="mini"
                   type="danger"
                   :loading="loading"
                   @click="handleCreateMo">生产新增</el-button>
        <el-button size="mini"
                   type="success"
                   :loading="loading"
                   @click="handleCreatePlan">计划新增</el-button>
        <el-button size="mini"
                   type="success"
                   plain
                   :loading="loading"
                   @click="handleCopy">复制</el-button>
        <el-button size="mini"
                   type="warning"
                   :loading="loading"
                   @click="handleBatchSubmit">提交</el-button>
        <el-button size="mini"
                   type="warning"
                   plain
                   :loading="loading"
                   @click="handleBatchUnAudit"
                   v-if="!selMode">反审核</el-button>
        <!-- <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button> -->
        <el-button size="mini"
                   type="danger"
                   :loading="loading"
                   @click="handleBatchDel"
                   style="margin-left: 10px"
                   v-if="!selMode">删除</el-button>
      </template>
    </vxe-toolbar>

    <span style="height:40px;line-height:40px;margin-right: 40px;">
      <span class="data-order">生产订单：{{ summaryData.moCount }}</span>
      <span class="data-order">计划单：{{ summaryData.planCount }}</span>
      <span class="data-order">生产中：{{ summaryData.allIngQty }}<span style="margin-right: 3px">，￥{{ summaryData.allIngProcessAmt }}（工序成本）</span></span>
      <span class="data-order">已完成：{{ summaryData.allInstockQty }}<span style="margin-right: 3px">，￥{{ summaryData.allInstockProcessAmt }}（工序成本）</span></span>
      <!-- <span class="data-order">面料到厂：2</span> -->
    </span>
    <span style="height:40px;line-height:40px;">
      <span class="data-num">款数：{{ summaryData.finMtrlCount }}</span>
      <span class="data-num">单数：{{ summaryData.count }}</span>
      <span class="data-num">件数：{{ summaryData.allQty }}</span>
      <span class="data-num">裁床数：{{ summaryData.allCuttingQty }}</span>
      <!-- <span class="data-num">出货数：888888</span> -->
    </span>
    <vxe-table v-loading="loading"
               :data="tableData"
               border
               size="mini"
               resizable
               :max-height="heightNumber"
               show-overflow
               ref="xTable"
               highlight-hover-row
               highlight-current-row
               @cell-dblclick="dbClick"
               row-id="id"
               :row-config="{ height: 80 }"
               :row-style="handleRowStyle"
               :cell-style="handleCellStyle"
               :checkbox-config="{ range: true, trigger: 'row', reserve: true }"
               @checkbox-change="checkboxChange"
               @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox"
                        align="center"
                        width="55" />
      <vxe-table-column type="seq"
                        title="序号"
                        align="center"
                        width="55" />
      <vxe-table-column field="billType"
                        title="单据类型"
                        align="center" />
      <vxe-table-column field="cuttingCount"
                        title="裁床数"
                        align="center"
                        width="180">
        <template #default="{ row }">
          <div>
            <div style="display: flex;justify-content: space-between;">
              <span>{{ "裁床数：" + row.cuttingQty }}</span>
              <span>{{ (row.cuttingQty / row.sumQty) | unifyNumber }}</span>
            </div>
            <el-progress :percentage="(row.cuttingQty / row.sumQty * 100)>100?100:(row.cuttingQty / row.sumQty * 100)" :show-text="false"></el-progress>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="mainPic"
                        title="图片"
                        align="center"
                        width="70">
        <template slot-scope="scope">
          <el-image style="width: 60px; height: 60px"
                    :src="scope.row.mainPic.url"
                    fit="cover"
                    v-if="!!scope.row.mainPic"
                    :preview-src-list="scope.row.attachImgUrls"></el-image>
          <span v-else></span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="no"
                        title="单号"
                        align="center"
                        width="140">
        <template #default="{ row }">
          <div style="display: flex; flex-direction: column;">
            <span @click="toDetail(row)"
                  style="color: #1890ff; cursor: pointer;">{{ row.no }}</span>

            <span style="color: #F56C6C;"
                  v-if="row.billStatus === 0">未提交</span>
            <span style="color: #E6A23C;"
                  v-else-if="row.billStatus === 1">流转中</span>
            <span style="color: #67C23A;"
                  v-else-if="row.billStatus === 2">已完成</span>
            <span style="color: #F56C6C;"
                  v-else-if="row.billStatus === 3">重新审核</span>
            <span style="color: #909399;"
                  v-else>暂存</span>

            <span style="color: #F56C6C;"
                  v-if="row.top == 0">置顶</span>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="productName"
                        title="大货款号"
                        align="center"
                        width="140" />

      <vxe-table-column field="procedureCount"
                        title="工序（道）"
                        width="80"
                        align="center" />
      <vxe-table-column field="price"
                        title="单价"
                        align="center"
                        width="80" />
      <!-- <vxe-table-column field="customerName" title="客户" align="center" /> -->
      <vxe-table-column field="tags"
                        title="标签"
                        align="center"
                        width="80">
        <template #default="{ row }">
          <div style="display: flex; flex-direction: column;">
            <el-tag size="mini"
                    effect="dark"
                    v-for="(tag, index) in row.tagList"
                    :key="index"
                    style="margin-bottom: 4px;">{{ tag }}</el-tag>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="deliveryDate"
                        title="交货日期"
                        align="center">
        <template #default="{ row }">
          <span>{{ getDateStr(row.deliveryDate) }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="auditTime"
                        title="发布日期"
                        align="center">
        <template #default="{ row }">
          <span>{{ getDateStr(row.auditTime) }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="sumQty"
                        title="数量"
                        align="center" />
      <vxe-table-column field="procedureSumAmount"
                        title="工序总价(元)"
                        align="center"
                        width="90" />
      <vxe-table-column field="inStockQty"
                        title="收货数"
                        align="center" />
      <!-- <vxe-table-column field="productionStatus" title="状态" align="center">
        <template slot-scope="scope">
          <el-tag size="mini" type="success" effect="dark" v-if="scope.row.productionStatus == 2">已生产</el-tag>
          <el-tag size="mini" type="warning" effect="dark" v-else-if="scope.row.productionStatus == 1">生产中</el-tag>
          <el-tag size="mini" type="info" effect="dark" v-else>待生产</el-tag>
        </template>
      </vxe-table-column> -->
      <vxe-table-column field="options"
                        title="操作"
                        align="center"
                        width="200"
                        v-if="!selMode">
        <template slot-scope="scope">
          <div class="optionsCellClass">
            <el-button v-if="scope.row.billStatus != 1 && scope.row.billStatus != 2"
                       type="text"
                       size="mini"
                       @click="handleEdit(scope.row)">修改生产</el-button>
            <el-button type="text"
                       size="mini"
                       v-if="scope.row.billStatus != 1 && scope.row.billStatus != 2"
                       @click="submitData(scope.row)">提交</el-button>
            <el-button type="text"
                       size="mini"
                       v-if="scope.row.billStatus == 2"
                       @click="unAuditData(scope.row)">反审核</el-button>
            <el-button v-if="scope.row.billStatus == 2"
                       type="text"
                       size="mini"
                       @click="handleListCutting(scope.row)">查看裁床</el-button>
            <el-button v-if="scope.row.billStatus == 2 && scope.row.cuttingQty < scope.row.sumQty"
                       type="text"
                       size="mini"
                       @click="handleAddCutting(scope.row)">裁床编菲</el-button>
            <el-button v-if="scope.row.billStatus != 1 && scope.row.billStatus != 2"
                       type="text"
                       size="mini"
                       @click="handleDel(scope.row)">删除生产</el-button>

            <el-button type="text"
                       size="mini"
                       @click="handleUnTop(scope.row)"
                       v-if="scope.row.top == 0">取消置顶</el-button>
            <el-button type="text"
                       size="mini"
                       @click="handleTop(scope.row)"
                       v-else>置顶</el-button>
            <el-button v-if="!scope.row.closeStatus"
                       type="text"
                       size="mini"
                       @click="handleClose(scope.row)">关闭</el-button>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading"
               align="left"
               :current-page="tablePage.current"
               :page-size="tablePage.size"
               :total="tablePage.total"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
               @page-change="handlePageChange"></vxe-pager>

    <finMtrlSelDialog ref="finMtrlSelDialog"
                      :selMode="true"
                      :selStatus="'2'"
                      :selMultiple="selFinMtrlMultiple"
                      @chooseData="handleRetFinMtrl"></finMtrlSelDialog>

    <submitProcess ref="submitProcess"
                   :workFlow="workFlow"
                   @resetList="resetList"
                   @showView="showView"></submitProcess>

    <listDialogCutting ref="listDialogCutting"
                       :selMode="false"></listDialogCutting>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import {
  page,
  getPageSummaryData,
  del,
  deleteByIds,
  submit,
  batchSubmitByIds,
  unAudit,
  batchUnAuditByIds,
  doAction,
  batchDoAction,
  top,
  unTop,
  closeOrder
} from "@/api/prd/prdMo";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
} from "@/api/workflow/flowable";
import { list as listMtrl } from "@/api/basedata/material";
import { getAllUsers } from "@/api/system/user";
import { getDateStr } from "@/api/guid";

import submitProcess from "@/components/Flowable/submitProcess";
import finMtrlSelDialog from "@/views/basedata/material/finMaterial/listDialog.vue";
import listDialogCutting from "@/views/prd/prdCutting/listDialog.vue";

export default {
  name: "prdMoList",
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
    finMtrlSelDialog,
    listDialogCutting,
  },
  data() {
    return {
      loading: false,
      openVal: false,
      sup_this: this,
      workFlow: null,
      productionStatusOptions: [
        {
          label: "待生产",
          value: 0,
        },
        {
          label: "生产中",
          value: 1,
        },
        {
          label: "已生产",
          value: 2,
        },
      ],
      billTypeOptions: [
        {
          label: "生产订单",
          value: "生产订单",
        },
        {
          label: "计划单",
          value: "计划单",
        },
      ],
      staffOptions: [],
      followerArr: [],
      productionStatusArr: [],
      billTypeArr: [],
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
      value2: null,
      value3: null,
      value4: null,
      queryParams: {
        no: null,
        productId: null,
        productIds: null,
        followerId: null,
        followerIds: null,
        inProductionStatus: null,
        billTypes: null,
        deliveryDateBegin: null,
        deliveryDateEnd: null,
        preBeginDateBegin: null,
        preBeginDateEnd: null,
        preEndDateBegin: null,
        preEndDateEnd: null,
        auditTimeBegin: null,
        auditTimeEnd: null,
        current: 1,
        size: 50,
        closeStatus: 0,
      },
      finMtrlVal: null,
      selFinMtrlMultiple: false,
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
      closeStatusOptions: [
        { label: '是', value: 1 },
        { label: '否', value: 0 }
      ],
      summaryData:{
        moCount: 0,
        planCount: 0,
        finMtrlCount: 0,
        count: 0,
        allQty: 0,
        allCuttingQty: 0,
        allInstockQty: 0,
        allInstockProcessAmt: 0,
        allIngQty: 0,
        allIngProcessAmt: 0,
      }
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

    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    getDateStr,
    handleTop(row) {
      top(row.id)
        .then((res) => {
          if (!!res && !!res.data) {
            this.$message.success("置顶成功");
          }
        })
        .finally(() => {
          this.handleSearch(false);
        });
    },
    handleUnTop(row) {
      unTop(row.id)
        .then((res) => {
          if (!!res && !!res.data) {
            this.$message.success("置顶成功");
          }
        })
        .finally(() => {
          this.handleSearch(false);
        });
    },
    queryFinMtrl(queryString, cb) {
      this.queryParams.productId = null;
      let params = {
        commFilter: queryString,
        materialGroup: 0,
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
          cb([]);
        });
    },
    handleSelFinMtrl(item) {
      this.queryParams.productId = item.id;
      this.finMtrlVal = item.number + "  " + item.name;
    },
    clearFinMtrl() {
      this.queryParams.productId = null;
      this.finMtrlVal = null;
    },
    chooseFinMtrl() {
      this.$refs.finMtrlElac.activated = false;

      this.selFinMtrlMultiple = false;
      this.$refs.finMtrlSelDialog.dialog = true;
    },
    handleRetFinMtrl(data) {
      if (!!this.selFinMtrlMultiple) {
      } else {
        this.queryParams.productId = data.id;
        this.finMtrlVal = data.number + "  " + data.name;
      }

      this.$refs.finMtrlSelDialog.dialog = false;
    },
    handleCellStyle({ row, column, rowIndex }) {
      // 为每个单元格设置顶部边框，你可以调整边框的样式，例如颜色和宽度
      return {
        "border-top": "1px solid #c3c3c3",
      };
    },
    handleRowStyle({ row, rowIndex }) {
      if (!!row.billType && row.billType == "生产订单") {
        return {
          background: "#fff4f4",
        };
      } else if (!!row.billType && row.billType == "计划单") {
        return {
          background: "#f3ffec",
        };
      }

      return null;
    },
    checkPermission,
    handleSearch(isReset = false) {
      getWorkFlowByTableId("460f9c649cda4e8198a4cdf1d83d672e", "外部表单").then(
        (res) => {
          this.workFlow = res.data;
        }
      );

      if (!!isReset) {
        this.tablePage.current = 1;
      }

      this.queryParams.followerIds = this.followerArr.join(",");
      this.queryParams.inProductionStatus = this.productionStatusArr.join(",");
      this.queryParams.billTypes = this.billTypeArr.join(",");

      this.queryParams.deliveryDateBegin = null;
      this.queryParams.deliveryDateEnd = null;
      if (!!this.value1) {
        if (!!this.value1[0]) {
          this.queryParams.deliveryDateBegin = this.value1[0];
        }
        if (!!this.value1[1]) {
          this.queryParams.deliveryDateEnd = this.value1[1];
        }
      }

      this.queryParams.preBeginDateBegin = null;
      this.queryParams.preBeginDateEnd = null;
      if (!!this.value2) {
        if (!!this.value2[0]) {
          this.queryParams.preBeginDateBegin = this.value2[0];
        }
        if (!!this.value2[1]) {
          this.queryParams.preBeginDateEnd = this.value2[1];
        }
      }

      this.queryParams.preEndDateBegin = null;
      this.queryParams.preEndDateEnd = null;
      if (!!this.value3) {
        if (!!this.value3[0]) {
          this.queryParams.preEndDateBegin = this.value3[0];
        }
        if (!!this.value3[1]) {
          this.queryParams.preEndDateEnd = this.value3[1];
        }
      }

      this.queryParams.auditTimeBegin = null;
      this.queryParams.auditTimeEnd = null;
      if (!!this.value4) {
        if (!!this.value4[0]) {
          this.queryParams.auditTimeBegin = this.value4[0];
        }
        if (!!this.value4[1]) {
          this.queryParams.auditTimeEnd = this.value4[1];
        }
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;
      const promise1 = page(this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          if (!!isReset) {
            if (!!this.$refs.xTable) {
              this.$refs.xTable.clearCheckboxReserve();
            }
            this.selectionRows = [];
          }
        })
      const promise2 = getPageSummaryData(this.queryParams).then((res) => {
        this.summaryData = res.data
      })

      Promise.all([promise1, promise2]).then(res => {
        this.loading = false;
      })
    },
    cancel() {
      this.resetForm();
    },
    resetForm() {
      this.followerArr = [];
      this.productionStatusArr = [];
      this.billTypeArr = [];
      this.value1 = null;
      this.value2 = null;
      this.value3 = null;
      this.value4 = null;
      this.queryParams = {
        no: null,
        productId: null,
        productIds: null,
        followerId: null,
        followerIds: null,
        inProductionStatus: null,
        billTypes: null,
        deliveryDateBegin: null,
        deliveryDateEnd: null,
        preBeginDateBegin: null,
        preBeginDateEnd: null,
        preEndDateBegin: null,
        preEndDateEnd: null,
        auditTimeBegin: null,
        auditTimeEnd: null,
        current: 1,
        size: 50,
        closeStatus: 0
      };
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    handleCreateMo() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
          billType: "生产订单",
        },
      });
    },
    handleCreatePlan() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
          billType: "计划单",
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
              .catch(() => { });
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
    handleExport() { },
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
          tags: row.tags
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
    /** 关闭 */
    handleClose(row) {
      this.$confirm("是否确认关闭", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.loading = true;
        closeOrder(row.id).then((res) => {
          this.$notify({
            title: "关闭成功",
            type: "success",
            duration: 1000,
          });
          this.handleSearch();
        }).finally((err) => {
          this.loading = false;
        });
      })
    }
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
