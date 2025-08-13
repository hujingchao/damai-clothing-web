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
        <el-button type="primary" size="mini" @click="refreshFunc" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.billStatus == 2 && !isApprove">刷新</el-button>

        <el-button type="success" size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && form.billStatus == 1 && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton" @click="approvalFunc">审批</el-button>
        <el-button type="primary" plain size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && !!isApprove && !!workFlow" @click="toApproving">列表</el-button>

        <span style="margin-left: 20px; font-size: 15px; font-weight: 600; color: #F56C6C;" v-if="form.billType == '生产订单'">单据类型：生产订单</span>
        <span style="margin-left: 20px; font-size: 15px; font-weight: 600; color: #67C23A;" v-if="form.billType == '计划单'">单据类型：计划单</span>
      </template>
    </vxe-toolbar>

    <el-form :model="form" :rules="rules" ref="form" label-width="100px" style="height: 80vh; margin-top: 4px;">
      <div style="height: 100%; width: 100%; display: flex; justify-content: flex-start;">
        <el-tabs tab-position="left" style="height: 100%;" v-model="activeTabName" @tab-click="handleTabClick">
          <el-tab-pane label="基本信息" name="first"></el-tab-pane>
          <el-tab-pane label="规格详情" name="second"></el-tab-pane>
          <el-tab-pane label="生产工序" name="third"></el-tab-pane>
          <el-tab-pane label="其他成本" name="fourth"></el-tab-pane>
          <el-tab-pane label="辅料详情" name="fifth"></el-tab-pane>
          <el-tab-pane label="原料详情" name="sixth"></el-tab-pane>
          <el-tab-pane label="二次工艺" name="seventh"></el-tab-pane>
          <el-tab-pane label="工艺要求" name="eighth"></el-tab-pane>
          <el-tab-pane label="备注信息" name="ninth"></el-tab-pane>
          <el-tab-pane label="图片详情" name="tenth"></el-tab-pane>
          <el-tab-pane label="文件详情" name="eleventh"></el-tab-pane>
          <el-tab-pane label="其他信息" name="twelfthCard"></el-tab-pane>
        </el-tabs>

        <div style="width: 100%; margin-left: 20px;" class="mainCls" id="mainDiv" @scroll="scrollEvent">
          <el-card id="firstCard">
            <div slot="header" class="clearfix">
              <span>基本信息</span>
            </div>

            <!-- <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="关联订单" prop="prdMoLinkId">
                  <el-input v-model="form.prdMoLinkId" placeholder="请选择销售订单" style="width: 300px; margin-right: 10px;" disabled />
                  <el-button size="medium" type="success" :loading="loading">选择</el-button>
                  <el-button size="medium" type="primary" :loading="loading">批次</el-button>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="关联采购" prop="purPurchaseOrderLinkId">
                  <el-input v-model="form.purPurchaseOrderLinkId" placeholder="请选择采购订单" style="width: 300px; margin-right: 10px;" disabled />
                  <el-button size="medium" type="success" :loading="loading">选择</el-button>
                </el-form-item>
              </el-col>
            </el-row> -->

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="单据类型" prop="billType">
                  <el-select v-model="form.billType" style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in billTypeOptions" :key="item.value" :label="item.label" :value="item.value">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="交货日期" prop="deliveryDate">
                  <el-date-picker align="right" type="date" :picker-options="pickerOptions" v-model="form.deliveryDate" placeholder="请选择交货日期" style="width: 300px;" value-format="yyyy-MM-dd" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="大货款号" prop="productId">
                  <el-select v-model="form.productId" placeholder="请选择大货款号" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'" @focus="handleGetMtrlNum" @change="productChg">
                    <el-option v-for="item in mtrlNumOptions" :key="item.id" :label="`${item.number}  ${item.name}`" :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单号" prop="no">
                  <el-input v-model="form.no" placeholder="请输入单号" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="预计开工时间" prop="preBeginDate">
                  <el-date-picker align="right" type="date" :picker-options="pickerOptions" v-model="form.preBeginDate" placeholder="请选择预计开工时间" style="width: 300px;" value-format="yyyy-MM-dd" @change="preDateChg" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="预计完工时间" prop="preEndDate">
                  <el-date-picker align="right" type="date" :picker-options="pickerOptions" v-model="form.preEndDate" placeholder="请选择预计完工时间" style="width: 300px;" value-format="yyyy-MM-dd" @change="preDateChg" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="跟单员" prop="followerId">
                  <el-select v-model="form.followerId" placeholder="请选择跟单员" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="负责人" prop="leaderId">
                  <el-select v-model="form.leaderId" placeholder="请选择负责人" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in staffOptions" :key="item.id" :label="item.label" :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="标签" prop="tags">
                  <el-select ref="template" v-model="form.tagList" placeholder="请选择标签" filterable multiple style="width: 300px;" @visible-change="(v) => visibleChange(v, 'template')" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in tagsOptions" :key="item.id" :label="item.name" :value="item.id">
                      <span style="float: left" class="span-style">{{ item.name }}</span>
                      <span style="float: right" class="span-style-delete" @click.stop="deleteItem(item)"><i class="el-icon-delete" /></span>
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="图册" prop="number">
                  <el-upload :action="uploadAction" :headers="headers" list-type="picture-card" :auto-upload="true" accept="image/jpg,image/jpeg,image/png" :file-list="fileList" :before-upload="handleBeforeUpload" :on-success="handleOnSuccess" :disabled="dialogStatus == 'view'">
                    <i slot="default" class="el-icon-plus"></i>
                    <div slot="file" slot-scope="{ file }">
                      <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                      <span class="el-upload-list__item-actions">
                        <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                          <i class="el-icon-zoom-in"></i>
                        </span>
                        <span class="el-upload-list__item-delete" @click="handleDownload(file)">
                          <i class="el-icon-download"></i>
                        </span>
                        <span class="el-upload-list__item-delete" @click="handleRemove(file)" v-if="dialogStatus != 'view'">
                          <i class="el-icon-delete"></i>
                        </span>
                      </span>
                    </div>
                    <div slot="tip" class="el-upload__tip">只能上传jpg/jpeg/png文件，且不超过50M</div>
                  </el-upload>
                </el-form-item>
                <el-dialog :visible.sync="dialogVisible" :append-to-body="true">
                  <img width="100%" :src="dialogImageUrl" alt="">
                </el-dialog>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="secondCard" style="margin-top: 10px;">

            <div slot="header" class="clearfix">
              <span>规格详情<span style="color:red">(注意事项：不填写颜色，不进行)</span></span>
            </div>

            <specifications ref="specifications" :dialogStatus="dialogStatus" :sup_this="sup_this" @setRawsFin="setRawsFin" @setAuxsFin="setAuxsFin" @addPics="addPics" @delPics="delPics" />
          </el-card>

          <el-card id="thirdCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>生产工序</span>
            </div>

            <processes ref="processes" :dialogStatus="dialogStatus" />
          </el-card>

          <el-card id="fourthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>其他成本</span>
            </div>

            <otherCosts ref="otherCosts" :dialogStatus="dialogStatus" />
          </el-card>

          <!-- <el-card id="fifthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>成品尺寸</span>
            </div>

            <finishedSize ref="finishedSize" :dialogStatus="dialogStatus" />
          </el-card> -->

          <el-card id="fifthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>辅料详情</span>
            </div>

            <auxMtrl ref="auxMtrl" :dialogStatus="dialogStatus" :billStatus="form.billStatus" :sumQty="sumQty" />
          </el-card>

          <el-card id="sixthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>原料详情</span>
            </div>

            <material ref="material" :dialogStatus="dialogStatus" :billStatus="form.billStatus" />
          </el-card>

          <el-card id="seventhCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>二次工艺</span>
            </div>

            <secondaryProcess ref="secondaryProcess" :dialogStatus="dialogStatus" />
          </el-card>

          <el-card id="eighthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>工艺要求</span>
            </div>

            <EditorBar ref="EditorBar" :desc="form.techRequire" :isClear="isClear" @change="(val)=>form.techRequire = val" :readOnly="dialogStatus == 'view'"></EditorBar>
          </el-card>

          <el-card id="ninthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>备注信息</span>
            </div>

            <el-input type="textarea" :autosize="{ minRows: 6}" placeholder="请输入内容" v-model="form.remark" :disabled="dialogStatus == 'view'">
            </el-input>
          </el-card>

          <el-card id="tenthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>图片详情</span>
            </div>

            <el-upload :action="uploadAction" :headers="headers" list-type="picture-card" :auto-upload="true" accept="image/jpg,image/jpeg,image/png" :file-list="fileList" :before-upload="handleBeforeUpload" :on-success="handleOnSuccess" :disabled="dialogStatus == 'view'">
              <i slot="default" class="el-icon-plus"></i>
              <div slot="file" slot-scope="{ file }">
                <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                <span class="el-upload-list__item-actions">
                  <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                    <i class="el-icon-zoom-in"></i>
                  </span>
                  <span class="el-upload-list__item-delete" @click="handleDownload(file)">
                    <i class="el-icon-download"></i>
                  </span>
                  <span class="el-upload-list__item-delete" @click="handleRemove(file)" v-if="dialogStatus != 'view'">
                    <i class="el-icon-delete"></i>
                  </span>
                </span>
              </div>
              <div slot="tip" class="el-upload__tip">只能上传jpg/jpeg/png文件，且单个图片不超过50M</div>
            </el-upload>
          </el-card>

          <el-card id="eleventhCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>文件详情</span>
            </div>
            <el-upload :action="uploadAction" :headers="headers" :auto-upload="true" :file-list="fileList2" :show-file-list="false" :before-upload="handleBeforeUpload2" :on-success="handleOnSuccess2" :disabled="dialogStatus == 'view'">
              <el-button size="mini" type="primary" v-if="dialogStatus != 'view'">点击上传</el-button>
              <div slot="tip" class="el-upload__tip">单个文件不超过100M</div>
            </el-upload>

            <div style="margin-top: 10px;" v-if="!!fileList2 && fileList2.length > 0">
              <vxe-table border show-overflow size="mini" keep-source :data="fileList2" resizable tooltip-effect="dark" :max-height="500">
                <vxe-table-column type="seq" title="序号" align="center" width="80" key="10" />
                <vxe-table-column field="name" title="文件名" align="center" key="20" />
                <vxe-table-column title="操作" align="center" width="200" key="30">
                  <template slot-scope="scope">
                    <el-button size="mini" type="text" @click="handlePictureCardPreview(scope.row.response.data)" v-if="!!scope.row.response.data.fileType && (scope.row.response.data.fileType == '.png' || scope.row.response.data.fileType == '.jpg' || scope.row.response.data.fileType == '.jpeg')">查看图片</el-button>
                    <el-button size="mini" type="text" @click="handleDownload2(scope.row)">下载</el-button>
                    <el-button size="mini" type="text" @click="handleRemove2(scope.row)" v-if="dialogStatus != 'view'">删除</el-button>
                  </template>
                </vxe-table-column>
              </vxe-table>
            </div>
          </el-card>

          <el-card id="twelfthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>其他信息</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="创建人" prop="creator">
                  <el-input v-model="form.creator" style="width: 300px;" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建时间" prop="createTime">
                  <el-input v-model="form.createTime" style="width: 300px;" disabled />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="修改人" prop="updater">
                  <el-input v-model="form.updater" style="width: 300px;" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="修改时间" prop="updateTime">
                  <el-input v-model="form.updateTime" style="width: 300px;" disabled />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="审核人" prop="auditor">
                  <el-input v-model="form.auditor" style="width: 300px;" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="审核时间" prop="auditTime">
                  <el-input v-model="form.auditTime" style="width: 300px;" disabled />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>
        </div>
      </div>
    </el-form>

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
} from "@/api/prd/prdMo";
import checkPermission from "@/utils/permission";
import { getNumStr, getNowTimeLineStr, guid, trimString } from "@/api/guid";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getProcessChain,
} from "@/api/workflow/flowable";
import { getAllUsers } from "@/api/system/user";
import { mapGetters } from "vuex";
import { getToken } from "@/utils/auth";
import {
  list,
  listColor,
  listSpecification,
  detail as materialDetail,
  listMtrlNum,
  detailMtrlNum,
} from "@/api/basedata/material";
import {
  add as addTag,
  del as delTag,
  list as listTag,
} from "@/api/basedata/tag";
import axios from "axios";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";

