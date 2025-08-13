<template>
  <div class="app-container" style="padding-top: 0px;">
    <div style="padding: 10px 0px; display: flex;" v-if="!!isApprove && !!workFlow && form.billStatus == 1">
      <span style="font-size: 14px;">审批流程：</span>
      <el-steps :active="nodeActiveIdx" align-center>
        <!-- <el-step title="发起"></el-step> -->
        <el-step :title="item.nodeName" :description="item.nodeUsers" v-for="(item, index) in nodeList" :key="index"></el-step>
      </el-steps>
    </div>

    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doSave" v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认
        </el-button>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doEdit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.billStatus != 1 && form.billStatus != 2 && !isApprove">修改
        </el-button>
        <el-button type="warning" size="mini" :loading="loadingSubmit" @click="doSubmit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && (form.billStatus == 0 || form.billStatus == 3) && !isApprove">提交</el-button>
        <el-button type="danger" size="mini" :loading="loadingSubmit" @click="doUnAudit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.billStatus == 2 && !isApprove">反审核</el-button>
        <el-button type="primary" plain size="mini" @click="toList" style="margin-left: 10px;" v-if="!isApprove || !workFlow">列表</el-button>

        <el-button type="success" size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && form.billStatus == 1 && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton" @click="approvalFunc">审批</el-button>
        <el-button type="primary" plain size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && !!isApprove && !!workFlow" @click="toApproving">列表</el-button>

        <span style="margin-left: 20px; font-size: 15px; font-weight: 600; color: #F56C6C;" v-if="form.billType == '辅料'">采购类型：辅料</span>
        <span style="margin-left: 20px; font-size: 15px; font-weight: 600; color: #67C23A;" v-if="form.billType == '原材料'">采购类型：原材料</span>
      </template>
    </vxe-toolbar>

    <el-form :model="form" :rules="rules" ref="form" label-width="100px" style="height: 80vh; margin-top: 4px;">
      <el-row justify="center" type="flex">
        <el-col :span="24">
          <el-tabs v-model="activeName">
            <el-tab-pane label="基本信息" name="first">
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="单号" prop="no">
                    <el-input v-model="form.no" placeholder="请输入单号" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="采购日期" prop="bizDate">
                    <el-date-picker align="right" type="date" :picker-options="pickerOptions" v-model="form.bizDate" placeholder="请选择采购日期" style="width: 300px;" value-format="yyyy-MM-dd" :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="采购员" prop="purchaserId">
                    <el-select v-model="form.purchaserId" placeholder="请选择采购员" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                      <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="跟单员" prop="followerId">
                    <el-select v-model="form.followerId" placeholder="请选择跟单员" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                      <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="单据类型" prop="billType">
                    <el-select v-model="form.billType" style="width: 300px;" @change="billTypeChg" :disabled="dialogStatus == 'view'">
                      <el-option v-for="item in billTypeOptions" :key="item.value" :label="item.label" :value="item.value">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="单据状态" prop="billStatus">
                    <el-tag effect="dark" v-if="form.billStatus === 0">未提交</el-tag>
                    <el-tag type="warning" effect="dark" v-else-if="form.billStatus === 1">流转中</el-tag>
                    <el-tag type="success" effect="dark" v-else-if="form.billStatus === 2">已完成</el-tag>
                    <el-tag effect="dark" v-else-if="form.billStatus === 3">重新审核</el-tag>
                    <el-tag type="info" effect="dark" v-else>暂存</el-tag>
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

              <el-row :gutter="10">
                <el-col :span="24">
                  <div style="width: 100%; margin: 0 auto;">
                    <vxe-toolbar>
                      <template #buttons>
                        <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEvent" v-if="dialogStatus != 'view'">新增行</el-button>
                        <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEvent" v-if="dialogStatus != 'view'">删除行</el-button>
                      </template>
                    </vxe-toolbar>
                    <vxe-table border show-overflow ref="xTable" :max-height="tableHeight" size="mini" keep-source :edit-rules="validRules" :data="tableData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }" resizable show-footer :footer-method="footerMethod">
                      <vxe-table-column type="checkbox" width="60" align="center" key="1" v-if="dialogStatus != 'view'" />
                      <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
                      <vxe-table-column field="mainPic" title="主图" width="80" align="center" key="20">
                        <template slot-scope="scope">
                          <el-image style="width: 60px; height: 60px" :src="scope.row.material.mainPic.url" fit="cover" v-if="!!scope.row.material && !!scope.row.material.mainPic" :preview-src-list="[scope.row.material.mainPic.url]"></el-image>
                          <span v-else></span>
                        </template>
                      </vxe-table-column>
                      <vxe-table-column field=" materialId" :title="form.billType + '编码'" width="180" align="center" key="30">
                        <template slot-scope="scope">
                          <el-autocomplete :ref="'itemMtrlNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.material.number" :fetch-suggestions="((queryString, cb) => { queryMaterial(queryString, cb, scope.row) })" @select="handleSelMaterial(scope.row, $event)" style="width: 154px;" :disabled="dialogStatus == 'view'" placeholder="请选择">
                            <i slot="suffix" v-if="!!scope.row.materialId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowMaterial(scope.row)" />
                            <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowMaterial(scope)" v-if="dialogStatus != 'view'" />
                          </el-autocomplete>
                        </template>
                      </vxe-table-column>
                      <vxe-table-column field="material.name" :title="form.billType + '名称'" align="center" key="40" width="150"/>
                      <vxe-table-column field="color" title="颜色/色号" width="150" align="center" key="50">
                        <template slot-scope="scope">
                          <el-select size="mini" v-model="scope.row.colorId" style="width: 100%;" :disabled="dialogStatus == 'view'" placeholder="请选择" clearable>
                            <el-option v-for="item in scope.row.colorOptions" :key="item.value" :label="item.label" :value="item.value">
                            </el-option>
                          </el-select>
                        </template>
                      </vxe-table-column>
                      <vxe-table-column field="specification" title="规格" width="150" align="center" key="60">
                        <template slot-scope="scope">
                          <el-select size="mini" v-model="scope.row.specificationId" style="width: 100%;" :disabled="dialogStatus == 'view'" placeholder="请选择 规格" clearable>
                            <el-option v-for="item in scope.row.specificationOptions" :key="item.value" :label="item.label" :value="item.value">
                            </el-option>
                          </el-select>
                        </template>
                      </vxe-table-column>

                      <vxe-table-column field="material.unitName" title="单位" width="60" align="center" key="70" />

                      <vxe-table-column field="qty" title="数量" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }" key="80" width="100"/>

                      <vxe-table-column field="piQty" title="匹数" v-if="form.billType=='原材料'" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }" key="111" width="100"/>

                      <vxe-table-column field="instockQty" title="入库数量" align="center" v-if="form.billStatus == 2" key="81" width="100"/>
                      <vxe-table-column field="supplierId" title="供应商" align="center" key="90" width="150">
                        <template slot-scope="{row}">
                          <el-select size="mini" v-model="row.supplierId" placeholder="请选择" clearable @change="(val)=>{ suppChg(val, row) }" :disabled="dialogStatus == 'view'">
                            <el-option v-for="item in row.supplierOptions" :key="item.value" :label="item.label" :value="item.value">
                            </el-option>
                          </el-select>
                        </template>
                      </vxe-table-column>
                      <vxe-table-column field="supplier.contact" title="联系人" align="center" key="91" width="120"/>
                      <vxe-table-column field="supplier.contactNumber" title="联系电话" align="center" key="92" width="150"/>
                      <vxe-table-column field="supplier.address" title="地址" align="center" key="93" width="150"/>

                      <vxe-table-column field="remark" title="备注" :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" align="center" key="100" width="120"/>
                      <vxe-table-column field="operation" title="操作" fixed="right" width="60" align="center" v-if="dialogStatus != 'view'" key="999">
                        <template slot-scope="scope">
                          <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEvent(scope.row)"></i>
                        </template>
                      </vxe-table-column>
                    </vxe-table>
                  </div>
                </el-col>
              </el-row>

              <el-row :gutter="10" style="margin-top: 20px;">
                <el-col :span="8">
                  <el-form-item label="创建时间" prop="createTime" size="mini">
                    <el-input v-model="form.createTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="修改时间" prop="updateTime" size="mini">
                    <el-input v-model="form.updateTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="审核时间" prop="auditTime" size="mini">
                    <el-input v-model="form.auditTime" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="创建人" prop="creator" size="mini">
                    <el-input v-model="form.creator" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="修改人" prop="updater" size="mini">
                    <el-input v-model="form.updater" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="审核人" prop="auditor" size="mini">
                    <el-input v-model="form.auditor" style="width:200px;" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </el-col>
      </el-row>
    </el-form>

    <materialSelDialog ref="materialSelDialog" :selMode="true" :selMultiple="selMaterialMultiple" :selStatus="'2'" :excludeIds="[]" @chooseData="handleRetMaterial"></materialSelDialog>

    <submitProcess ref="submitProcess" :workFlow="workFlow" @showView="showView"></submitProcess>
    <approval ref="approval" :sub_this="sup_this" :userObj="userObj" :workFlow="workFlow" @showView="showView"></approval>
  </div>
