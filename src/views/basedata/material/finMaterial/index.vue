<template>
  <div class="app-container">
    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button size="mini" type="primary" plain :loading="loading" @click="handleReturnData" v-if="selMode">返回数据</el-button>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSearch(true)">刷新</el-button>
        <el-button size="mini" type="success" :loading="loading" @click="handleCreate">新增</el-button>
        <el-button size="mini" type="success" plain :loading="loading" @click="handleCopy">复制</el-button>
        <el-button size="mini" type="warning" :loading="loading" @click="handleBatchSubmit" v-if="!selMode">提交</el-button>
        <el-button size="mini" type="warning" plain :loading="loading" @click="handleBatchUnAudit" v-if="checkPermission(['1']) && !selMode">反审核</el-button>
        <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px" v-if="!selMode">删除</el-button>
      </template>
    </vxe-toolbar>

    <vxe-toolbar :refresh="{ query: handleSearch }" custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">货品编码：</span>
              <el-select size="mini" v-model="queryParams.id" placeholder="请选择大货款号" clearable filterable style="width: 220px;">
                <el-option v-for="item in mtrlNumOptions" :key="item.id" :label="`${item.number}  ${item.name}`" :value="item.id">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">商家编码：</span>
              <el-input v-model="queryParams.sjNumber" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">名称：</span>
              <el-input v-model="queryParams.name" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.color" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specification" clearable size="mini" style="width:190px"></el-input>

              <el-button type="primary" plain :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'" @click="openVal = !openVal" size="mini" :loading="loading" style="margin-left: 10px;">{{ !!openVal ? '收起'
                  : '展开' }}</el-button>
              <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel" type="primary" size="mini" :loading="loading" style="margin-left: 10px;">重置</el-button>
            </el-row>

            <el-row style="margin-top: 10px;" v-if="!!openVal">
              <span style="font-weight: 600;">辅料：</span>
              <el-autocomplete ref="auxMtrlElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="auxMtrlVal" :fetch-suggestions="queryAuxMtrl" @select="handleSelAuxMtrl" style="width: 260px;">
                <i slot="suffix" v-if="!!auxMtrlVal" class="el-icon-circle-close el-input__icon" @click="clearAuxMtrl" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseAuxMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">原材料：</span>
              <el-autocomplete ref="rawMtrlElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="rawMtrlVal" :fetch-suggestions="queryRawMtrl" @select="handleSelRawMtrl" style="width: 260px;">
                <i slot="suffix" v-if="!!rawMtrlVal" class="el-icon-circle-close el-input__icon" @click="clearRawMtrl" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRawMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;" v-if="!selMode">数据状态：</span>
              <el-select v-model="statusArr" multiple clearable size="mini" style="width:180px" v-if="!selMode">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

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

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="mtrlDetailId" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox" align="center" width="55" v-if="!!selMultiple" />
      <vxe-table-column type="seq" align="center" width="55" title="序号" />
      <vxe-table-column field="status" title="数据状态" align="center">
        <template slot-scope="scope">
          <span style="color: #1890ff;" v-if="scope.row.status === 0">未提交</span>
          <span style="color: #E6A23C;" v-if="scope.row.status === 1">流转中</span>
          <span style="color: #67C23A;" v-if="scope.row.status === 2">已完成</span>
          <span style="color: #1890ff;" v-if="scope.row.status === 3">重新提交</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="mainPic" title="主图" align="center">
        <template slot-scope="scope">
          <el-image style="width: 60px; height: 60px" :src="scope.row.mainPic.url" fit="cover" v-if="!!scope.row.mainPic" :preview-src-list="scope.row.attachUrls"></el-image>
          <span v-else></span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="number" title="货品编码" align="center" />
      <vxe-table-column field="sjNumber" title="商家编码" align="center" type="expand">
        <template #default="{ row }">
          <span @click="toDetail(row)" style="color: #1890ff; cursor: pointer;">{{ row.sjNumber }}</span>
        </template>
        <template #content="{ row }">
          <div class="expand-wrapper">
            <el-form :model="row" :ref="'form' + row.index" size="mini" label-width="120px" style="margin: 20px 40px;">
              <el-card id="firstCard">
                <div slot="header" class="clearfix">
                  <span>基本信息</span>
                </div>

                <el-row :gutter="10">
                  <el-col :span="6">
                    <el-form-item label="货品编码" prop="number" size="mini">
                      <span>{{ row.number }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="商家编码" prop="sjNumber" size="mini">
                      <span>{{ row.sjNumber }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="名称" prop="name" size="mini">
                      <span>{{ row.name }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="数据状态" prop="status">
                      <el-tag type="primary" v-if="row.status === 0">未提交</el-tag>
                      <el-tag type="warning" v-else-if="row.status === 1">流转中</el-tag>
                      <el-tag type="success" v-else-if="row.status === 2">已完成</el-tag>
                      <el-tag type="primary" v-else-if="row.status === 3">重新审核</el-tag>
                      <el-tag v-else>暂存</el-tag>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="6">
                    <el-form-item label="颜色/色号" prop="color" size="mini">
                      <span>{{ row.color }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="规格" prop="specification" size="mini">
                      <span>{{ row.specification }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="单位" prop="unitName" size="mini">
                      <span>{{ row.unitName }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="单价(元)" prop="price" size="mini">
                      <span>{{ row.price }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="备注" prop="remark" size="mini">
                      <span>{{ row.remark }}</span>
                    </el-form-item>
                  </el-col>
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
                </el-row>
                <el-row :gutter="10">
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
                  <el-col :span="6">
                    <el-form-item label="审核人" prop="auditor" size="mini">
                      <span>{{ row.auditor }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="审核时间" prop="auditTime" size="mini">
                      <span>{{ row.auditTime }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="!!row.attaches && row.attaches.length > 0">
                  <el-form-item label="图册">
                    <el-image style="width: 100px; height: 100px" :src="item.sysFile.url" fit="cover" v-for="(item, index) in row.attaches" :key="index" :preview-src-list="row.attachUrls" :initial-index="index"></el-image>
                  </el-form-item>
                </el-row>
              </el-card>
            </el-form>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="name" title="名称" align="center" />
      <vxe-table-column field="color" title="颜色/色号" align="center" />
      <vxe-table-column field="specification" title="规格" align="center" />
      <vxe-table-column field="unitName" title="单位" align="center" />
      <vxe-table-column field="price" title="单价(元)" align="center" />
      <vxe-table-column title="操作" align="center" width="160" v-if="!selMode">
        <template slot-scope="scope">
          <el-button v-if="checkPermission(['1']) && scope.row.status !=1 && scope.row.status != 2" type="text" size="mini" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button type="text" size="mini" v-if="scope.row.status !=1 && scope.row.status != 2" @click="submitData(scope.row)" style="margin-left: 10px;">提交</el-button>
          <!-- <el-button type="text" size="mini" v-if="scope.row.status == 1" @click="alertApproval(scope.row)">审批</el-button> -->
          <el-button type="text" size="mini" v-if="scope.row.status == 2 && checkPermission(['1'])" @click="unAuditData(scope.row)">反审核</el-button>

          <el-button type="text" size="mini" v-if="scope.row.status == 2 && checkPermission(['1'])" @click="updateProcessPrice(scope.row)">更新工价</el-button>
          <el-popover style="margin-left: 10px;" :ref="scope.row.mtrlDetailId" placement="top" width="180">
            <p>确定删除吗？</p>
            <div style="text-align: right; margin: 0">
              <el-button size="mini" type="text" @click="$refs[scope.row.mtrlDetailId].doClose()">取消</el-button>
              <el-button :loading="loading" type="primary" size="mini" @click="subDelete(scope.row)">确定
              </el-button>
            </div>
            <el-button v-show="checkPermission(['1']) && scope.row.status !=1 && scope.row.status != 2" slot="reference" type="text" size="mini">删除</el-button>
          </el-popover>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

    <procedureSelDialog ref="procedureSelDialog" :selMode="true" :selMultiple="selProcedureMultiple" @chooseData="handleRetProcedure"></procedureSelDialog>

    <auxMtrlSelDialog ref="auxMtrlSelDialog" :selMode="true" :selStatus="'2'" :selMultiple="selAuxMtrlMultiple" @chooseData="handleRetAuxMtrl"></auxMtrlSelDialog>

    <rawMtrlSelDialog ref="rawMtrlSelDialog" :selMode="true" :selStatus="'2'" :selMultiple="selRawMtrlMultiple" @chooseData="handleRetRawMtrl"></rawMtrlSelDialog>

    <submitProcess ref="submitProcess" :workFlow="workFlow" @resetList="resetList" @showView="showView"></submitProcess>

    <mainDialog ref="mainDialog" @refreshList="handleSearch(true)"></mainDialog>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import {
  pageFin,
  list,
  batchUnAuditByIdsFin,
  unAuditFin,
  delFin,
  delByIdsFin,
  submitFin,
  batchSubmitByIdsFin,
  doActionFin,
  batchDoActionFin,
  listMtrlNum,
  updateProcessPrice,
} from "@/api/basedata/material";
import { list as procedureList } from "@/api/basedata/procedure";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
} from "@/api/workflow/flowable";

import procedureSelDialog from "@/views/basedata/procedure/listDialog.vue";
import auxMtrlSelDialog from "@/views/basedata/material/auxMaterial/listDialog.vue";
import rawMtrlSelDialog from "@/views/basedata/material/rawMaterial/listDialog.vue";
import submitProcess from "@/components/Flowable/submitProcess";
import mainDialog from "./mainDialog.vue";

export default {
  name: "finMaterialList",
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
    excludeIds: {
      type: Array,
      default: () => [],
    },
  },
  components: {
    procedureSelDialog,
    auxMtrlSelDialog,
    rawMtrlSelDialog,
    submitProcess,
    mainDialog,
  },
  data() {
    return {
      loading: false,
      openVal: false,
      sup_this: this,
      workFlow: null,
      selAuxMtrlMultiple: false,
      selRawMtrlMultiple: false,
      selProcedureMultiple: false,
      statusArr: [],
      statusOptions: [
        {
          label: "未提交",
          value: 0,
        },
        {
          label: "流转中",
          value: 1,
        },
        {
          label: "已审核",
          value: 2,
        },
        {
          label: "重新审核",
          value: 3,
        },
      ],
      queryParams: {
        id: null,
        materialGroup: 0,
        number: null,
        name: null,
        sjNumber: null,
        color: null,
        specification: null,
        status: null,
        inStatus: null,
        auxMtrlId: null,
        rawMtrlId: null,
        procedureId: null,
        excludeIds: null,
        current: 1,
        size: 50,
      },
      procedureVal: null,
      auxMtrlVal: null,
      rawMtrlVal: null,
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
      mtrlNumOptions: [],
    };
  },
  provide() {
    return {
      api: {
        doAction: doActionFin,
        batchDoAction: batchDoActionFin,
      },
    };
  },
  created() {
    this.mtrlNumOptions = [];
    listMtrlNum().then((res) => {
      if (!!res && !!res.data) {
        res.data.map((r) => {
          this.mtrlNumOptions.push(r);
        });
      }
    });

    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    updateProcessPrice(row) {
      this.$confirm("是否确认更新工价", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.loading = true;
        updateProcessPrice(row.id)
          .then(() => {
            this.loading = false;
            this.$message.success("更新成功！");
          })
          .catch(() => {
            this.loading = false;
          });
      });
    },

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
    queryRawMtrl(queryString, cb) {
      this.queryParams.rawMtrlId = null;
      let params = {
        commFilter: queryString,
        materialGroup: 2,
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
          console.log("🚀 ~ file: index.vue:428 ~ queryRawMtrl ~ err:", err);
          cb([]);
        });
    },
    handleSelRawMtrl(item) {
      this.queryParams.rawMtrlId = item.id;
      this.rawMtrlVal = item.number + "  " + item.name;
    },
    clearRawMtrl() {
      this.queryParams.rawMtrlId = null;
      this.rawMtrlVal = null;
    },
    chooseRawMtrl() {
      this.$refs.rawMtrlElac.activated = false;

      this.selRawMtrlMultiple = false;
      this.$refs.rawMtrlSelDialog.dialog = true;
    },
    handleRetRawMtrl(data) {
      if (!!this.selRawMtrlMultiple) {
      } else {
        this.queryParams.rawMtrlId = data.id;
        this.rawMtrlVal = data.number + "  " + data.name;
      }

      this.$refs.rawMtrlSelDialog.dialog = false;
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
    alertApproval(row) {
      console.log(row);
    },
    submitData(row) {
      if (!this.workFlow) {
        this.loading = true;
        submitFin(row.mtrlDetailId)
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
            console.log("🚀 ~ file: list.vue:499 ~ submitFin ~ err:", err);
          })
          .finally(() => {
            this.handleSearch();
          });
      } else {
        let form = { ...row };
        form.id = row.mtrlDetailId;
        form.status = 1;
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
    unAuditData(row) {
      this.loading = true;
      unAuditFin(row.mtrlDetailId)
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
          console.log("🚀 ~ file: list.vue:541 ~ unAuditFin ~ err:", err);
        })
        .finally(() => {
          this.handleSearch();
        });
    },
    handleBatchSubmit() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let mtrlDetailIds = [];
        selRows.map((r) => {
          mtrlDetailIds.push(r.mtrlDetailId);
        });

        if (!this.workFlow) {
          this.loading = true;

          this.$confirm("是否确认提交", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              batchSubmitByIdsFin(mtrlDetailIds)
                .then((res) => {
                  this.loading = false;

                  this.selectionRows.map((r) => {
                    if (mtrlDetailIds.indexOf(r.mtrlDetailId) >= 0) {
                      r.status = this.CONSTANTS.billStatus.C;
                    }
                  });

                  if (!!res) {
                    console.log(
                      "🚀 ~ file: list.vue:578 ~ batchSubmitByIdsFin ~ res:",
                      res
                    );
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
                  console.log(
                    "🚀 ~ file: list.vue:592 ~ batchSubmitByIdsFin ~ err:",
                    err
                  );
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
                this.$refs.submitProcess.ids = mtrlDetailIds;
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
        let mtrlDetailIds = [];
        selRows.map((r) => {
          mtrlDetailIds.push(r.mtrlDetailId);
        });
        this.$confirm("是否确认反审核", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            batchUnAuditByIdsFin(mtrlDetailIds)
              .then((res) => {
                this.loading = false;

                this.selectionRows.map((r) => {
                  if (mtrlDetailIds.indexOf(r.mtrlDetailId) >= 0) {
                    r.status = this.CONSTANTS.billStatus.D;
                  }
                });

                if (!!res) {
                  console.log(
                    "🚀 ~ file: list.vue:973 ~ batchUnAuditByIdsFin ~ res:",
                    res
                  );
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
                console.log(
                  "🚀 ~ file: list.vue:687 ~ batchUnAuditByIdsFin ~ err:",
                  err
                );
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
    checkPermission,
    handleSearch(isReset = false) {
      getWorkFlowByTableId("fdc1c2e239174e0e81565a11a8528297", "外部表单").then(
        (res) => {
          this.workFlow = res.data;
        }
      );

      if (!!isReset) {
        this.tablePage.current = 1;
      }

      if (!!this.selMode && !!this.selStatus && this.selStatus != "") {
        this.queryParams.inStatus = this.selStatus;
      } else {
        this.queryParams.inStatus = this.statusArr.join(",");
      }

      if (!!this.excludeIds && this.excludeIds.length > 0) {
        this.queryParams.excludeIds = this.excludeIds.join(",");
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;

      pageFin(this.queryParams)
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
      selRows = selRows.filter((r) => {
        return r.status == 0 || r.status == 3;
      });
      if (!!selRows && selRows.length > 0) {
        let mtrlDetailIds = [];
        selRows.map((r) => {
          mtrlDetailIds.push(r.mtrlDetailId);
        });
        this.$confirm("是否确认删除", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            delByIdsFin(mtrlDetailIds)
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
                console.log(
                  "🚀 ~ file: list.vue:828 ~ delByIdsFin ~ err:",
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
          title: "请选择可删除数据",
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
            mtrlDetailId: row.mtrlDetailId,
          },
        });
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
          mtrlDetailId: row.mtrlDetailId,
        },
      });
    },
    handleCopy() {
      let selRows = this.selectionRows;
      if (!!selRows && selRows.length == 1) {
        if (!!this.selMode) {
          this.$refs.mainDialog.dialogStatus = "add";
          this.$refs.mainDialog.isDialog = true;
          this.$refs.mainDialog.mtrlDetailId = selRows[0].mtrlDetailId;
          this.$refs.mainDialog.dialogVisible = true;
        } else {
          const addFullPath =
            this.$route.fullPath.substring(
              0,
              this.$route.fullPath.lastIndexOf("/") + 1
            ) + "add";
          this.$router.push({
            path: addFullPath,
            query: {
              dialogStatus: "add",
              mtrlDetailId: selRows[0].mtrlDetailId,
            },
          });
        }
      } else {
        this.$notify({
          title: "请选择一行数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    handleCreate() {
      if (!!this.selMode) {
        this.$refs.mainDialog.dialogStatus = "add";
        this.$refs.mainDialog.isDialog = true;
        this.$refs.mainDialog.dialogVisible = true;
      } else {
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
      }
    },
    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.procedureVal = null;
      this.queryParams = {
        id: null,
        materialGroup: 0,
        number: null,
        name: null,
        sjNumber: null,
        color: null,
        specification: null,
        status: null,
        inStatus: null,
        auxMtrlId: null,
        rawMtrlId: null,
        procedureId: null,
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
      delFin(row.mtrlDetailId)
        .then((res) => {
          this.loading = false;
          this.$refs[row.mtrlDetailId].doClose();

          this.selectionRows = this.selectionRows.filter(
            (r) => r.mtrlDetailId != row.mtrlDetailId
          );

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
          console.log("🚀 ~ file: list.vue:971 ~ delFin ~ err:", err);

          this.$refs[row.mtrlDetailId].doClose();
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
          (item) => item.mtrlDetailId !== row.mtrlDetailId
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
        r.status = this.CONSTANTS.billStatus.B;
      });
    },
    showView(val) {
      this.loading = false;

      this.handleSearch();

      this.$store.dispatch("setApprovingCount", 0);

      let currRow = this.$refs.xTable.getCurrentRecord();
      this.selectionRows.some((r) => {
        if (r.mtrlDetailId == currRow.mtrlDetailId) {
          r.status = this.CONSTANTS.billStatus.B;

          return true;
        }
      });
    },
  },
};
</script>

<style scoped></style>