export default {
  name: "prdMoDialog",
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
    EditorBar: () => import("@/components/wangEnduit/index.vue"),
    specifications: () => import("./components/specifications"),
    processes: () => import("./components/processes"),
    otherCosts: () => import("./components/otherCosts"),
    finishedSize: () => import("./components/finishedSize"),
    material: () => import("./components/material"),
    auxMtrl: () => import("./components/auxMtrl"),
    secondaryProcess: () => import("./components/secondaryProcess"),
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
      workFlow: null,
      nodeList: [],
      nodeActiveIdx: 0,
      sup_this: this,
      loadingSubmit: false,
      isClear: false,
      loading: false,
      dialogVisible: false,
      dialogImageUrl: "",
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
      orgiProductId: null,
      form: {
        id: null,
        // no: getNumStr("MO"),
        no: null,
        prdMoLinkId: null,
        prdMoLinkNo: null,
        purPurchaseOrderLinkId: null,
        purPurchaseOrderLinkNo: null,
        billType: null,
        deliveryDate: null,
        productId: null,
        productNum: null,
        productName: null,
        preBeginDate: null,
        preEndDate: null,
        followerId: null,
        follower: null,
        leaderId: null,
        leader: null,
        tags: null,
        tagList: [],
        techRequire: null,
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
        moSpecs: [],
        moColorSpecMaps: [],
        moProcesses: [],
        moOtherCostLabels: [],
        moOtherCostMaps: [],
        moFinSizeLabels: [],
        moFinSizeMaps: [],
        moMaterialDetails: [],
        moSecondaryProcesses: [],
        attachImgs: [],
        attachFiles: [],
      },
      rules: {
        productId: [
          {
            required: true,
            message: "大货款号必选",
          },
        ],
      },
      activeTabName: "first",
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
      tagsOptions: [],
      fileList: [],
      fileList2: [],
      uploadAction:
        process.env.VUE_APP_BASE_API + "/api.admin/v1/picture/tools/pictures",
      headers: { authorization: getToken() },
      //todo
      mtrlNumOptions: [],
      sumQty: 0,
    };
  },
  created() {},
  watch: {},
  mounted() {
    this.init();
  },
  methods: {
    refreshFunc() {
      this.getDetail();
    },
    delPics(attaches) {
      if (!!attaches && attaches.length > 0) {
        let attachIds = attaches.map((r) => {
          return r.id;
        });
        this.fileList = this.fileList.filter((r) => {
          return attachIds.indexOf(r.mtrlAttachId) < 0;
        });
      }
    },
    addPics(attaches) {
      if (!!attaches && attaches.length > 0) {
        attaches.map((r) => {
          var item = {
            index: guid(),
            name: r.sysFile.fileName,
            percentage: 100,
            response: {
              code: "00000",
              data: r.sysFile,
              msg: "一切ok",
            },
            size: Number(r.sysFile.size),
            status: "success",
            url: r.sysFile.url,
            mtrlAttachId: r.id,
          };
          item.id = null;
          this.fileList.push(item);
        });
      }
    },
    setRawsFin(datas) {
      if (!!datas && datas.length > 0) {
        this.$refs.material.materialData = datas;
      } else {
        this.$refs.material.materialData = [];
      }
    },
    setAuxsFin(sumQty) {
      this.sumQty = sumQty;

      let auxDatas =
        this.$refs.auxMtrl.$refs.materialTable.getTableData().fullData;
      if (!!auxDatas && auxDatas.length > 0) {
        auxDatas.map((r) => {
          let denominator = !isNaN(Number(r.denominator))
            ? Number(r.denominator)
            : 0;
          if (denominator > 0) {
            let numerator = !isNaN(Number(r.numerator))
              ? Number(r.numerator)
              : 0;
            r.theoryQty = (
              (sumQty * numerator) /
              Number(r.denominator)
            ).toFixed(3);
          } else {
            r.theoryQty = 0;
          }
        });

        this.$refs.auxMtrl.materialData = auxDatas;
      }
    },
    setFormData(data) {
      // 工序
      this.$refs.processes.tableData = [];
      if (!!data.routes && data.routes.length > 0) {
        data.routes.map((r) => {
          var item = {
            index: guid(),
            id: null,
            no: r.no,
            procedureId: r.procedureId,
            procedureNumber: r.bdProcedure.number,
            procedureName: r.bdProcedure.name,
            procedureRemark: r.bdProcedure.remark,
            price: r.price,
            departmentId: null,
            remark: null,
          };
          this.$refs.processes.tableData.push(item);
        });
      }

      // 辅料
      this.$refs.auxMtrl.materialData = [];
      if (!!data.auxes && data.auxes.length > 0) {
        data.auxes.map((r) => {
          var item = {
            index: guid(),
            auxMaterialId: r.auxMaterial.id,
            ...r,
            colorOptions: [],
            specificationOptions: [],
            theoryQty: null,
            surplusTheoryQty: null,
            reserveQty: null,
          };
          item.id = null;

          listColor({
            id: item.auxMaterialId,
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
            id: item.auxMaterialId,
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

          this.$refs.auxMtrl.getReserveQty(item);

          this.$refs.auxMtrl.materialData.push(item);
        });
      }
    },
    detailMtrlNum(params) {
      this.loadingSubmit = true;

      detailMtrlNum(params)
        .then((res) => {
          if (!!res && !!res.data) {
            this.setFormData(res.data);
          }
        })
        .finally(() => {
          this.loadingSubmit = false;
        });
    },
    productChg() {
      if (this.orgiProductId != this.form.productId) {
        this.orgiProductId = this.form.productId;

        this.$refs.specifications.specsData = [];
        this.$refs.specifications.insertEvent();

        this.fileList = [];
        this.form.attachImgs = [];

        let params = {
          id: this.form.productId,
        };
        this.detailMtrlNum(params);
      }
    },
    handleGetMtrlNum() {
      this.mtrlNumOptions = [];
      listMtrlNum().then((res) => {
        if (!!res && !!res.data) {
          res.data.map((r) => {
            this.mtrlNumOptions.push(r);
          });
        }
      });
    },
    handleGetStaff() {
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
    handleGetTag() {
      this.tagsOptions = [];
      listTag().then((res) => {
        if (!!res) {
          res.data.map((r) => {
            this.tagsOptions.push({
              id: r.id,
              name: r.name,
            });
          });
        }
      });
    },
    preDateChg() {
      if (!!this.form.preBeginDate && !!this.form.preEndDate) {
        if (new Date(this.form.preBeginDate) > new Date(this.form.preEndDate)) {
          this.$message.warning("预计完工时间 不能早于 预计开工时间");

          this.form.preEndDate = null;
        }
      }
    },
    // 下拉时显示底下的新增按钮
    visibleChange(visible, refName) {
      if (visible) {
        const ref = this.$refs[refName];
        let tag = ref.$refs.popper;
        if (tag.$el) tag = tag.$el;
        if (
          !Array.from(tag.children).some(
            (v) => v.className === "el-template-menu__list"
          )
        ) {
          const el = document.createElement("ul");
          el.className = "el-template-menu__list";
          el.style =
            "border-top:2px solid rgb(219 225 241); padding:0; color:rgb(64 158 255);font-size: 13px";
          el.innerHTML = `<li class="el-cascader-node text-center" style="height:36px;line-height: 40px;margin-left: 0px;">
            <span class="el-cascader-node__label"><i class="font-blue el-icon-plus"></i> 新增标签</span>
            </li>`;
          tag.appendChild(el);
          // 新增按钮点击事件
          el.onclick = () => {
            this.addItem(null);
          };
        }
      }
    },
    deleteItem(item) {
      this.$confirm("确定要删除标签 ' " + item.name + " ' 吗？", "删除", {
        type: "warning",
      })
        .then(() => {
          // 本地静态删除
          delTag(item.id)
            .then((res) => {
              console.log("🚀 ~ .then ~ res:", res);
              if (!!res) {
                this.tagsOptions = this.tagsOptions.filter(
                  (e) => e.name != item.name
                );
                this.form.tagList = this.form.tagList.filter((r) => {
                  return r != item.id;
                });
              }
            })
            .catch((err) => {
              // this.$message.warning("删除标签异常：" + err);
              return;
            });
        })
        .catch(() => {});
    },
    // 添加标签
    addItem(val) {
      // 新增
      this.$prompt(this.$t("请输入新的标签信息"), "提示", {
        confirmButtonText: this.$t("确认"),
        cancelButtonText: this.$t("取消"),
      }).then(async ({ value }) => {
        // 提交内容为空时提示
        if (!value || value == "") {
          this.$message({
            type: "error",
            message: "标签信息不能为空!",
          });
        } else {
          // 本地静态新增，正常使用可以调接口新增
          addTag({
            name: value,
          })
            .then((res) => {
              if (!!res && !!res.data) {
                console.log("🚀 ~ .then ~ res.data:", res.data)
                let obj = {
                  id: res.data.id,
                  name: res.data.name,
                };
                this.tagsOptions.push(obj);
                console.log("🚀 ~ .then ~ this.tagsOptions:", this.tagsOptions)
                this.$forceUpdate()
              } else {
                this.$message.warning("新增标签失败");
                return;
              }
            })
            .catch((err) => {
              // this.$message.warning("新增标签异常：" + err);
              return;
            });
        }
      });
    },

    handleDownload2(row) {
      let file = row.response.data;
      console.log("🚀 ~ handleDownload2 ~ file:", file);
      if (
        !!file.filetype &&
        (file.filetype != ".png" ||
          file.filetype != ".jpg" ||
          file.filetype == ".jpeg")
      ) {
        let pic = {
          url: file.url,
          name: file.fileName,
        };
        this.handleDownload(pic);
      } else {
        axios
          .get(file.url, { responseType: "blob" })
          .then((response) => {
            const blob = new Blob([response.data]);
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = file.fileName;
            link.click();
            URL.revokeObjectURL(link.href);
          })
          .catch(console.error);
      }
    },
    handleRemove2(file) {
      let index = 0;
      this.fileList2.some((item) => {
        if (file.uid === item.uid) {
          this.fileList2.splice(index, 1);
          return true;
        }
        index++;
      });
    },
    handleOnSuccess2(response, file, fileList) {
      if (!!response && response.code == "00000") {
        this.fileList2.push(file);
      }
    },
    handleBeforeUpload2(file) {
      let _this = this;
      const is100M = file.size / 1024 / 1024 < 100; // 限制小于50M
      if (!is100M) {
        _this.$message.error("文件大小不可超过100MB！");
      }

      return is100M;
    },

    handleDownload(file) {
      let image = new Image();
      image.setAttribute("crossOrigin", "anonymous");
      image.src = file.url;
      image.onload = () => {
        let canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        let ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0, image.width, image.height);
        canvas.toBlob((blob) => {
          let href = URL.createObjectURL(blob);
          let Link = document.createElement("a");
          Link.download = file.name;
          Link.href = href;
          Link.click();
          Link.remove();
          // 用完释放URL对象
          URL.revokeObjectURL(href);
        });
      };
    },
    handleRemove(file) {
      let index = 0;
      this.fileList.some((item) => {
        if (file.uid === item.uid) {
          this.fileList.splice(index, 1);
          return true;
        }
        index++;
      });
    },
    handlePictureCardPreview(file) {
      console.log("🚀 ~ handlePictureCardPreview ~ file:", file);
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    handleOnSuccess(response, file, fileList) {
      if (!!response && response.code == "00000") {
        this.fileList.push(file);
      }
    },
    handleBeforeUpload(file) {
      let _this = this;
      const is50M = file.size / 1024 / 1024 < 50; // 限制小于50M
      if (!is50M) {
        _this.$message.error("图片大小不可超过50MB！");
      }

      // 拿到文件后缀名
      const fileType = file.name.substring(file.name.lastIndexOf(".") + 1);
      console.log("fileType", fileType);
      // 当然拉我的需求是只需要图片和pdf，大家有需要可以在此处扩展
      const isJpg = fileType === "jpg";
      const isPng = fileType === "png";
      const isJpeg = fileType === "jpeg";
      // 根据后缀名判断文件类型
      if (!isJpg && !isPng && !isJpeg) {
        _this.$message.error("只能上传图片格式的文件！");
      }

      return (isJpg || isPng || isJpeg) && is50M;
    },
    handleTabClick(tab, event) {
      const mainDiv = document.getElementById("mainDiv");
      const firstCard = document.getElementById("firstCard");
      const secondCard = document.getElementById("secondCard");
      const thirdCard = document.getElementById("thirdCard");
      const fourthCard = document.getElementById("fourthCard");
      const fifthCard = document.getElementById("fifthCard");
      const sixthCard = document.getElementById("sixthCard");
      const seventhCard = document.getElementById("seventhCard");
      const eighthCard = document.getElementById("eighthCard");
      const ninthCard = document.getElementById("ninthCard");
      const tenthCard = document.getElementById("tenthCard");
      const twelfthCard = document.getElementById("twelfthCard");

      console.info("🚀 ~ file: method: line: -----", tab.name);
      switch (tab.name) {
        case "first":
          mainDiv.scrollTop = 0;
          break;
        case "second":
          mainDiv.scrollTop = firstCard.offsetHeight + 10;
          break;
        case "third":
          mainDiv.scrollTop =
            firstCard.offsetHeight + 10 + secondCard.offsetHeight + 10;
          break;
        case "fourth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10;
          break;
        case "fifth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10;
          break;
        case "sixth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10;
          break;
        case "seventh":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10;
          break;
        case "eighth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10;
          break;
        case "ninth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10;
          break;
        case "tenth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10;
          break;
        case "eleventh":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10;
          break;
        case "twelfthCard":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10 +
            eleventhCard.offsetHeight +
            10;
          break;
        default:
          break;
      }
    },
    scrollEvent(e) {
      const firstCard = document.getElementById("firstCard");
      const secondCard = document.getElementById("secondCard");
      const thirdCard = document.getElementById("thirdCard");
      const fourthCard = document.getElementById("fourthCard");
      const fifthCard = document.getElementById("fifthCard");
      const sixthCard = document.getElementById("sixthCard");
      const seventhCard = document.getElementById("seventhCard");
      const eighthCard = document.getElementById("eighthCard");
      const ninthCard = document.getElementById("ninthCard");
      const tenthCard = document.getElementById("tenthCard");
      const eleventhCard = document.getElementById("eleventhCard");
      const twelfthCard = document.getElementById("twelfthCard");

      let nowScrollTop = e.srcElement.scrollTop;
      if (nowScrollTop < firstCard.offsetHeight + 10) {
        this.activeTabName = "first";
      }
      if (
        nowScrollTop >= firstCard.offsetHeight + 10 &&
        nowScrollTop <
          firstCard.offsetHeight + 10 + secondCard.offsetHeight + 10
      ) {
        this.activeTabName = "second";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight + 10 + secondCard.offsetHeight + 10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10
      ) {
        this.activeTabName = "third";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "fourth";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "fifth";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "sixth";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10
      ) {
        this.activeTabName = "seventh";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "eighth";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "ninth";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "tenthCard";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10 +
            eleventhCard.offsetHeight +
            10
      ) {
        this.activeTabName = "eleventhCard";
      }
      if (
        nowScrollTop >=
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10 +
            eleventhCard.offsetHeight +
            10 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            10 +
            fifthCard.offsetHeight +
            10 +
            sixthCard.offsetHeight +
            10 +
            seventhCard.offsetHeight +
            10 +
            eighthCard.offsetHeight +
            10 +
            ninthCard.offsetHeight +
            10 +
            tenthCard.offsetHeight +
            10 +
            eleventhCard.offsetHeight +
            10 +
            twelfthCard.offsetHeight +
            10
      ) {
        this.activeTabName = "twelfthCard";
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
          console.log("🚀 ~ file: list.vue:1370 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["prdMoList"],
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
            console.log("🚀 ~ file: dialog.vue:1479 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["prdMoList"],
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

      this.handleGetStaff();
      this.handleGetTag();
      this.handleGetMtrlNum();

      if (this.dialogStatus == "add") {
        if (!!this.billType && this.billType != "") {
          this.form.billType = this.billType;
        }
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
    },
    getDetail() {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      detail(this.form.id)
        .then((res) => {
          if (!!res) {
            this.form = res.data;

            var uniqueId = Math.floor(Math.random() * 10000) + 1;

            // 规格详情
            this.$refs.specifications.specsData = this.form.moColorSpecDatas;

            // 生产工序
            this.$refs.processes.tableData = this.form.moProcesses;

            // 其他成本
            let costsColumn = [];
            if (!!this.form.moOtherCostLabels) {
              this.form.moOtherCostLabels.map((r) => {
                costsColumn.push({
                  field: "customcosts_" + r,
                  key: uniqueId,
                  title: r,
                });

                uniqueId += 1;
              });
            }
            this.$refs.otherCosts.costsColumn = costsColumn;
            this.$refs.otherCosts.costsData = this.form.moOtherCostMaps;
            if (
              !this.$refs.otherCosts.costsData ||
              this.$refs.otherCosts.costsData.length <= 0
            ) {
              this.$refs.otherCosts.costsData = [
                {
                  price: "金额",
                },
              ];
            }

            // // 成品尺寸
            // let finishedSizeColumn = [];
            // if (!!this.form.moFinSizeLabels) {
            //   this.form.moFinSizeLabels.map((r) => {
            //     finishedSizeColumn.push({
            //       field: "customSpecs_" + r,
            //       key: uniqueId,
            //       title: r,
            //     });

            //     uniqueId += 1;
            //   });
            // }
            // this.$refs.finishedSize.finishedSizeColumn = finishedSizeColumn;
            // this.$refs.finishedSize.finishedSizeData = this.form.moFinSizeMaps;

            // 辅料详情
            this.$refs.auxMtrl.materialData = this.form.moMaterialAuxs;
            if (!!this.$refs.auxMtrl.materialData) {
              this.$refs.auxMtrl.materialData.map((t) => {
                let colorOptions = [];
                listColor({
                  id: t.auxMaterial.id,
                })
                  .then((res) => {
                    if (!!res && !!res.data) {
                      res.data.map((r) => {
                        colorOptions.push({
                          label: !!r.color ? r.color : " ",
                          value: r.id,
                        });
                      });
                    }
                  })
                  .finally(() => {
                    this.$set(t, "colorOptions", colorOptions);
                  });

                let specificationOptions = [];
                listSpecification({
                  id: t.auxMaterial.id,
                })
                  .then((res) => {
                    if (!!res && !!res.data) {
                      res.data.map((r) => {
                        specificationOptions.push({
                          label: !!r.specification ? r.specification : " ",
                          value: r.id,
                        });
                      });
                    }
                  })
                  .finally(() => {
                    this.$set(t, "specificationOptions", specificationOptions);
                  });
              });
            }

            // 原料详情
            this.$refs.material.materialData = this.form.moMaterialDetails;

            // 二次工艺
            this.$refs.secondaryProcess.tableData =
              this.form.moSecondaryProcesses;

            // 图片详情
            this.fileList = [];
            if (!!this.form.attachImgs && this.form.attachImgs.length > 0) {
              this.form.attachImgs.map((r) => {
                var item = {
                  index: guid(),
                  name: r.sysFile.fileName,
                  percentage: 100,
                  response: {
                    code: "00000",
                    data: r.sysFile,
                    msg: "一切ok",
                  },
                  size: Number(r.sysFile.size),
                  status: "success",
                  url: r.sysFile.url,
                };
                item.id = null;
                this.fileList.push(item);
              });
            }

            // 文件详情
            this.fileList2 = [];
            if (!!this.form.attachFiles && this.form.attachFiles.length > 0) {
              this.form.attachFiles.map((r) => {
                var item = {
                  index: guid(),
                  name: r.sysFile.fileName,
                  percentage: 100,
                  response: {
                    code: "00000",
                    data: r.sysFile,
                    msg: "一切ok",
                  },
                  size: Number(r.sysFile.size),
                  status: "success",
                  url: r.sysFile.url,
                };
                item.id = null;
                this.fileList2.push(item);
              });
            }

            getWorkFlowByTableId("460f9c649cda4e8198a4cdf1d83d672e", "外部表单")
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
            // this.form.no = getNumStr("MO");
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
      //规格详情: 表格数据
      let specsData = this.$refs.specifications.specsData.filter((r) => {
        // 这里的productId指的是成品的detailId，即skuID
        return !!r.productId && r.productId != "";
      });
      if (!specsData || specsData.length <= 0) {
        this.$message("请填写规格详情数据");
        return;
      } else {
        const errMap = await this.$refs.specifications.$refs.specsTable
          .fullValidate(specsData)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }

        let sumQty = 0;
        specsData.map((r) => {
          if (!isNaN(Number(r.qty))) {
            sumQty += Number(r.qty);
          }
        });
        if (sumQty <= 0) {
          this.$message.warning("生产总数必须大于0");
          return;
        }
      }

      console.info("🚀 ~ file: method: line: -----规格详情", specsData);
      this.form.moColorSpecDatas = specsData;

      // 生产工序: 表格数据
      let processesTableData = this.$refs.processes.tableData;
      if (!processesTableData || processesTableData.length <= 0) {
        this.$message("请填写生产工序数据");
        return;
      } else {
        const errMap = await this.$refs.processes.$refs.xTable
          .fullValidate(processesTableData)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }
      }
      this.form.moProcesses = processesTableData;

      console.info(
        "🚀 ~ file: method: line: -----生产工序",
        processesTableData
      );

      //其他成本: 动态规格 表头数据
      let costsColumn = this.$refs.otherCosts.costsColumn;
      //其他成本: 表格数据
      let costsData = this.$refs.otherCosts.costsData;
      if (!!costsData && costsData.length > 0) {
        let moOtherCostMaps = [];
        for (var i = 0; i < costsData.length; i++) {
          let item = {
            price: costsData[i].price,
          };
          const keys = Object.keys(costsData[i]);
          keys.map((r) => {
            if (r.indexOf("customcosts_") >= 0) {
              costsColumn.some((t) => {
                if (t.field == r) {
                  this.$set(item, trimString(t.title), costsData[i][r]);

                  return true;
                }
              });
            }
          });

          moOtherCostMaps.push(item);
        }
        this.form.moOtherCostMaps = moOtherCostMaps;
      }

      console.info(
        "🚀 ~ file: method: line: -----其他成本",
        costsColumn,
        costsData
      );

      // //成品尺寸: 动态规格 表头数据
      // let finishedSizeColumn = this.$refs.finishedSize.finishedSizeColumn;
      // //成品尺寸: 表格数据
      // let finishedSizeData = this.$refs.finishedSize.finishedSizeData;
      // if (!!finishedSizeData && finishedSizeData.length > 0) {
      //   let moFinSizeMaps = [];
      //   for (var i = 0; i < finishedSizeData.length; i++) {
      //     let item = {
      //       rowIdx: i,
      //     };
      //     const keys = Object.keys(finishedSizeData[i]);
      //     keys.map((r) => {
      //       if (r.indexOf("customSpecs_") >= 0) {
      //         finishedSizeColumn.some((t) => {
      //           if (t.field == r) {
      //             this.$set(item, trimString(t.title), finishedSizeData[i][r]);

      //             return true;
      //           }
      //         });
      //       }
      //     });

      //     moFinSizeMaps.push(item);
      //   }
      //   this.form.moFinSizeMaps = moFinSizeMaps;
      // }

      // console.info(
      //   "🚀 ~ file: method: line: -----成品尺寸",
      //   finishedSizeColumn,
      //   finishedSizeData
      // );

      // 辅料详情
      let materialAuxs = this.$refs.auxMtrl.materialData;
      if (!!materialAuxs && materialAuxs.length > 0) {
        const errMap = await this.$refs.auxMtrl.$refs.materialTable
          .fullValidate(materialAuxs)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }
      }
      this.form.moMaterialAuxs = materialAuxs;

      console.info("🚀 ~ file: method: line: -----辅料详情", materialAuxs);

      // 原料详情
      let materialDetails = this.$refs.material.materialData;
      if(materialDetails.length == 0) {
        this.$message("原料信息不存在！");
        return;
      }
      this.form.moMaterialDetails = materialDetails;

      console.info("🚀 ~ file: method: line: -----原料详情", materialDetails);

      //二次工艺: 表格数据
      let secondaryProcessData = this.$refs.secondaryProcess.tableData;
      this.form.moSecondaryProcesses = secondaryProcessData;

      console.info(
        "🚀 ~ file: method: line: -----二次工艺",
        secondaryProcessData
      );

      // 图片详情
      let attachImgs = [];
      if (!!this.fileList && this.fileList.length > 0) {
        this.fileList.map((r) => {
          if (!!r.response && !!r.response.data) {
            attachImgs.push({
              attachId: r.response.data.id,
              sysFile: r.response.data,
              mtrlAttachId: r.mtrlAttachId,
            });
          }
        });
      }
      this.form.attachImgs = attachImgs;

      console.info("🚀 ~ file: method: line: -----图片详情", attachImgs);

      // 文件详情
      let attachFiles = [];
      if (!!this.fileList2 && this.fileList2.length > 0) {
        this.fileList2.map((r) => {
          if (!!r.response && !!r.response.data) {
            attachFiles.push({
              attachId: r.response.data.id,
              sysFile: r.response.data,
            });
          }
        });
      }
      this.form.attachFiles = attachFiles;

      console.info("🚀 ~ file: method: line: -----文件详情", attachFiles);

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
                console.log("🚀 ~ file: mainForm.vue:1657 ~ add ~ err:", err);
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
                console.log("🚀 ~ file: mainForm.vue:1691 ~ add ~ err:", err);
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
        // no: getNumStr("MO"),
        no: null,
        prdMoLinkId: null,
        prdMoLinkNo: null,
        purPurchaseOrderLinkId: null,
        purPurchaseOrderLinkNo: null,
        billType: null,
        price: null,
        deliveryDate: null,
        productId: null,
        productNum: null,
        productName: null,
        preBeginDate: null,
        preEndDate: null,
        followerId: null,
        follower: null,
        leaderId: null,
        leader: null,
        tags: null,
        tagList: [],
        unitId: null,
        unitName: null,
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
        moSpecs: [],
        moColorSpecMaps: [],
        moProcesses: [],
        moOtherCostLabels: [],
        moOtherCostMaps: [],
        moFinSizeLabels: [],
        moFinSizeMaps: [],
        moMaterialDetails: [],
        moSecondaryProcesses: [],
        attachImgs: [],
        attachFiles: [],
      };
      this.activeName = "first";
    },
  },
};
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}

.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}

.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}

.mainCls {
  height: 100%;
  overflow-y: scroll;
}

/* .mainCls::-webkit-scrollbar {
    display: none;
  } */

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
