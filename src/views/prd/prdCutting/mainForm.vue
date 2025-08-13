<template>
  <div class="app-container"
       style="padding-top: 0px;">
    <div style="padding: 10px 0px; display: flex;"
         v-if="!!isApprove && !!workFlow && form.billStatus == 1">
      <span style="font-size: 14px;">审批流程：</span>
      <el-steps :active="nodeActiveIdx"
                align-center>
        <!-- <el-step title="发起"></el-step> -->
        <el-step :title="item.nodeName"
                 :description="item.nodeUsers"
                 v-for="(item, index) in nodeList"
                 :key="index"></el-step>
      </el-steps>
    </div>

    <vxe-toolbar ref="xToolbar"
                 v-if="!isDialog">
      <template #buttons>
        <el-button type="primary"
                   size="mini"
                   :loading="loading"
                   @click="confirmEvent"
                   v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认
        </el-button>
        <el-button type="primary"
                   size="mini"
                   :loading="loading"
                   @click="toEdit"
                   style="margin-left: 10px;"
                   v-if="dialogStatus == 'view' && form.billStatus != 1 && form.billStatus != 2 && !isApprove">修改
        </el-button>
        <!-- <el-button type="warning"
                   size="mini"
                   :loading="loading"
                   @click="doSubmit"
                   style="margin-left: 10px;"
                   v-if="dialogStatus == 'view' && (form.billStatus == 0 || form.billStatus == 3) && !isApprove">提交</el-button>
        <el-button type="danger"
                   size="mini"
                   :loading="loading"
                   @click="doUnAudit"
                   style="margin-left: 10px;"
                   v-if="dialogStatus == 'view' && form.billStatus == 2 && !isApprove">反审核</el-button> -->
        <el-button type="primary"
                   plain
                   size="mini"
                   @click="toList"
                   style="margin-left: 10px;"
                   v-if="!isApprove || !workFlow">列表</el-button>

        <el-button type="success"
                   size="mini"
                   :loading="loading"
                   v-if="dialogStatus == 'view' && form.billStatus == 1 && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton"
                   @click="approvalFunc">审批</el-button>
        <el-button type="primary"
                   plain
                   size="mini"
                   :loading="loading"
                   v-if="dialogStatus == 'view' && !!isApprove && !!workFlow"
                   @click="toApproving">列表</el-button>
        <el-button v-if="form.billStatus == 2"
                   @click="printTicketNoEvent(form)"
                   :disabled="loading"
                   size="mini"
                   type="primary">打印票菲</el-button>

      </template>
    </vxe-toolbar>

    <el-form :model="form"
             :rules="rules"
             ref="form"
             label-width="100px"
             style="height: 80vh; margin-top: 4px;">
      <div style="height: 100%; width: 100%; display: flex; justify-content: flex-start;">
        <el-tabs tab-position="left"
                 style="height: 100%;"
                 v-model="activeTabName"
                 @tab-click="handleTabClick">
          <el-tab-pane label="基本信息"
                       name="first"></el-tab-pane>
          <el-tab-pane label="工序详情"
                       name="second"></el-tab-pane>
          <el-tab-pane label="工票信息"
                       name="third"></el-tab-pane>
          <el-tab-pane label="原材料信息"
                       name="fourth"></el-tab-pane>
        </el-tabs>

        <div style="width: 100%; margin-left: 20px;"
             class="mainCls"
             id="cutMainDiv"
             @scroll="scrollEvent">
          <el-card id="cutFirstCard">
            <div slot="header"
                 class="clearfix">
              <span>基本信息</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item :label="form.srcType"
                              prop="srcNo">
                  <el-input v-model="form.srcNo"
                            style="width: 300px; margin-right: 10px;"
                            disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单号"
                              prop="no">
                  <el-input v-model="form.no"
                            placeholder="请输入单号"
                            style="width: 300px;"
                            :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="大货款号"
                              prop="productId">
                  <el-input v-model="form.productName"
                            style="width: 300px;"
                            disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="床号"
                              prop="equipmentId">
                  <el-select v-model="form.equipmentId"
                             placeholder="请选择"
                             clearable
                             filterable
                             style="width: 300px;"
                             :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in equipmentOptions"
                               :key="item.id"
                               :label="item.name"
                               :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="交货日期"
                              prop="deliveryDate">
                  <el-date-picker align="right"
                                  type="date"
                                  :picker-options="pickerOptions"
                                  v-model="form.deliveryDate"
                                  value-format="yyyy-MM-dd"
                                  placeholder="请选择交货日期"
                                  style="width: 300px;"
                                  :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="裁床日期"
                              prop="cuttingDate">
                  <el-date-picker align="right"
                                  type="date"
                                  :picker-options="pickerOptions"
                                  v-model="form.cuttingDate"
                                  value-format="yyyy-MM-dd"
                                  placeholder="请选择裁床日期"
                                  style="width: 300px;"
                                  :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="生产数量"
                              prop="productQty">
                  <el-input-number v-model="form.productQty"
                                   style="width: 300px;"
                                   :controls="false"
                                   disabled></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="统计编菲总数"
                              prop="sumWeavingQty">
                  <el-input-number v-model="form.sumWeavingQty"
                                   style="width: 300px;"
                                   :controls="false"
                                   disabled></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="备注"
                              prop="remark">
                  <el-input type="textarea"
                            style="width: 80%;"
                            v-model="form.remark"
                            :disabled="dialogStatus == 'view'"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="cutSecondCard"
                   style="margin-top: 10px;">

            <div slot="header"
                 class="clearfix">
              <span>工序详情</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="24">
                <el-table :data="form.cuttingRoutesVos"
                          border>
                  <el-table-column label="工序"
                                   prop="qtyTitle"></el-table-column>
                  <el-table-column v-for="(item, index) in form.cuttingRoutes"
                                   :key="index"
                                   :label="item.procedureName"
                                   :prop="item.uniqueKey"></el-table-column>
                </el-table>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="cutThirdCard"
                   style="margin-top: 10px;">
            <div slot="header"
                 class="clearfix">
              <span>工票信息</span>
            </div>
            <el-row :gutter="20">
              <el-col :span="16">
                <el-table :data="form.cuttingTickets"
                          border
                          @cell-click="clickTicketEvent"
                          class="table-row">
                  <el-table-column label="颜色"
                                   resizable
                                   align="center"
                                   prop="color"
                                   min-width="60"></el-table-column>
                  <el-table-column label="尺码"
                                   resizable
                                   align="center"
                                   prop="specification"
                                   min-width="60"></el-table-column>
                  <el-table-column label="单位"
                                   resizable
                                   align="center"
                                   prop="unitName"
                                   min-width="60"></el-table-column>
                  <el-table-column label="生产总数"
                                   resizable
                                   align="center"
                                   prop="srcAllQty"
                                   min-width="60"></el-table-column>
                  <el-table-column label="已裁剪"
                                   resizable
                                   align="center"
                                   prop="srcCuttingQty"
                                   min-width="60"></el-table-column>
                  <el-table-column v-if="dialogStatus == 'view'"
                                   label="成品率"
                                   align="center"
                                   min-width="50">
                    <template slot-scope="{ row }">
                      <span>{{ (row.reportedQty / row.sumQty) | unifyNumber }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="总数量"
                                   resizable
                                   align="center"
                                   prop="sumQty"
                                   min-width="100">
                    <template slot-scope="scope">
                      <el-form-item label-width="0"
                                    :prop="'cuttingTickets.' + scope.$index + '.sumQty'"
                                    :rules="rules.sumQty">
                        <el-input-number class="clear-bg"
                                         v-model="scope.row.sumQty"
                                         @change="(currentValue, oldValue) => sumQtyAndCountChangeEvent(currentValue, oldValue, scope.row, 'sumQty')"
                                         style="width: 100%;"
                                         :controls="false"
                                         placeholder="请输入"
                                         :disabled="dialogStatus == 'view'"></el-input-number>
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column label="票数"
                                   resizable
                                   align="center"
                                   prop="count"
                                   min-width="100">
                    <template slot-scope="scope">
                      <el-form-item label-width="0"
                                    :prop="'cuttingTickets.' + scope.$index + '.count'"
                                    :rules="rules.count">
                        <el-input-number class="clear-bg"
                                         v-model="scope.row.count"
                                         @change="(currentValue, oldValue) => sumQtyAndCountChangeEvent(currentValue, oldValue, scope.row, 'count')"
                                         style="width: 100%;"
                                         :controls="false"
                                         placeholder="请输入"
                                         :disabled="dialogStatus == 'view'"></el-input-number>
                      </el-form-item>
                    </template>
                  </el-table-column>
                  <el-table-column label="每票数量"
                                   resizable
                                   align="center"
                                   prop="eachQty"
                                   min-width="60"></el-table-column>
                  <el-table-column label="操作"
                                   align="center"
                                   width="60">
                    <template slot-scope="scope">
                      <el-button type="primary"
                                 icon="el-icon-delete"
                                 circle
                                 size="mini"
                                 @click="removeTicketRow(scope)"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
              <el-col :span="8">
                <el-table :data="curCuttingTicket.cuttingTicketItems"
                          border>
                  <el-table-column label="序号"
                                   resizable
                                   align="center"
                                   prop="seq"
                                   width="55" />
                  <el-table-column label="工票号"
                                   resizable
                                   align="center"
                                   prop="ticketNo"
                                   min-width="70"></el-table-column>
                  <el-table-column v-if="dialogStatus == 'view'"
                                   label="成品率"
                                   align="center"
                                   min-width="50">
                    <template slot-scope="{ row }">
                      <span>{{ (row.reportedQty / row.qty) | unifyNumber }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="数量"
                                   resizable
                                   align="center"
                                   prop="saveQty"
                                   :min-width="dialogStatus != 'view' ? '160' : '80'">
                    <template slot-scope="scope">
                      <el-input-number v-if="dialogStatus == 'add' || (dialogStatus == 'edit' && scope.row.saveQty == scope.row.qty)"
                                       class="clear-bg"
                                       v-model="scope.row.saveQty"
                                       style="width: 80%;"
                                       :controls="false"
                                       placeholder="请输入"
                                       :disabled="dialogStatus == 'view'"></el-input-number>
                      <span v-else>{{ scope.row.saveQty }}</span>
                      <el-button v-if="dialogStatus == 'add' || (dialogStatus == 'edit' && scope.row.saveQty == scope.row.qty)"
                                 circle
                                 @click="batchFillEvent(scope)"
                                 icon="el-icon-bottom"></el-button>
                    </template>
                  </el-table-column>
                  <el-table-column v-if="dialogStatus !== 'add'"
                                   label="改菲数量"
                                   resizable
                                   align="center"
                                   prop="qty"
                                   min-width="80">
                  </el-table-column>
                </el-table>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="cutFourthCard"
                   style="margin-top: 10px;">
            <div slot="header"
                 class="clearfix">
              <span>原材料信息</span>
            </div>
            <el-table :data="form.cuttingRaws"
                      border
                      class="table-row">
              <el-table-column label="序号"
                               resizable
                               align="center"
                               prop="seq"
                               width="55" />
              <el-table-column label="编码"
                               resizable
                               align="center"
                               prop="productNum"
                               min-width="100"></el-table-column>
              <el-table-column label="名称"
                               resizable
                               align="center"
                               prop="productName"
                               min-width="100"></el-table-column>
              <el-table-column label="颜色"
                               resizable
                               align="center"
                               prop="color"
                               min-width="100"></el-table-column>
              <el-table-column label="规格尺码"
                               resizable
                               align="center"
                               prop="specification"
                               min-width="100"></el-table-column>
              <el-table-column label="单位"
                               resizable
                               align="center"
                               prop="unitName"
                               min-width="100"></el-table-column>
              <el-table-column label="用量（分子）"
                               resizable
                               align="center"
                               prop="numerator"
                               min-width="100"></el-table-column>
              <el-table-column label="用量（分母）"
                               resizable
                               align="center"
                               prop="denominator"
                               min-width="100"></el-table-column>
              <el-table-column label="理论用量"
                               resizable
                               align="center"
                               prop="theoryQty"
                               min-width="100"></el-table-column>
              <el-table-column label="使用废料"
                               resizable
                               align="center"
                               prop="useWaste"
                               min-width="100">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.useWaste"
                             @change="(val) => useWasteChangeEvent(val, scope)"></el-switch>
                </template>
              </el-table-column>
              <el-table-column label="实际用量(KG)"
                               resizable
                               align="center"
                               prop="realQty"
                               min-width="100">
                <template slot-scope="scope">
                  <el-form-item label-width="0"
                                :prop="'cuttingRaws.' + scope.$index + '.realQty'"
                                :rules="rules.realQty">
                    <el-input-number class="clear-bg"
                                     v-model="scope.row.realQty"
                                     style="width: 100%;"
                                     :controls="false"
                                     placeholder="请输入"
                                     :disabled="dialogStatus == 'view' || scope.row.useWaste"></el-input-number>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column label="实际用量(匹数)"
                               resizable
                               align="center"
                               prop="realPiQty"
                               min-width="100">
                <template slot-scope="scope">
                  <el-form-item label-width="0"
                                :prop="'cuttingRaws.' + scope.$index + '.realPiQty'"
                                :rules="rules.realPiQty">
                    <el-input-number class="clear-bg"
                                     v-model="scope.row.realPiQty"
                                     style="width: 100%;"
                                     :controls="false"
                                     placeholder="请输入"
                                     :disabled="dialogStatus == 'view' || scope.row.useWaste"></el-input-number>
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>
      </div>
    </el-form>

    <submitProcess ref="submitProcess"
                   :workFlow="workFlow"
                   @showView="showView"></submitProcess>
    <approval ref="approval"
              :sub_this="sup_this"
              :userObj="userObj"
              :workFlow="workFlow"
              @showView="showView">
    </approval>
    <printTicketNo ref="printTicketNo"
                   :tickets="tickets" />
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
  getSrcData,
  listTicketItemDetailByCuttingId
} from "@/api/prd/prdCutting";
import { list as listEquipments } from "@/api/basedata/equipment";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getProcessChain,
} from "@/api/workflow/flowable";
import { getSetting } from "@/api/prd/prdFloatSetting";
import { mapGetters } from "vuex";
import { getNowTimeLineStr } from "@/api/guid";
import { isMoreThanZero } from "@/utils/validate.js";
import { list as listTag, listByIds } from "@/api/basedata/tag";
import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";
import printTicketNo from '@/views/prd/prdCutting/components/printTicketNo'
import { parseDate } from "@/utils"