</template>

<script>
import {
  add,
  update,
  detail,
  submit,
  unAudit,
  doAction,
} from "@/api/pur/purPurchaseOrder";
import checkPermission from "@/utils/permission";
import { getNumStr, getNowTimeLineStr, getDateStr, guid } from "@/api/guid";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getProcessChain,
} from "@/api/workflow/flowable";
import { getAllUsers } from "@/api/system/user";
import { mapGetters } from "vuex";
import {
  list,
  listColor,
  listSpecification,
  listSupplier,
  detail as materialDetail,
} from "@/api/basedata/material";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";

export default {
  name: "purPurchaseOrderDialog",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
      type: String,
      default: null,
    },
    billType: {
      type: String,
      default: null,
    },
    isApprove: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    submitProcess,
    approval,
    materialSelDialog: () =>
      import("@/views/basedata/material/components/listDialog.vue"),
  },
  computed: {
    ...mapGetters(["userObj"]),
  },
  provide() {
    return {
      api: {
        doAction: doAction,
      },
    };
  },
  data() {
    return {
      activeName: "first",
      selMaterialMultiple: false,
      workFlow: null,
      nodeList: [],
      nodeActiveIdx: 0,
      sup_this: this,
      loadingSubmit: false,
      isClear: false,
      loading: false,
      pickerOptions: {
        shortcuts: [
          {
            text: "今天",
            onClick(picker) {
              picker.$emit("pick", new Date());
            },
          },
          {
            text: "明天",
            onClick(picker) {
              const date = new Date();
              date.setTime(date.getTime() + 3600 * 1000 * 24);
              picker.$emit("pick", date);
            },
          },
          {
            text: "一周后",
            onClick(picker) {
              const date = new Date();
              date.setTime(date.getTime() + 3600 * 1000 * 24 * 7);
              picker.$emit("pick", date);
            },
          },
        ],
      },
      form: {
        id: null,
        // no: getNumStr("CG"),
        no: null,
        billType: null,
        bizDate: null,
        purchaserId: null,
        purchaser: null,
        followerId: null,
        follower: null,
        remark: null,
        billStatus: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        auditTime: null,
        auditorId: null,
        auditor: "",
        purchaseOrderItems: [],
      },
      rules: {
        bizDate: [
          {
            required: true,
            message: "采购日期必填",
          },
        ],
        purchaserId: [
          {
            required: true,
            message: "采购员必填",
          },
        ],
      },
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
      tableData: [],
      validRules: {
        materialId: [
          {
            required: true,
            message: "明细存货 必填",
          },
        ],
        qty: [
          {
            required: true,
            message: "数量 必填",
          },
        ],
        piQty: [
          {
            required: true,
            message: "匹数 必填",
          },
        ],
      },
      staffOptions: [],
      tableHeight: 250,
      mtrlIndex: null,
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
  },
  watch: {},
  mounted() {
    this.init();
  },
  methods: {
    billTypeChg() {
      this.$refs.xTable.remove();
      this.insertEvent();
    },
    queryMaterial(queryString, cb, row) {
      let params = {
        commFilter: queryString,
        materialGroup: this.form.billType == "辅料" ? 1 : 2,
        inStatus: 2,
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
          cb([]);
        });
    },
    handleSelMaterial(row, item) {
      row.materialId = item.id;
      row.material = {
        id: item.id,
        number: item.number,
        name: item.name,
        materialGroup: item.materialGroup,
        color: item.color,
        specification: item.specification,
        unitId: item.unitId,
        unitName: item.unitName,
        mainPicId: item.mainPicId,
        mainPic: item.mainPic,
      };
      row.colorId = null;
      row.color = null;
      row.specificationId = null;
      row.specification = null;
      row.supplierId = null;
      row.supplier = null;

      row.colorOptions = [];
      listColor({
        id: item.id,
      }).then((res) => {
        if (!!res && !!res.data) {
          res.data.map((r) => {
            row.colorOptions.push({
              label: !!r.color ? r.color : " ",
              value: r.id,
            });
          });
        }
      });

      row.specificationOptions = [];
      listSpecification({
        id: item.id,
      }).then((res) => {
        if (!!res && !!res.data) {
          res.data.map((r) => {
            row.specificationOptions.push({
              label: !!r.specification ? r.specification : " ",
              value: r.id,
            });
          });
        }
      });

      row.supplierOptions = [];
      listSupplier({
        id: item.id,
      }).then((res) => {
        if (!!res && !!res.data) {
          res.data.map((r) => {
            row.supplierOptions.push({
              label: !!r.bdSupplier.name ? r.bdSupplier.name : " ",
              value: r.supplierId,
              bdSupplier: r.bdSupplier,
            });
          });
        }
      });
    },
    handleRetMaterial(data) {
      if (!!this.selMaterialMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // // 获取现有数据
          // let materialArr = [];
          // let rows = this.$refs.xTable.getTableData().fullData;
          // if (!!rows && rows.length > 0) {
          //   rows.map((r) => {
          //     if (!!r.materialId && r.materialId != "") {
          //       materialArr.push(r.materialId);
          //     }
          //   });
          // }

          // 筛选新增数据
          let retData = [];
          data.map((r) => {
            // if (materialArr.indexOf(r.id) < 0) {
            retData.push(r);
            // }
          });
          if (retData.length > 0) {
            // 第一行覆盖
            let tf = this.$refs.xTable.getTableData().fullData.some((r) => {
              if (r.index == this.mtrlIndex) {
                this.handleSelMaterial(r, retData[0]);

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
                let newItem = this.addItem();
                this.handleSelMaterial(newItem, retData[i]);

                this.$refs.xTable.insertAt(newItem, -1);
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.xTable.getTableData().fullData.some((r) => {
              if (r.index == this.mtrlIndex) {
                this.clearRowMaterial(r);
              }
            });
          }

          this.$refs.xTable.$forceUpdate();
          this.tableData = this.$refs.xTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          if (
            this.tableData[this.tableData.length - 1] &&
            !!this.tableData[this.tableData.length - 1].materialId &&
            this.tableData[this.tableData.length - 1].materialId != ""
          ) {
            this.addItem();
          }
        }
      } else {
        // 单选
      }

      this.$refs.materialSelDialog.dialog = false;
    },
    removeRowEvent(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.xTable.remove(row);
        this.$refs.xTable.$forceUpdate();
        this.tableData = this.$refs.xTable.getTableData().tableData;
      });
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
      let newItem = this.addItem();
      let allRow = this.$refs.xTable.getTableData().fullData
      if(allRow.length > 0) {
        let lastRow = allRow[allRow.length - 1]
        newItem.materialId = lastRow.materialId
        newItem.material = {
          id: lastRow.material.id,
          number: lastRow.material.number,
          name: lastRow.material.name,
          materialGroup: lastRow.material.materialGroup,
          color: lastRow.material.color,
          specification: lastRow.material.specification,
          unitId: lastRow.material.unitId,
          unitName: lastRow.material.unitName,
          mainPicId: lastRow.material.mainPicId,
          mainPic: lastRow.material.mainPic,
        }
        newItem.specificationOptions = lastRow.specificationOptions
        newItem.colorOptions = lastRow.colorOptions
      }

      this.$refs.xTable.insertAt(newItem, -1);
    },
    addItem() {
      let newItem = {
        index: guid(),
        materialId: null,
        material: {
          id: null,
          number: null,
          name: null,
          materialGroup: null,
          color: null,
          specification: null,
          unitId: null,
          unitName: null,
          mainPicId: null,
          mainPic: null,
        },
        colorId: null,
        color: null,
        specificationId: null,
        specification: null,
        colorOptions: [],
        specificationOptions: [],
        qty: null,
        piQty:null,
        supplierId: null,
        supplier: {
          id: null,
          number: null,
          name: null,
          contact: null,
          contactNumber: null,
          address: null,
        },
        supplierOptions: [],
        remark: null,
      };

      return newItem;
    },
    clearRowMaterial(row) {
      row.materialId = null;
      row.material = {
        id: null,
        number: null,
        name: null,
        materialGroup: null,
        color: null,
        specification: null,
        unitId: null,
        unitName: null,
        mainPicId: null,
        mainPic: null,
      };
      row.colorId = null;
      row.color = null;
      row.specificationId = null;
      row.specification = null;
      row.colorOptions = [];
      row.specificationOptions = [];
      row.qty = null;
      row.supplierId = null;
      row.supplier = {
        id: null,
        number: null,
        name: null,
        contact: null,
        contactNumber: null,
        address: null,
      };
      row.supplierOptions = [];
      row.remark = null;
    },
    chooseRowMaterial(scope) {
      this.$refs["itemMtrlNumElac" + scope.rowIndex].activated = false;

      this.mtrlIndex = scope.row.index;

      this.excludeMaterialIds = [];
      // this.$refs.xTable.getTableData().fullData.map((r) => {
      //   if (!!r.materialId && r.materialId != "") {
      //     this.excludeMaterialIds.push(r.materialId);
      //   }
      // });

      this.selMaterialMultiple = true;
      this.$refs.materialSelDialog.queryParams.inMaterialGroup =
        this.form.billType == "辅料" ? 1 : 2;
        this.$refs.materialSelDialog.materialGroupArr =
        this.form.billType == "辅料" ? [1] : [2]
        this.$refs.materialSelDialog.notChange = true;
      this.$refs.materialSelDialog.dialog = true;
    },
    suppChg(val, row) {
      if (!!row.supplierId && row.supplierId != "") {
        row.supplierOptions.some((r) => {
          if (r.value == row.supplierId) {
            row.supplier = r.bdSupplier;

            return true;
          }
        });
      } else {
        row.supplierId = null
        row.supplier = {
          id: null,
          number: null,
          name: null,
          contact: null,
          contactNumber: null,
          address: null,
        };
      }
    },
    showView(val) {
      console.log("🚀 ~ showView ~ val:", val);
      this.loadingSubmit = false;

      if (!!val) {
        this.form.billStatus = val.billStatus;
        this.form.id = val.id;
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

          this.$notify({
            title: "提交成功",
            type: "success",
            duration: 2500,
          });

          this.getDetail();
        })
        .catch((err) => {
          this.loadingSubmit = false;
          // this.$message.warning("反审核异常：" + err);
          console.log("🚀 ~ file: list.vue:400 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["purPurchaseOrderList"],
          });
        });
    },
    doSubmit() {
      if (!this.workFlow) {
        this.loadingSubmit = true;
        submit(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.form.billStatus = res.data.billStatus;
            this.form.id = res.data.id;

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
            console.log("🚀 ~ file: dialog.vue:430 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["purPurchaseOrderList"],
            });
          });
      } else {
        this.loadingSubmit = true;
        let form = { ...this.form };
        form.billStatus = 1;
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
            },
          });
        });
    },
    init() {
      this.resetForm();

      if (this.dialogStatus == "add") {
        if (!!this.billType && this.billType != "") {
          this.form.billType = this.billType;
        }

        this.form.bizDate = getDateStr();
      }
      if (this.dialogStatus == "edit") {
        this.form.updateTime = getNowTimeLineStr();
        this.form.updaterId = this.$store.getters.userObj.id;
        this.form.updater = this.$store.getters.userObj.nickname;
      }

      if (!!this.id && this.id != "") {
        this.form.id = this.id;
        this.getDetail();
      } else {
        this.$nextTick(() => {
          this.insertEvent();
        });
      }
    },
    getDetail() {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      detail(this.form.id)
        .then((res) => {
          if (!!res) {
            console.log("🚀 ~ .then ~ res:", res)
            this.form = res.data;

            // 明细
            this.tableData = [];
            this.form.purchaseOrderItems.map((r) => {
              var item = {
                index: guid(),
                materialId: r.material.id,
                ...r,
                colorOptions: [],
                specificationOptions: [],
                supplierOptions: [],
              };
              item.id = null;

              listColor({
                id: item.materialId,
              }).then((ret) => {
                if (!!ret && !!ret.data) {
                  ret.data.map((r) => {
                    item.colorOptions.push({
                      label: !!r.color ? r.color : " ",
                      value: r.id,
                    });
                  });
                }
              });

              listSpecification({
                id: item.materialId,
              }).then((ret) => {
                if (!!ret && !!ret.data) {
                  ret.data.map((r) => {
                    item.specificationOptions.push({
                      label: !!r.specification ? r.specification : " ",
                      value: r.id,
                    });
                  });
                }
              });

              listSupplier({
                id: item.materialId,
              }).then((ret) => {
                if (!!ret && !!ret.data) {
                  ret.data.map((r) => {
                    item.supplierOptions.push({
                      label: !!r.bdSupplier.name ? r.bdSupplier.name : " ",
                      value: r.supplierId,
                      bdSupplier: r.bdSupplier,
                    });
                  });
                }
              });

              this.tableData.push(item);
            });

            getWorkFlowByTableId("71b19fe484b64bc1b2a5b34db30012ef", "外部表单")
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
                        !!this.form.billStatus &&
                        this.form.billStatus == 1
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
            // this.form.no = getNumStr("CG");
            this.form.no = null;
          }

          if (this.dialogStatus == "add" || this.dialogStatus == "edit") {
            this.$nextTick(() => {
              this.insertEvent();
            });
          }
        });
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
      });
    },
    checkPermission,
    async doSave() {
      // 明细: 表格数据
      let resultData = this.$refs.xTable.getTableData().fullData.filter((r) => {
        return !!r.materialId && r.materialId != "";
      });
      if (!resultData || resultData.length == 0) {
        this.loading = false;
        this.$message.warning("请填写明细");
        return;
      } else {
        const errMap = await this.$refs.xTable
          .validate(resultData)
          .catch((errMap) => errMap);
        if (errMap) {
          this.loading = false;
          this.$message.warning("明细 校验不通过");
          return;
        }
      }

      this.form.purchaseOrderItems = resultData;

      this.$refs["form"].validate((valid) => {
        if (valid) {
          const loading = this.$loading({
            lock: true,
            text: "保存中",
            spinner: "el-icon-loading",
            background: "rgba(0, 0, 0, 0.7)",
          });

          if (this.dialogStatus == "add") {
            add(this.form)
              .then((res) => {
                loading.close();

                if (!!res && !!res.data) {
                  this.$message.success(`保存成功`);

                  this.form = res.data;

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
                }
              })
              .catch((err) => {
                // this.$message.success(`保存异常：` + err);
                console.log("🚀 ~ file: mainForm.vue:745 ~ add ~ err:", err);
                loading.close();
              });
          } else if (this.dialogStatus == "edit") {
            update(this.form)
              .then((res) => {
                loading.close();

                if (!!res && !!res.data) {
                  this.$message.success(`保存成功`);

                  this.form = res.data;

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
                }
              })
              .catch((err) => {
                // this.$message.success(`保存异常：` + err);
                console.log("🚀 ~ file: mainForm.vue:779 ~ add ~ err:", err);
                loading.close();
              });
          }
        } else {
          return false;
        }
      });
    },
    resetForm() {
      this.form = {
        id: null,
        // no: getNumStr("CG"),
        no: null,
        billType: null,
        bizDate: null,
        purchaserId: null,
        purchaser: null,
        followerId: null,
        follower: null,
        remark: null,
        billStatus: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        auditTime: null,
        auditorId: null,
        auditor: "",
        purchaseOrderItems: [],
      };
      this.activeName = "first";
      this.tableData = [];
    },
    /** 合计行 */
    footerMethod({ columns, data }) {
      return [
        columns.map((column, columnIndex) => {
          if (columnIndex === 0) {
            return "合计"
          }
          if (column.field === 'qty' || column.field === 'piQty' || column.field === 'instockQty') {
            return this.sumNum(data, column.field);
          }
          return null;
        })
      ];
    },
    sumNum(list, field) {
      let count = 0;
      list.forEach((item) => {
        count = this.$accAdd(count, item[field] ? item[field] : 0);
      });
      return count;
    },
  },
};
</script>

