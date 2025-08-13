<template>
  <div class="app-container" style="padding-top: 0px;">
    <div style="padding: 10px 0px; display: flex;" v-if="!!isApprove && !!workFlow && form.billStatus == 1">
      <span style="font-size: 14px;">审批流程：</span>
      <el-steps :active="nodeActiveIdx" align-center>
        <!-- <el-step title="发起"></el-step> -->
        <el-step :title="item.nodeName" :description="item.nodeUsers" v-for="(item, index) in nodeList"
          :key="index"></el-step>
      </el-steps>
    </div>

    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doSave"
          v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认
        </el-button>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doEdit" style="margin-left: 10px;"
          v-if="dialogStatus == 'view' && form.billStatus != 1 && form.billStatus != 2 && !isApprove">修改
        </el-button>
        <el-button type="warning" size="mini" :loading="loadingSubmit" @click="doSubmit" style="margin-left: 10px;"
          v-if="dialogStatus == 'view' && (form.billStatus == 0 || form.billStatus == 3) && !isApprove">提交</el-button>
        <el-button type="danger" size="mini" :loading="loadingSubmit" @click="doUnAudit" style="margin-left: 10px;"
          v-if="dialogStatus == 'view' && form.billStatus == 2 && !isApprove">反审核</el-button>
        <el-button type="primary" plain size="mini" @click="toList" style="margin-left: 10px;"
          v-if="!isApprove || !workFlow">列表</el-button>

        <el-button type="success" size="mini" :loading="loadingSubmit"
          v-if="dialogStatus == 'view' && form.billStatus == 1 && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton"
          @click="approvalFunc">审批</el-button>
        <el-button type="primary" plain size="mini" :loading="loadingSubmit"
          v-if="dialogStatus == 'view' && !!isApprove && !!workFlow" @click="toApproving">列表</el-button>

        <span style="margin-left: 20px; font-size: 15px; font-weight: 600; color: #F56C6C;"
          v-if="form.srcType == '辅料'">入库类型：辅料</span>
        <span style="margin-left: 20px; font-size: 15px; font-weight: 600; color: #67C23A;"
          v-if="form.srcType == '原材料'">入库类型：原材料</span>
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
                    <el-input v-model="form.no" placeholder="请输入单号" style="width: 300px;"
                      :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="入库日期" prop="bizDate">
                    <el-date-picker align="right" type="date" :picker-options="pickerOptions" v-model="form.bizDate"
                      placeholder="请选择入库日期" style="width: 300px;" value-format="yyyy-MM-dd"
                      :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="仓管员" prop="stockerId">
                    <el-select v-model="form.stockerId" placeholder="请选择仓管员" clearable filterable style="width: 300px;"
                      :disabled="dialogStatus == 'view'">
                      <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="入库订单" prop="srcNo">
                    <el-input v-model="form.srcNo" style="width: 300px;" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="12">
                  <el-form-item label="入库类型" prop="srcType">
                    <el-select v-model="form.srcType" style="width: 300px;" @change="srcTypeChg" disabled>
                      <el-option v-for="item in srcTypeOptions" :key="item.value" :label="item.label"
                        :value="item.value">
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
                    <el-input type="textarea" v-model="form.remark" style="width:600px;"
                      :disabled="dialogStatus == 'view'" />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="10">
                <el-col :span="24">
                  <div style="width: 100%; margin: 0 auto;">
                    <!-- <vxe-toolbar>
                      <template #buttons>
                        <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEvent" v-if="dialogStatus != 'view'">新增行</el-button>
                        <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEvent" v-if="dialogStatus != 'view'">删除行</el-button>
                      </template>
                    </vxe-toolbar> -->
                    <vxe-table border show-overflow ref="xTable" :max-height="tableHeight" size="mini" keep-source
                      :edit-rules="validRules" :data="tableData"
                      :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
                      <vxe-table-column type="checkbox" width="60" align="center" key="1" v-if="dialogStatus != 'view'"
                        fixed="left" resizable />
                      <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" fixed="left" />
                      <vxe-table-column field="mainPic" title="主图" width="76" align="center" key="20" fixed="left">
                        <template slot-scope="scope">
                          <el-image style="width: 60px; height: 60px" :src="scope.row.material.mainPic.url" fit="cover"
                            v-if="!!scope.row.material && !!scope.row.material.mainPic"
                            :preview-src-list="[scope.row.material.mainPic.url]"></el-image>
                          <span v-else></span>
                        </template>
                      </vxe-table-column>
                      <vxe-table-column field="material.number" :title="form.srcType + '编码'" width="140" align="center"
                        key="30" fixed="left" />
                      <vxe-table-column field="material.name" :title="form.srcType + '名称'" width="140" align="center"
                        key="40" fixed="left" />
                      <vxe-table-column field="color" title="颜色/色号" width="100" align="center" key="50" fixed="left" />
                      <vxe-table-column field="specification" title="规格" width="100" align="center" key="60"
                        fixed="left" />
                      <vxe-table-column field="material.unitName" title="单位" width="60" align="center" key="70"
                        fixed="left" />

                      <vxe-table-column field="qty" title="数量"
                        :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }"
                        width="120" align="center" key="80" />

                      <vxe-table-column field="piQty" v-if="form.srcType == '原材料'" title="匹数"
                        :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }"
                        width="120" align="center" key="111" />

                      <vxe-table-column field="repositoryId" title="仓库" width="140" align="center" key="85">
                        <template slot-scope="{row}">
                          <el-select size="mini" v-model="row.repositoryId" placeholder="请选择" clearable
                            @change="(val) => { rpsyChg(val, row) }" :disabled="dialogStatus == 'view'">
                            <el-option v-for="item in repositoryOptions" :key="item.id" :label="item.name"
                              :value="item.id">
                            </el-option>
                          </el-select>
                        </template>
                      </vxe-table-column>
                      <vxe-table-column field="positionId" title="货位" width="160" align="center" key="86">
                        <template slot-scope="{row}">
                          <el-select size="mini" v-model="row.positionId" placeholder="请选择" clearable
                            :disabled="dialogStatus == 'view'">
                            <el-option v-for="item in row.positionOptions" :key="item.id" :label="item.name"
                              :value="item.id">
                            </el-option>
                          </el-select>
                        </template>
                      </vxe-table-column>

                      <vxe-table-column field="price" title="单价(元)"
                        :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1 }, enabled: dialogStatus != 'view', autoselect: true }"
                        width="140" align="center" key="87" />

                      <vxe-table-column field="supplier.name" title="供应商" width="140" align="center" key="90" />
                      <vxe-table-column field="supplier.contact" title="联系人" width="120" align="center" key="91" />
                      <vxe-table-column field="supplier.contactNumber" width="140" title="联系电话" align="center"
                        key="92" />
                      <vxe-table-column field="supplier.address" title="地址" width="180" align="center" key="93" />

                      <vxe-table-column field="remark" title="备注"
                        :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" width="180" align="center"
                        key="100" />
                      <vxe-table-column field="operation" title="操作" fixed="right" width="60" align="center"
                        v-if="dialogStatus != 'view'" key="999">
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

    <submitProcess ref="submitProcess" :workFlow="workFlow" @showView="showView"></submitProcess>
    <approval ref="approval" :sub_this="sup_this" :userObj="userObj" :workFlow="workFlow" @showView="showView">
    </approval>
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
} from "@/api/pur/purPurchaseInstock";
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
import { list as repositoryList } from "@/api/basedata/repository";
import { list as positionList } from "@/api/basedata/position";
import { detail as getSrcData } from "@/api/pur/purPurchaseOrder";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";

