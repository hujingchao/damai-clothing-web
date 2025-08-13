<template>
  <div class="app-container">
    <el-form ref="queryFormRef" :model="queryParams" inline>
      <el-row justify="space-between" type="flex">
        <el-col :span="20">
          <el-form-item label="单号" prop="no">
            <el-input v-model="queryParams.no" clearable size="mini" style="width: 190px;"></el-input>
          </el-form-item>

          <el-form-item label="大货款号" prop="productArr">
            <el-select v-model="queryParams.productArr" placeholder="搜索大货款号" multiple clearable remote
              :remote-method="productRemoteMethod" filterable size="mini" style="width: 200px;">
              <el-option v-for="item in productOptions" :key="item.id" :label="`(${item.number}) ${item.name}`"
                :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="床号" prop="equipmentArr">
            <el-select v-model="queryParams.equipmentArr" placeholder="搜索床号" multiple clearable filterable size="mini"
              style="width: 200px;">
              <el-option v-for="item in cutMachineOptions" :key="item.id" :label="`${item.number} ${item.name}`"
                :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="裁床日期" prop="cuttingDateArr">
            <el-date-picker v-model="cuttingDateArr" type="daterange" align="right" unlink-panels
              value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期"
              :picker-options="pickerOptions" size="mini" style="width: 220px;">
            </el-date-picker>
          </el-form-item>

          <el-form-item label="交货日期" prop="deliveryDateArr">
            <el-date-picker v-model="deliveryDateArr" type="daterange" align="right" unlink-panels
              value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期"
              :picker-options="pickerOptions" size="mini" style="width: 220px;">
            </el-date-picker>
          </el-form-item>

          <el-form-item v-if="showAllQueryParams" label="备注" prop="remark">
            <el-input v-model="queryParams.remark" clearable size="mini" style="width: 190px;"></el-input>
          </el-form-item>

          <el-form-item v-if="showAllQueryParams"
                        label="工票号"
                        prop="ticketNo">
            <el-input v-model="queryParams.ticketNo"
                      clearable
                      size="mini"
                      style="width: 190px;"></el-input>
          </el-form-item>

          <el-form-item v-if="showAllQueryParams" label="完工状态" prop="reportedStatus">
            <el-select v-model="queryParams.reportedStatus" clearable filterable size="mini"
              style="width: 200px;">
              <el-option v-for="item in reportedStatusOptions" :key="item.value" :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" plain @click="showAllQueryParams = !showAllQueryParams" size="mini"
            :loading="loading" style="margin-left: 10px;">{{ showAllQueryParams ? '收起' : '展开' }}</el-button>
          <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading"
            style="margin-left: 10px;">查询</el-button>
          <el-button @click="resetEvent" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
        </el-col>
      </el-row>
    </el-form>

    <vxe-toolbar ref="xToolbar" v-if="!isDialog">
      <template #buttons>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSearch">刷新</el-button>
        <!-- <el-button size="mini" type="primary" :loading="loading" @click="handleAdd">新增</el-button> -->
        <!-- <el-button size="mini"
                   type="warning"
                   :loading="loading"
                   @click="handleBatchSubmit">提交</el-button>
        <el-button size="mini"
                   type="warning"
                   plain
                   :loading="loading"
                   @click="handleBatchUnAudit"
                   v-if="!selMode">反审核</el-button> -->
        <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px"
          v-if="!selMode">删除</el-button>
        <!-- <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button> -->
      </template>
    </vxe-toolbar>

    <el-row type="flex" justify="space-between">
      <div style="height:40px;line-height:40px;margin-right: 40px;">
        <span class="data-order">完成件数：{{ finishedQty }}</span>
        <span class="data-order">生产件数：{{ productQty }}</span>
      </div>
      <div>
        <span>
          日期排序：
          <el-select v-model="queryParams.dateSort" placeholder="请选择排序" size="mini" style="width: 200px;"
            @change="handleSearch(true)">
            <el-option label="裁床日期正序" :value="1" />
            <el-option label="裁床日期倒序" :value="2" />
            <el-option label="交货日期正序" :value="3" />
            <el-option label="交货日期倒序" :value="4" />
          </el-select>
        </span>
      </div>
    </el-row>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber"
      show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id"
      :row-config="{ height: 100 }" :checkbox-config="{ range: true, trigger: 'row' }">
      <vxe-table-column type="checkbox" align="center" width="55" />
      <vxe-table-column type="seq" title="序号" align="center" width="55" />
      <vxe-table-column field="productName" title="大货款号" align="center" width="160" />
      <vxe-table-column field="mainPic" title="图片" align="center" width="110">
        <template #default="{ row }">
          <el-image v-if="row.mainPics && row.mainPics.length > 0" style="width: 100px; height: 100px"
            :src="row.mainPics[0]" fit="cover" :preview-src-list="row.mainPics"></el-image>
        </template>
      </vxe-table-column>
      <vxe-table-column field="no" title="单号" align="center" width="140">
        <template #default="{ row }">
          <div style="display: flex; flex-direction: column;">
            <span @click="toListEvent(row)" style="color: #1890ff; cursor: pointer;">{{ row.no }}</span>

            <!-- <span style="color: #F56C6C;"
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
                  v-if="row.top == 0">置顶</span> -->
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="cuttingDate" title="裁床日期" align="center" width="90">
        <template #default="{ row }">
          <span>{{ row.cuttingDate | dateFilter }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="deliveryDate" title="交货日期" align="center" width="90">
        <template #default="{ row }">
          <span>{{ row.deliveryDate | dateFilter }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="productQty" title="生产数量" align="center" width="70" />
      <vxe-table-column field="finishQty" title="收货件数" align="center" width="70" />
      <vxe-table-column field="progress" title="上数进度" align="center" width="240">
        <template #default="{ row }">
          <div>
            <div style="display: flex;justify-content: space-between;">
              <span>{{ "工序数/已完成数：" + row.progressCount + "/" + row.finishProgressCount }}</span>
              <span>{{ row.progress | unifyNumber }}</span>
            </div>
            <el-progress :percentage="(row.progress * 100) > 100 ? 100 : (row.progress * 100)"
              :show-text="false"></el-progress>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column title="成品率" align="center" width="240">
        <template #default="{ row }">
          <div>
            <div style="display: flex;justify-content: space-between;">
              <span>{{ "工序数/已完成数：" + row.productQty + "/" + row.reportedQty }}</span>
              <span>{{ (row.reportedQty / row.productQty) | unifyNumber }}</span>
            </div>
            <el-progress
              :percentage="(row.reportedQty / row.productQty * 100) > 100 ? 100 : (row.reportedQty / row.productQty * 100)"
              :show-text="false"></el-progress>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="remark" title="备注" min-width="80" align="center" />

      <vxe-table-column field="options" title="操作" fixed="right" align="center" width="300">
        <template #default="{ row }">
          <div class="optionsCellClass">
            <el-button @click.stop="viewReportEvent(row)" :disabled="loading" type="text">查看上数</el-button>
            <el-button @click.stop="toListEvent(row)" :disabled="loading" type="text">查看裁床单</el-button>
            <el-button v-if="checkPermission(['1'])" @click.stop="updateTicketItemQty(row)" :disabled="loading"
              type="text">改菲</el-button>
            <el-button @click.stop="toEditEvent(row)" :disabled="loading" type="text">修改</el-button>
            <!-- <el-button type="text"
                       size="mini"
                       v-if="row.billStatus != 1 && row.billStatus != 2"
                       @click="submitData(row)">提交</el-button>
            <el-button type="text"
                       size="mini"
                       v-if="row.billStatus == 2"
                       @click="unAuditData(row)">反审核</el-button> -->
            <el-button v-if="row.billStatus == 2" @click="printTicketNoEvent(row)" :disabled="loading"
              type="text">打印票菲</el-button>
            <!-- <el-button :disabled="loading"
                       type="text">打印裁床单</el-button> -->

            <el-button @click.stop="handleDel(row)" :disabled="loading" type="text"
              v-if="row.billStatus != 1 && row.billStatus != 2">删除</el-button>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size"
      :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
      @page-change="handlePageChange"></vxe-pager>

    <submitProcess ref="submitProcess" :workFlow="workFlow" @resetList="resetList" @showView="showView"></submitProcess>

    <mainDialog ref="mainDialog"></mainDialog>

    <printTicketNo ref="printTicketNoRef" :tickets="tickets" />

    <updateTicketItemQty ref="updateTicketItemQtyRef" :tickets="tickets" />
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import {
  page,
  listSum,
  removeById,
  removeByIds,
  submit,
  batchSubmitByIds,
  unAudit,
  batchUnAuditByIds,
  doAction,
  batchDoAction,
  listTicketItemDetailByCuttingId,
  exportPrdCutting
} from "@/api/prd/prdCutting";
import { list as listEquipments } from "@/api/basedata/equipment";
import { list as listProducts } from "@/api/basedata/material";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
} from "@/api/workflow/flowable";

import submitProcess from "@/components/Flowable/submitProcess";
import mainDialog from "./mainDialog.vue";
import printTicketNo from '@/views/prd/prdCutting/components/printTicketNo'
import updateTicketItemQty from '@/views/prd/prdCutting/components/updateTicketItemQty'

export default {
  name: "prdCuttingList",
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
    srcId: {
      type: String,
      default: "",
    },
    isDialog: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    submitProcess,
    mainDialog,
    printTicketNo,
    updateTicketItemQty
  },
  data() {
    return {
      sup_this: this,
      /** 加载中 */
      loading: false,
      /** 审批流信息 */
      workFlow: null,
      /** 大货款号options */
      productOptions: [],
      /** 床号options */
      cutMachineOptions: [],
      /** 分页参数 */
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      showAllQueryParams: false,
      /** 过滤条件 */
      queryParams: {
        no: null,
        cuttingStartDate: null,
        cuttingEndDate: null,
        deliveryStartDate: null,
        deliveryEndDate: null,
        /** 过滤的大货款号数组 */
        productArr: [],
        /** 过滤的床号数组 */
        equipmentArr: [],
        srcId: null,
        dateSort:Number(localStorage.getItem("cuttingFilterDateSort")) || 1,
        reportedStatus: null
      },
      /** 过滤的裁床日期范围 */
      cuttingDateArr: [],
      /** 过滤的发货日期范围 */
      deliveryDateArr: [],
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
      /** 完成件数 */
      finishedQty: 0,
      /** 生产件数 */
      productQty: 0,
      /** 汇报数量*/
      reportedQty: 0,
      /** 列表数据 */
      tableData: [],
      /** 列表高度 */
      heightNumber: 550,
      /** 需要打印的条码 */
      tickets: [],
      /** 完工状态候选项 */
      reportedStatusOptions: [
        {value: 0, label: '未完工'},
        {value: 1, label: '已完工'}
      ]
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
    this.handleSearch(true);
    this.listCutMachines();
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    checkPermission,
    /** 大货款号查询 */
    productRemoteMethod(query) {
      if (query !== '') {
        this.loading = true;
        listProducts({ commFilter: query, materialGroup: 0 }).then((res) => {
          this.productOptions = res.data
        }).finally(() => {
          this.loading = false;
        });
      } else {
        this.productOptions = [];
      }
    },
    /** 查询设备 */
    listCutMachines() {
      listEquipments().then((res) => {
        this.cutMachineOptions = res.data;
      });
    },
    /** 翻页 */
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    /** 查询 */
    handleSearch(isReset = false) {
      localStorage.setItem("cuttingFilterDateSort", this.queryParams.dateSort);
      getWorkFlowByTableId("8730c605cba8483388ecea960353c5d2", "外部表单").then(
        (res) => {
          this.workFlow = res.data;
        }
      );

      if (isReset) {
        this.tablePage.current = 1;
      }
      if (this.cuttingDateArr.length > 1) {
        this.queryParams.cuttingStartDate = this.cuttingDateArr[0];
        this.queryParams.cuttingEndDate = this.cuttingDateArr[1];
      } else {
        this.queryParams.cuttingStartDate = undefined;
        this.queryParams.cuttingEndDate = undefined;
      }
      if (this.deliveryDateArr.length > 1) {
        this.queryParams.deliveryStartDate = this.deliveryDateArr[0];
        this.queryParams.deliveryEndDate = this.deliveryDateArr[1];
      } else {
        this.queryParams.deliveryStartDate = undefined;
        this.queryParams.deliveryEndDate = undefined;
      }
      if (!!this.isDialog) {
        this.queryParams.srcId = this.srcId;
      }

      this.loading = true;
      page(this.tablePage, this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          this.loading = false;

          if (isReset) {
            if (this.$refs.xTable) {
              this.$refs.xTable.clearCheckboxReserve();
            }
            this.selectionRows = [];
          }
        })
        .catch((err) => {
          console.log(err);
          this.loading = false;
        });
        listSum(this.queryParams).then((res) => {
           this.productQty = res.data.productQty;
           this.finishedQty = res.data.finishedQty;
           this.reportedQty = res.data.reportedQty;
        })
    },
    /** 重置 */
    resetEvent() {
      this.$refs.queryFormRef.resetFields();
      this.cuttingDateArr = []
      this.deliveryDateArr = []
      this.handleSearch(true);
    },
    /** 新增 */
    handleAdd() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
          srcId: "1",
        },
      });
    },
    /** 提交 */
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
                    if (ids.indexOf(r.id)) {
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
    /** 批量反审核 */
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
    /** 导出 */
    
    handleExport() {
      this.loading = true;
      exportPrdCutting(this.queryParams)
        .then((res) => {
          console.log("🚀 ~ .then ~ res:", res)
          this.loading = false;
          if (res) {
            const blob = new Blob([res.data], {
              type: "application/vnd.ms-excel",
            }); // 处理文档流
            const fileName = "裁床单.xlsx";
            const elink = document.createElement("a");
            elink.download = fileName;
            elink.style.display = "none";
            elink.href = URL.createObjectURL(blob);
            document.body.appendChild(elink);
            elink.click();
            URL.revokeObjectURL(elink.href); // 释放URL 对象
            document.body.removeChild(elink);
            this.$message.success("操作成功");
          } else {
            this.$message.success("操作失败");
          }
        })
        .catch((err) => {
          this.$message.error("导出失败！");
          this.loading = false;
        });
    },
    /** 批量删除 */
    handleBatchDel() {
      let checkedRow = this.$refs.xTable.getCheckboxRecords(true);
      if (!checkedRow || checkedRow.length == 0) {
        this.$notify.warning("请选择需要删除的行");
        return;
      }
      this.loading = true;
      removeByIds({ ids: checkedRow.map((t) => t.id) })
        .then((res) => {
          this.$notify.success("删除成功！");
          this.handleSearch(true);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 删除 */
    handleDel(row) {
      this.loading = true;
      removeById(row.id)
        .then((res) => {
          this.$notify.success("删除成功！");
          this.handleSearch(true);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 单元格双击事件 */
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
    /** 更多按钮点击事件 */
    handleMore(command, row) {
      if (command == "delete") {
        this.handleDel(row);
      }
    },
    /** 跳转查看界面 */
    toListEvent(row) {
      console.log("🚀 ~ toListEvent ~ row:", row, this.isDialog)
      if (!!this.isDialog) {
        this.$refs.mainDialog.dialogStatus = "view";
        this.$refs.mainDialog.isDialog = true;
        this.$refs.mainDialog.id = row.id;
        this.$refs.mainDialog.initForm();

        this.$refs.mainDialog.dialogVisible = true;
      } else {
        this.toViewByPath(this.$route, "detail", { dialogStatus: "view", id: row.id }, false)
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
    /** 跳转修改界面 */
    toEditEvent(row) {
      this.toViewByPath(this.$route, "edit", { dialogStatus: "edit", id: row.id }, false)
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
    /** 打印票菲事件 */
    printTicketNoEvent(row) {
      this.loading = true
      listTicketItemDetailByCuttingId(row.id).then((res) => {
        this.tickets.splice(0)
        this.tickets.push(...res.data)
        this.$refs.printTicketNoRef.visible = true
      }).finally((err) => {
        this.loading = false
      });
    },
    /** 查看上数 */
    viewReportEvent(row) {
      // this.toViewByPath(this.$route, "reportList", { cuttingId: row.id }, false)
      this.$router.push({
        name: 'productionSchedule',
        params: {
          no: row.no
        }
      });
    },
    /** 改菲事件 */
    updateTicketItemQty(row) {
      this.loading = true
      listTicketItemDetailByCuttingId(row.id).then((res) => {
        this.tickets.splice(0)
        this.tickets.push(...res.data)
        this.$refs.updateTicketItemQtyRef.visible = true
      }).finally((err) => {
        this.loading = false
      });
    }
  },
};
</script>

<style scoped>
::v-deep .el-form-item {
  margin-bottom: 0;
}

.optionsCellClass {
  white-space: normal;
}

.el-dropdown-link {
  cursor: pointer;
  color: #409eff;
  margin-left: 10px;
}

.el-icon-arrow-down {
  font-size: 12px;
}
</style>