<style scoped>
::v-deep .el-card__header {
  padding: 10px 20px;
}

::v-deep .el-form-item--mini {
  margin-bottom: 10px;
}

::v-deep .el-upload--picture-card {
  width: 100px;
  height: 100px;
  line-height: 100px;
}

::v-deep .el-upload-list__item {
  width: 100px;
  height: 100px;
  line-height: 100px;
}

::v-deep .el-step__title {
  width: 200px;
}

::v-deep .el-input.is-disabled .el-input__inner {
  color: #75777a;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  color: #75777a;
}

.first-col {
  position: relative;
  height: 20px;
}

.first-col:before {
  content: "";
  position: absolute;
  left: -15px;
  top: 10px;
  width: 170px;
  height: 1px;
  transform: rotate(18deg);
  background-color: #e8eaec;
}

.first-col .first-col-top {
  position: absolute;
  right: 4px;
  top: -10px;
}

.first-col .first-col-bottom {
  position: absolute;
  left: 4px;
  bottom: -10px;
}

::v-deep .vxe-table--render-default .vxe-cell {
  white-space: pre-line;
  word-break: break-all;
  padding-left: 10px;
  padding-right: 10px;
  width: 96%;
  margin: 0 auto;
}

::v-deep .my-suffix-input.vxe-input .vxe-input--suffix {
  box-sizing: border-box;
  width: 60px;
  height: 26px;
  top: 1px;
  text-align: center;
  border-left: 1px solid #dcdfe6;
  background-color: #f5f7fa;
  cursor: pointer;
}

::v-deep .my-suffix-input.vxe-input .vxe-input--inner {
  padding-right: 72px;
  border: 1px solid #dcdfe6;
}
</style>