export default {
  name: "purPurchaseInstockDialog",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
      type: String,
      default: null,
    },
    srcId: {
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
    const checkItemPosition = ({ cellValue, row }) => {
      console.log("🚀 ~ checkItemPosition ~ cellValue:", cellValue);
      console.log("🚀 ~ checkItemPosition ~ row:", row);
      if (!!row.usePosition) {
        if (!cellValue) {
          return new Error("请选择货位");
        }
      }
    };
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
        // no: getNumStr("CGRK"),
        no: null,
        bizDate: null,
        stockerId: null,
        stocker: null,
        srcType: null,
        srcId: null,
        srcNo: null,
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
        purchaseInstockItems: [],
      },
      rules: {
        bizDate: [
          {
            required: true,
            message: "入库日期必填",
          },
        ],
        stockerId: [
          {
            required: true,
            message: "仓管员必填",
          },
        ],
      },
      srcTypeOptions: [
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
        qty: [
          {
            required: true,
            message: "数量 必填",
          },
        ],
        repositoryId: [
          {
            required: true,
            message: "仓库 必填",
          },
        ],
        positionId: [{ trigger: "blur", validator: checkItemPosition }],
        // price: [
        //   {
        //     required: true,
        //     message: "单价(元) 必填",
        //   },
        // ],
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
      repositoryOptions: [],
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
    srcTypeChg() {
      this.$refs.xTable.remove();
      this.insertEvent();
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

      this.$refs.xTable.insertAt(newItem, -1);
    },
    addItem() {
      let newItem = {
        index: guid(),
        srcItemId: null,
        materialDetailId: null,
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
        qty: null,
        repositoryId: null,
        usePosition: false,
        positionId: null,
        positionOptions: [],
        price: null,
        piQty: null,
        supplierId: null,
        supplier: {
          id: null,
          number: null,
          name: null,
          contact: null,
          contactNumber: null,
          address: null,
        },
        remark: null,
      };

      return newItem;
    },
    rpsyChg(val, row) {
      row.positionId = null;
      row.positionOptions = [];
      this.repositoryOptions.some((r) => {
        if (r.id == row.repositoryId) {
          row.usePosition = r.usePosition;

          return true;
        }
      });

      if (!!row.repositoryId && row.repositoryId != "") {
        positionList({
          pid: row.repositoryId,
        }).then((res) => {
          if (!!res && !!res.data) {
            res.data.map((r) => {
              row.positionOptions.push(r);
            });
          }
        });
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
            name: ["purPurchaseInstockList"],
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
              name: ["purPurchaseInstockList"],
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
      this.getRepositorys().then(res => {
        if (this.dialogStatus == "add") {
          if (!!this.srcType && this.srcType != "") {
            this.form.srcType = this.srcType;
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
        }
        if (!!this.srcId && this.srcId != "") {
          this.form.srcId = this.srcId;
          this.getSrcData(this.form.srcId);
        }
      })
    },
    getRepositorys() {
      this.repositoryOptions = [];
      return new Promise((resolve, reject) => {
        repositoryList().then((res) => {
          res.data.map((r) => {
            this.repositoryOptions.push(r);
          });
          console.log("🚀 ~ repositoryList ~  this.repositoryOptions:", this.repositoryOptions)
          resolve()
        }).catch(error => {
          reject(error)
        })
      })
    },
    getDetail() {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      detail(this.form.id)
        .then((res) => {
          if (!!res) {
            this.form = res.data;

            // 明细
            this.tableData = [];
            this.form.purchaseInstockItems.map((r) => {
              var item = {
                index: guid(),
                ...r,
                positionOptions: [],
              };
              item.id = null;

              positionList({
                pid: item.repositoryId,
              }).then((ret) => {
                if (!!ret && !!ret.data) {
                  ret.data.map((r) => {
                    item.positionOptions.push(r);
                  });
                }
              });

              this.tableData.push(item);
            });

            getWorkFlowByTableId("82a5983f51eb45c69e66327c9d80ef4e", "外部表单")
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
            // this.form.no = getNumStr("CGRK");
            this.form.no = null;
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
    /** 获取源单 */
    getSrcData(srcId) {
      this.loading = true;
      getSrcData(srcId).then((res) => {
        console.log("🚀 ~ getSrcData ~ res:", res)
        this.form.srcId = res.data.id;
        this.form.srcType = res.data.billType;
        this.form.srcNo = res.data.no;
        let repositoryId = null;
        if(this.form.srcType=="原材料"){
          repositoryId = this.repositoryOptions.find(x => x.name == "原料仓").id
        }
        if(this.form.srcType=="辅料"){
          repositoryId = this.repositoryOptions.find(x => x.name == "辅料仓").id
        }
        if(this.form.srcType=="成品"){
          repositoryId = this.repositoryOptions.find(x => x.name == "成品仓").id
        }
        this.tableData = [];
        if (!!res.data.purchaseOrderItems) {
          res.data.purchaseOrderItems.map((r) => {
            let newItem = this.addItem();
            newItem.srcItemId = r.id;
            newItem.materialDetailId = r.materialDetailId;
            newItem.material = r.material;
            newItem.colorId = r.colorId;
            newItem.color = r.color;
            newItem.specificationId = r.specificationId;
            newItem.specification = r.specification;
            newItem.qty = Number(r.qty) - Number(r.instockQty);
            newItem.piQty = r.piQty;
            newItem.supplierId = r.supplierId;
            newItem.supplier = r.supplier;
            newItem.repositoryId = repositoryId
            this.tableData.push(newItem);
          });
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
    async doSave() {
      // 明细: 表格数据
      let resultData = this.$refs.xTable.getTableData().fullData.filter((r) => {
        return !!r.srcItemId && r.srcItemId != "";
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

      this.form.purchaseInstockItems = resultData;

      console.info("🚀 ~ file: method: line: -----明细", resultData);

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
        // no: getNumStr("CGRK"),
        no: null,
        srcType: null,
        bizDate: null,
        stockerId: null,
        stocker: null,
        srcNo: null,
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
        purchaseInstockItems: [],
      };
      this.activeName = "first";
      this.tableData = [];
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