export default {
  name: "prdCuttingDialog",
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
    isDialog: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: String,
      default: null,
    },
  },
  components: {
    submitProcess,
    approval,
    printTicketNo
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
    const checkSumQty = (rule, value, callback) => {
      if (!value || value <= 0) {
        return callback(new Error("总数量必须大于0！"));
      }
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.cuttingTickets[index];
      let percent = this.form.srcType == '生产订单' ? this.prdParams.prdUpCut : this.prdParams.planUpCut
      let maxQty = this.$accSub(this.$accMul(row.srcAllQty, (1 + this.$accDiv(percent, 100))), row.srcCuttingQty)
      if (maxQty < value) {
        return callback(new Error(`总数量不能大于${maxQty}`));
      }
      this.$refs.form.clearValidate(rules[0] + "." + index + ".count");
      if (row.count > value) {
        return callback(new Error(`总数量不能小于${row.count}`));
      }
      callback();
    };
    const checkCount = (rule, value, callback) => {
      if (!value || value <= 0) {
        return callback(new Error("总数量必须大于0！"));
      }
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.cuttingTickets[index];
      if (row.srcQty >= row.sumQty) {
        this.$refs.form.clearValidate(rules[0] + "." + index + ".sumQty");
      }
      if (row.sumQty < value) {
        return callback(new Error(`票号不能大于${row.sumQty}`));
      }
      callback();
    };
    const checkRealQty = (rule, value, callback) => {
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.cuttingRaws[index];
      if ((!value || value <= 0) && !row.useWaste) {
        return callback(new Error("实际用量(KG)必须大于0！"));
      }
      callback();
    };
    const checkRealPiQty = (rule, value, callback) => {
      let rules = rule.field.split(".");
      let index = rules[1];
      let row = this.form.cuttingRaws[index];
      if ((!value || value <= 0) && !row.useWaste) {
        return callback(new Error("实际用量(匹数)必须大于0！"));
      }
      callback();
    };
    return {
      workFlow: null,
      nodeList: [],
      nodeActiveIdx: 0,
      sup_this: this,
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
        no: null,
        productId: null,
        equipmentId: null,
        deliveryDate: null,
        cuttingDate: null,
        sumWeavingQty: null,
        productQty: null,
        remark: null,
        unitId: null,
        finishQty: null,
        reportedQty: null,
        srcType: null,
        srcId: null,
        srcNo: null,

        productNum: null,
        productName: null,
        mainPic: null,
        equipmentNum: null,
        /** 工序信息Vo */
        cuttingRoutesVos: [],
        /** 工序信息数据 */
        cuttingRoutes: [],
        /** 工票信息 */
        cuttingTickets: [],
      },
      rules: {
        // no: [
        //   { required: true, message: "请输入款号", trigger: "blur" },
        // ],
        equipmentId: [
          { required: true, message: "请选择床号", trigger: "blur" },
        ],
        deliveryDate: [
          { required: true, message: "请选择交货日期", trigger: "blur" },
        ],
        cuttingDate: [
          { required: true, message: "请选择裁床日期", trigger: "blur" },
        ],
        sumQty: [
          { required: true, message: "请输入总数量", trigger: "blur" },
          { validator: checkSumQty, trigger: "blur" },
        ],
        count: [
          { required: true, message: "请输入票数", trigger: "blur" },
          { validator: checkCount, trigger: "blur" },
        ],
        realQty: [
          { required: true, message: "请输入实际用量(KG)", trigger: "blur" },
          { validator: checkRealQty, trigger: "blur" },
        ],
        realPiQty: [
          { required: true, message: "请输入实际用量(匹数)", trigger: "blur" },
          { validator: checkRealPiQty, trigger: "blur" },
        ],
      },
      activeTabName: "first",
      equipmentOptions: [],
      curCuttingTicket: {},
      /** 需要打印的条码 */
      tickets: [],
      prdParams: {},
      tagsOptions: []
    };
  },
  created() {
    this.init();
  },
  methods: {
    /** el-tab点击事件 */
    handleTabClick(tab, event) {
      const cutMainDiv = document.getElementById("cutMainDiv");
      const cutFirstCard = document.getElementById("cutFirstCard");
      const cutSecondCard = document.getElementById("cutSecondCard");
      const cutThirdCard = document.getElementById("cutThirdCard");
      const cutFourthCard = document.getElementById("cutFourthCard");

      switch (tab.name) {
        case "first":
          cutMainDiv.scrollTop = 0;
          break;
        case "second":
          cutMainDiv.scrollTop = cutFirstCard.offsetHeight + 10;
          break;
        case "third":
          cutMainDiv.scrollTop =
            cutFirstCard.offsetHeight + 10 + cutSecondCard.offsetHeight + 10;
          break;
        case "fourth":
          cutMainDiv.scrollTop =
            cutFirstCard.offsetHeight +
            10 +
            cutSecondCard.offsetHeight +
            10 +
            cutThirdCard.offsetHeight +
            10;
          break;
        default:
          break;
      }
    },
    /** 滚动事件 */
    scrollEvent(e) {
      const cutFirstCard = document.getElementById("cutFirstCard");
      const cutSecondCard = document.getElementById("cutSecondCard");
      const cutThirdCard = document.getElementById("cutThirdCard");
      const cutFourthCard = document.getElementById("cutFourthCard");

      let nowScrollTop = e.srcElement.scrollTop;
      if (nowScrollTop < cutFirstCard.offsetHeight + 10) {
        this.activeTabName = "first";
      }
      if (
        nowScrollTop >= cutFirstCard.offsetHeight + 10 &&
        nowScrollTop <
        cutFirstCard.offsetHeight + 10 + cutSecondCard.offsetHeight + 10
      ) {
        this.activeTabName = "second";
      }
      if (
        nowScrollTop >=
        cutFirstCard.offsetHeight + 10 + cutSecondCard.offsetHeight + 10 &&
        nowScrollTop <
        cutFirstCard.offsetHeight +
        10 +
        cutSecondCard.offsetHeight +
        10 +
        cutThirdCard.offsetHeight +
        10
      ) {
        this.activeTabName = "third";
      }
      if (
        nowScrollTop >=
        cutFirstCard.offsetHeight +
        10 +
        cutSecondCard.offsetHeight +
        10 +
        cutThirdCard.offsetHeight +
        10 &&
        nowScrollTop <
        cutFirstCard.offsetHeight +
        10 +
        cutSecondCard.offsetHeight +
        10 +
        cutThirdCard.offsetHeight +
        10 +
        cutFourthCard.offsetHeight +
        10
      ) {
        this.activeTabName = "fourth";
      }
    },
    /** 确定事件 */
    confirmEvent() {
      if (this.dialogStatus == "add") {
        this.doSave();
      } else {
        this.doEidt();
      }
    },
    showView(val) {
      this.loading = false;
      if (!!val) {
        this.form.billStatus = val.billStatus;
        this.form.id = val.id;
      }

      this.getDetail(this.form.id);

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
      this.loading = true;
      unAudit(this.form.id)
        .then((res) => {
          this.loading = false;

          this.$notify({
            title: "提交成功",
            type: "success",
            duration: 2500,
          });

          this.getDetail(this.form.id);
        })
        .catch((err) => {
          this.loading = false;
          // this.$message.warning("反审核异常：" + err);
          console.log("🚀 ~ file: list.vue:1370 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["prdCuttingList"],
          });
        });
    },
    doSubmit() {
      if (!this.workFlow) {
        this.loading = true;
        submit(this.form.id)
          .then((res) => {
            this.loading = false;

            this.form.billStatus = res.data.billStatus;
            this.form.id = res.data.id;

            this.$notify({
              title: "提交成功",
              type: "success",
              duration: 2500,
            });

            this.getDetail(this.form.id);
          })
          .catch((err) => {
            this.loading = false;
            // this.$message.warning("提交异常：" + err);
            console.log("🚀 ~ file: dialog.vue:1376 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["prdCuttingList"],
            });
          });
      } else {
        this.loading = true;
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
    /** 修改事件 */
    toEdit() {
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
    /** 初始化事件 */
    init() {
      this.resetForm();
      this.listEquipments();
      if (this.dialogStatus == "edit") {
        this.form.updateTime = getNowTimeLineStr();
        this.form.updaterId = this.$store.getters.userObj.id;
        this.form.updater = this.$store.getters.userObj.nickname;
      }

      if (!!this.id && this.id != "") {
        this.form.id = this.id;
        this.getDetail(this.form.id);
      }
      if (!!this.srcId && this.srcId != "") {
        this.form.srcId = this.srcId;
        if (!!this.tags) {
          let tagArr = [...this.tags.split(",")]
          this.handleGetTag(tagArr).then(res => {
            this.form.remark = res.data
            console.log("🚀 ~ this.handleGetTag ~ data:", res)
          })
        }
        this.getSrcData(this.form.srcId);
      }
      this.getSetting()
    },
    handleGetTag(tagArr) {
      return new Promise((resolve, reject) => {
        listByIds(tagArr).then((res) => {
          resolve(res)
        }).catch(err => {
          reject(err)
        })
      })
    },
    /** 查询床号 */
    listEquipments() {
      listEquipments().then((res) => {
        this.equipmentOptions = res.data;
      });
    },
    /** 获取详情 */
    getDetail(id) {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      this.loading = true;
      detail(id)
        .then((res) => {
          this.form = res.data;
          this.$set(this.form, "cuttingRoutesVos", []);
          /** 工序信息 */
          let cuttingRoutesVo = {
            qtyTitle: "数量",
          };
          this.form.cuttingRoutes.forEach((t) => {
            t.uniqueKey = t.id;
            this.$set(cuttingRoutesVo, t.uniqueKey, t.qty);
          });
          this.form.cuttingRoutesVos.push(cuttingRoutesVo);
          this.curCuttingTicket = this.form.cuttingTickets[0];

          getWorkFlowByTableId("8730c605cba8483388ecea960353c5d2", "外部表单")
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
        })
        .finally(() => {
          this.loading = false;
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
      getSrcData(srcId)
        .then((res) => {
          this.form.srcId = res.data.id;
          this.form.srcType = res.data.billType;
          this.form.srcNo = res.data.no;

          this.form.deliveryDate = res.data.deliveryDate
          this.form.cuttingDate = parseDate(new Date())

          this.form.productId = res.data.productId;
          this.form.productNum = res.data.productNum;
          this.form.productName = res.data.productName;
          this.form.mainPic = res.data.mainPic;
          this.form.unitId = res.data.unitId;
          /** 工序数据 */
          this.form.cuttingRoutes = res.data.cuttingRoutes;
          /** 工序信息 */
          let cuttingRoutesVo = {
            qtyTitle: "数量",
          };
          this.form.cuttingRoutes.forEach((t) => {
            this.$set(cuttingRoutesVo, t.uniqueKey, t.qty);
          });
          this.form.cuttingRoutesVos.push(cuttingRoutesVo);
          /** 工票信息 */
          this.form.cuttingTickets = res.data.cuttingTickets;
          /** 原材料信息 */
          this.form.cuttingRaws = res.data.cuttingRaws;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 跳转列表事件 */
    toList() {
      const view = this.$route;
      this.$store
        .dispatch("tagsView/delView", view)
        .then(({ visitedViews }) => {
          const listFullPath =
            this.$route.fullPath.substring(
              0,
              this.$route.fullPath.lastIndexOf("/") + 1
            ) + "list";
          this.$router.push({
            path: listFullPath,
          });
        });
    },
    /** 保存事件 */
    doSave() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          let errorRow = []
          this.form.cuttingTickets.forEach((cuttingTicket, index) => {
            const sum = cuttingTicket.cuttingTicketItems
              .map(t => t.saveQty)
              .reduce((accumulator, currentValue) => this.$accAdd(accumulator, currentValue), 0);
            if (sum != cuttingTicket.sumQty) {
              errorRow.push(index + 1)
            }
          })
          if (errorRow.length > 0) {
            this.$notify.error(`第${errorRow.join(",")}行工票号总数不等于工票信息的总数，请修改！`)
            return
          }
          this.loading = true;
          add(this.form)
            .then((res) => {
              this.form = res.data;
              this.$notify.success("保存成功！");
              this.$store.dispatch("tagsView/refreshCachedView", {
                name: ["prdCuttingList"],
              });
              this.toDetail();
            })
            .finally(() => {
              this.loading = false;
            });
        }
      });
    },
    /** 修改事件 */
    doEidt() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          let errorRow = []
          this.form.cuttingTickets.forEach((cuttingTicket, index) => {
            const sum = cuttingTicket.cuttingTicketItems
              .map(t => t.saveQty)
              .reduce((accumulator, currentValue) => this.$accAdd(accumulator, currentValue), 0);
            if (sum != cuttingTicket.sumQty) {
              errorRow.push(index + 1)
            }
          })
          if (errorRow.length > 0) {
            this.$notify.error(`第${errorRow.join(",")}行工票号总数不等于工票信息的总数，请修改！`)
            return
          }
          this.loading = true;
          update(this.form)
            .then((res) => {
              this.$notify.success("修改成功！");
              this.$store.dispatch("tagsView/refreshCachedView", {
                name: ["prdCuttingList"],
              });
              this.toDetail();
            })
            .finally(() => {
              this.loading = false;
            });
        }
      });
    },
    /** 跳转查看界面 */
    toDetail() {
      this.toViewByPath(
        this.$route,
        "detail",
        { dialogStatus: "view", id: this.form.id },
        true
      );
    },
    /** 重置表单事件 */
    resetForm() {
      this.form = {
        id: null,
        no: null,
        productId: null,
        equipmentId: null,
        deliveryDate: null,
        cuttingDate: null,
        sumWeavingQty: null,
        productQty: null,
        remark: null,
        unitId: null,
        finishQty: null,
        reportedQty: null,

        productNum: null,
        productName: null,
        mainPic: null,
        equipmentNum: null,
        /** 工序信息Vo */
        cuttingRoutesVos: [],
        /** 工序信息数据 */
        cuttingRoutes: [],
        /** 工票信息 */
        cuttingTickets: [],
      }
      this.activeName = "first"
    },
    clickTicketEvent(row, column, cell, event) {
      this.curCuttingTicket = row;
    },
    /** 总数量和票数值更新事件 */
    sumQtyAndCountChangeEvent(currentValue, oldValue, row, type) {
      row.cuttingTicketItems.splice(0);
      let count = row.count;
      let sumQty = row.sumQty;
      if (count != 0) {
        let remainder = sumQty % count;
        if (remainder == 0) {
          row.eachQty = sumQty / count;
        } else {
          row.eachQty = (sumQty - remainder) / count;
        }
        for (let i = 0; i < count; i++) {
          row.cuttingTicketItems.push({
            seq: i + 1,
            ticketNo: null,
            qty: i == count - 1 ? row.eachQty + remainder : row.eachQty,
            saveQty: i == count - 1 ? row.eachQty + remainder : row.eachQty,
          });
        }
      }
      if (type == "count") {
        this.form.sumWeavingQty =
          this.form.sumWeavingQty + currentValue - oldValue;
      } else {
        this.form.productQty = this.form.productQty + currentValue - oldValue;
        this.form.cuttingRoutes.forEach((t) => {
          t.qty = this.form.productQty;
          this.form.cuttingRoutesVos.forEach(
            (a) => (a[t.uniqueKey] = this.form.productQty)
          );
        });
        this.form.cuttingRaws.forEach(raw => {
          if (raw.parentSkuId == row.skuId) {
            raw.theoryQty = new this.BigDecimal(raw.numerator)
              .accMul(currentValue)
              .accDiv(raw.denominator).val;
          }
        })
      }
    },
    /** 批量填充 */
    batchFillEvent({ row, $index }) {
      this.curCuttingTicket.cuttingTicketItems.forEach((item, index) => {
        if (index > $index) {
          item.saveQty = row.saveQty
        }
      })
    },
    /** 打印票菲事件 */
    printTicketNoEvent(row) {
      this.loading = true
      listTicketItemDetailByCuttingId(row.id).then((res) => {
        this.tickets = res.data
        this.$refs.printTicketNo.visible = true
      }).finally((err) => {
        this.loading = false
      });
    },
    /** 获取生产参数 */
    getSetting() {
      getSetting().then((res) => {
        this.prdParams = res.data
      }).catch((err) => {

      });
    },
    /** 删除票据信息 */
    removeTicketRow({ row, $index }) {
      this.$confirm("确认删除?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.form.cuttingTickets.splice($index, 1)
        for (let i = this.form.cuttingRaws.length - 1; i >= 0; i--) {
          let raw = this.form.cuttingRaws[i]
          if (raw.parentSkuId == row.skuId) {
            this.form.cuttingRaws.splice(i, 1)
          }
        }
      })
    },
    /** 使用废料值更新事件 */
    useWasteChangeEvent(val, { row, $index }) {
      if (val) {
        this.$refs.form.clearValidate([`cuttingRaws.${$index}.realQty`, `cuttingRaws.${$index}.realPiQty`])
        row.realQty = 0
        row.realPiQty = 0
      }
    }
  },
};
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}

.mainCls {
  height: 100%;
  overflow-y: scroll;
}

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

::v-deep .vxe-table--render-default .vxe-cell {
  white-space: pre-line;
  word-break: break-all;
  padding-left: 10px;
  padding-right: 10px;
  width: 96%;
  margin: 0 auto;
}

::v-deep .table-row .el-form-item__error {
  position: absolute !important;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  text-align: center;
  filter: alpha(Opacity=40);
  width: 100%;
  height: 26px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 21px;
  z-index: 0;
  pointer-events: none;
  text-indent: 15px;
  color: rgba(255, 73, 73, 0.6);
}

::v-deep .table-row .el-form-item {
  margin-bottom: 0;
}

.clear-bg {
  z-index: 1;
}

::v-deep .clear-bg .el-input__inner {
  background-color: transparent;
}
</style>
