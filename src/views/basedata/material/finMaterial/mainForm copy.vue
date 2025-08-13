<template>
  <div class="app-container" style="padding-top: 0px;">
    <div style="padding: 10px 0px; display: flex;" v-if="!!isApprove && !!workFlow && form.status == 1">
      <span style="font-size: 14px;">审批流程：</span>
      <el-steps :active="nodeActiveIdx" align-center>
        <!-- <el-step title="发起"></el-step> -->
        <el-step :title="item.nodeName" :description="item.nodeUsers" v-for="(item, index) in nodeList" :key="index"></el-step>
      </el-steps>
    </div>

    <vxe-toolbar ref="xToolbar" v-if="!isRead">
      <template #buttons>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doSave" v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认</el-button>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doEdit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.status != 1 && !isApprove">修改</el-button>
        <el-button type="warning" size="mini" :loading="loadingSubmit" @click="doSubmit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && (form.status == 0 || form.status == 3) && !isApprove">提交</el-button>
        <el-button type="danger" size="mini" :loading="loadingSubmit" @click="doUnAudit" style="margin-left: 10px;" v-if="dialogStatus == 'view' && form.status == 2 && !isApprove">反审核</el-button>
        <el-button type="primary" plain size="mini" @click="toList" style="margin-left: 10px;" v-if="(!isApprove || !workFlow) && !isDialog">列表</el-button>

        <el-button type="success" size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && form.status == 1 && !!isApprove && !!workFlow && !!form.isShowDoNextFlowButton" @click="approvalFunc">审批</el-button>
        <el-button type="primary" plain size="mini" :loading="loadingSubmit" v-if="dialogStatus == 'view' && !!isApprove && !!workFlow" @click="toApproving">列表</el-button>
      </template>
    </vxe-toolbar>

    <el-form :model="form" :rules="rules" ref="form" label-width="120px" style="height: 80vh; margin-top: 4px;">
      <div style="height: 100%; width: 100%; display: flex; justify-content: flex-start;">
        <el-tabs tab-position="left" style="height: 100%;" v-model="activeTabName" @tab-click="handleTabClick">
          <el-tab-pane label="基本信息" name="first"></el-tab-pane>
          <el-tab-pane label="规格详情" name="second"></el-tab-pane>
          <el-tab-pane label="供应商列表" name="third"></el-tab-pane>
          <el-tab-pane label="辅料列表" name="fourth"></el-tab-pane>
          <el-tab-pane label="原材料列表" name="fifth"></el-tab-pane>
          <el-tab-pane label="工序工价" name="sixth"></el-tab-pane>
          <el-tab-pane label="工艺要求" name="seventh"></el-tab-pane>
          <el-tab-pane label="其他信息" name="eighth"></el-tab-pane>
        </el-tabs>

        <div style="width: 100%; margin-left: 20px;" class="mainCls" id="mainDiv" @scroll="scrollEvent">
          <el-card id="firstCard">
            <div slot="header" class="clearfix">
              <span>基本信息</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="货品编码" prop="pdtNumber">
                  <el-input v-model="form.pdtNumber" placeholder="请填写 货品编码" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="商家编码" prop="number">
                  <el-input v-model="form.number" placeholder="请填写 商家编号" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="数据状态" prop="status">
                  <el-tag type="primary" v-if="form.status === 0">未提交</el-tag>
                  <el-tag type="warning" v-else-if="form.status === 1">流转中</el-tag>
                  <el-tag type="success" v-else-if="form.status === 2">已完成</el-tag>
                  <el-tag type="primary" v-else-if="form.status === 3">重新审核</el-tag>
                  <el-tag v-else>暂存</el-tag>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="名称" prop="name">
                  <el-input v-model="form.name" placeholder="请填写 名称" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="颜色/色号" prop="colorId">
                  <el-select v-model="form.colorId" placeholder="请选择 单位" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in colorOptions" :key="item.name" :label="item.name" :value="item.name">
                    </el-option>
                  </el-select>
                  <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateColor" :loading="loadingSubmit" style="margin-left: 3px;"></el-button>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="规格" prop="specificationId">
                  <el-select v-model="form.specificationId" placeholder="请选择 规格" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in specificationOptions" :key="item.name" :label="item.name" :value="item.name">
                    </el-option>
                  </el-select>
                  <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateSpecification" :loading="loadingSubmit" style="margin-left: 3px;"></el-button>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="备注" prop="remark">
                  <el-input type="textarea" v-model="form.remark" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单位" prop="unitId">
                  <el-select v-model="form.unitId" placeholder="请选择 单位" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in unitOptions" :key="item.id" :label="item.label" :value="item.id">
                    </el-option>
                  </el-select>
                  <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateUnit" :loading="loadingSubmit" style="margin-left: 3px;"></el-button>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="图册" prop="mainPic">
                  <el-upload :action="uploadAction" :headers="headers" list-type="picture-card" :auto-upload="true" accept="image/jpg,image/jpeg,image/png" :file-list="fileList" :before-upload="handleBeforeUpload" :on-success="handleOnSuccess" :disabled="dialogStatus == 'view'">
                    <i slot="default" class="el-icon-plus"></i>
                    <div slot="file" slot-scope="{ file }">
                      <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                      <span class="el-upload-list__item-actions">
                        <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                          <i class="el-icon-zoom-in"></i>
                        </span>
                        <span v-if="!disabled" class="el-upload-list__item-delete" @click="handleDownload(file)">
                          <i class="el-icon-download"></i>
                        </span>
                        <span v-if="!disabled && dialogStatus != 'view'" class="el-upload-list__item-delete" @click="handleRemove(file)">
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
              <span>规格详情</span>
            </div>

            <specifications ref="specifications" :dialogStatus="dialogStatus" />
          </el-card>

          <el-card id="thirdCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>供应商列表</span>
            </div>

            <suppliers ref="suppliers" :dialogStatus="dialogStatus" />
          </el-card>

          <el-card id="fourthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>辅料列表</span>
            </div>

            <auxes ref="auxes" :dialogStatus="dialogStatus" @handlePictureCardPreview="handlePictureCardPreview" />
          </el-card>

          <el-card id="fifthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>原材料列表</span>
            </div>

            <raws ref="raws" :dialogStatus="dialogStatus" @handlePictureCardPreview="handlePictureCardPreview" />
          </el-card>

          <el-card id="sixthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>工序工价</span>
            </div>

            <routes ref="routes" :dialogStatus="dialogStatus" :wageOptions="wageOptions" />
          </el-card>

          <el-card id="seventhCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>工艺要求</span>
            </div>

            <el-row :gutter="10">
              <!-- <el-col :span="24">
                <vxe-toolbar>
                  <template #buttons>
                    <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventProcess" v-if="dialogStatus != 'view'">新增行</el-button>
                    <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventProcess" v-if="dialogStatus != 'view'">删除行</el-button>
                  </template>
                </vxe-toolbar>
                <vxe-table border show-overflow ref="processTable" :max-height="processHeight" size="mini" keep-source :data="processData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
                  <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
                  <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
                  <vxe-table-column field="sysFile" title="图片" align="center" key="20">
                    <template slot-scope="scope">
                      <el-upload class="avatar-uploader" :action="uploadAction" :headers="headers" :show-file-list="false" accept="image/jpg,image/jpeg,image/png" :on-success="(res, file) => handleAvatarSuccess(res, file, scope.row)" :before-upload="handleBeforeUpload">
                        <img v-if="!!scope.row.sysFile && !!scope.row.sysFile.url && scope.row.sysFile.url != ''" :src="scope.row.sysFile.url" class="avatar" style="width: 60px; height: 60px;">
                        <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                      </el-upload>
                      <el-button type="text" size="mini" v-if="!!scope.row.sysFile && !!scope.row.sysFile.url && scope.row.sysFile.url != ''" style="margin-left: 10px;">大图</el-button>
                      <el-button type="text" size="mini" v-if="!!scope.row.sysFile && !!scope.row.sysFile.url && scope.row.sysFile.url != ''">下载</el-button>
                      <el-button type="text" size="mini" v-if="!!scope.row.sysFile && !!scope.row.sysFile.url && scope.row.sysFile.url != ''">删除</el-button>
                    </template>
                  </vxe-table-column>
                  <vxe-table-column field="process" title="工艺名称" align="center" :edit-render="{ name: '$input' }" key="30" />
                  <vxe-table-column field="remark" title="备注" align="center" :edit-render="{ name: '$input' }" key="40" />
                  <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
                    <template slot-scope="scope">
                      <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventProcess(scope.row)"></i>
                    </template>
                  </vxe-table-column>
                </vxe-table>
              </el-col> -->

              <el-col :span="24">
                <EditorBar ref="EditorBar" :desc="form.content" :isClear="isClear" @change="changeEditor" :readOnly="dialogStatus == 'view'"></EditorBar>
              </el-col>
            </el-row>
          </el-card>

          <el-card id="eighthCard" style="margin-top: 10px;">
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

    <unit-dialog ref="unitDialog" @refreshUnit="refreshUnit"></unit-dialog>

    <color-dialog ref="colorDialog" @refreshColor="refreshColor"></color-dialog>

    <specification-dialog ref="specificationDialog" @refreshSpecification="refreshSpecification"></specification-dialog>

  </div>
</template>

<script>
import {
  detail,
  unAudit,
  listColor,
  listSpecification,
} from "@/api/basedata/material";
import {
  detail as detailTemp,
  add as addTemp,
  update as updateTemp,
  submit as submitTemp,
  doAction as doActionTemp,
} from "@/api/basedata/tempMaterial";
import checkPermission from "@/utils/permission";
import { getNumStr, getNowTimeLineStr, guid } from "@/api/guid";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getProcessChain,
} from "@/api/workflow/flowable";
import { getToken } from "@/utils/auth";
import { list as unitList } from "@/api/basedata/unit";
import { list as wagesList } from "@/api/basedata/wages";
import { list as colorList } from "@/api/basedata/color";
import { list as specificationList } from "@/api/basedata/specification";
import { mapGetters } from "vuex";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";
import EditorBar from "@/components/wangEnduit/index";

export default {
  name: "finMaterialDialog",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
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
    isTemp: {
      type: Boolean,
      default: false,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    submitProcess,
    approval,
    EditorBar,
    specifications: () => import("./components/specifications.vue"),
    suppliers: () => import("./components/suppliers.vue"),
    auxes: () => import("./components/auxes.vue"),
    raws: () => import("./components/raws.vue"),
    routes: () => import("./components/routes.vue"),
    unitDialog: () => import("@/views/basedata/unit/dialog.vue"),
    colorDialog: () => import("@/views/basedata/color/dialog.vue"),
    specificationDialog: () =>
      import("@/views/basedata/specification/dialog.vue"),
  },
  computed: {
    ...mapGetters(["userObj"]),
  },
  provide() {
    return {
      api: {
        doAction: doActionTemp,
      },
    };
  },
  data() {
    return {
      isClear: false,
      activeTabName: "first",
      nodeActiveIdx: 0,
      sup_this: this,
      workFlow: null,
      nodeList: [],
      unitOptions: [],
      wageOptions: [],
      form: {
        id: null,
        pdtNumber: null,
        // number: getNumStr("CP"),
        number: null,
        name: null,
        materialGroup: 0,
        unitId: null,
        unitName: null,
        remark: null,
        mainPicId: null,
        mainPic: null,
        wageId: null,
        status: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        auditTime: null,
        auditorId: null,
        auditor: "",
        attaches: [],
        colors: [],
        specifications: [],
        details: [],
        suppliers: [],
        auxes: [],
        raws: [],
        routes: [],
        processes: [],
        content: null,
        originalId: null,
        colorId: null,
        specificationId: null,
      },
      rules: {
        // number: [
        //   {
        //     required: true,
        //     message: "编码必填",
        //   },
        // ],
        pdtNumber: [
          {
            required: true,
            message: "货品编码必填",
          },
        ],
        name: [
          {
            required: true,
            message: "名称必填",
          },
        ],
        unitId: [
          {
            required: true,
            message: "单位必选",
          },
        ],
      },
      fileList: [],
      uploadAction:
        process.env.VUE_APP_BASE_API + "/api.admin/v1/picture/tools/pictures",
      headers: { authorization: getToken() },
      dialogImageUrl: "",
      dialogVisible: false,
      disabled: false,
      processHeight: 400,
      processIndex: null,
      excludeProcessIds: [],
      processData: [],
      loadingSubmit: false,
      timer: null,
      colorOptions: [],
      specificationOptions: [],
    };
  },
  created() {},
  watch: {},
  mounted() {
    this.processHeight = document.body.clientHeight - 260;

    this.timer = setTimeout(() => {
      this.$refs.suppliers.supplierHeight = document.body.clientHeight - 620;
      this.$refs.specifications.detailHeight = document.body.clientHeight - 260;
      this.$refs.auxes.auxHeight = document.body.clientHeight - 260;
      this.$refs.raws.rawHeight = document.body.clientHeight - 260;
      this.$refs.routes.routeHeight = document.body.clientHeight - 260;
      this.$refs.routes.rsHeight = document.body.clientHeight - 260;

      this.init();

      clearTimeout(this.timer);
    }, 500);
  },
  methods: {
    handleGetSpecification() {
      this.specificationOptions = [];
      specificationList({}).then((res) => {
        if (!!res) {
          res.data.map((r) => {
            this.specificationOptions.push(r);
          });
        }
      });
    },
    refreshSpecification() {
      this.handleGetSpecification();
    },
    handleCreateSpecification() {
      this.$refs.specificationDialog.form.id = null;
      this.$refs.specificationDialog.dialogVisible = true;
    },
    handleGetColor() {
      this.colorOptions = [];
      colorList({}).then((res) => {
        if (!!res) {
          res.data.map((r) => {
            this.colorOptions.push(r);
          });
        }
      });
    },
    refreshColor() {
      this.handleGetColor();
    },
    handleCreateColor() {
      this.$refs.colorDialog.form.id = null;
      this.$refs.colorDialog.dialogVisible = true;
    },
    handleGetWages() {
      this.wageOptions = [];
      wagesList({
        status: 2,
      }).then((res) => {
        if (!!res) {
          res.data.map((r) => {
            this.wageOptions.push({
              label: r.number + "  " + r.name,
              ...r,
            });
          });
        }
      });
    },
    handleGetUnit() {
      this.unitOptions = [];
      unitList({}).then((res) => {
        if (!!res) {
          res.data.map((r) => {
            this.unitOptions.push({
              label: r.number + "  " + r.name,
              ...r,
            });
          });
        }
      });
    },
    refreshUnit() {
      this.handleGetUnit();
    },
    handleCreateUnit() {
      this.$refs.unitDialog.form.id = null;
      this.$refs.unitDialog.dialogVisible = true;
    },
    changeEditor(val) {
      this.form.content = val;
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
            9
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
            9 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            9 +
            fifthCard.offsetHeight +
            9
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
            9 +
            fifthCard.offsetHeight +
            9 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9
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
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9 +
            seventhCard.offsetHeight +
            9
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
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9 +
            seventhCard.offsetHeight +
            9 &&
        nowScrollTop <
          firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10 +
            fourthCard.offsetHeight +
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9 +
            seventhCard.offsetHeight +
            9 +
            eighthCard.offsetHeight +
            9
      ) {
        this.activeTabName = "eighth";
      }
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
            9;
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
            9 +
            fifthCard.offsetHeight +
            9;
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
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9;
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
            9 +
            fifthCard.offsetHeight +
            9 +
            sixthCard.offsetHeight +
            9 +
            seventhCard.offsetHeight +
            9;
          break;
        default:
          break;
      }
    },
    changeRouteQuery() {
      const query = JSON.parse(JSON.stringify(this.$route.query));
      query.id = this.form.id;
      if (this.form.status == 2) {
        query.isTemp = false;
      } else {
        query.isTemp = true;
      }
      this.$router.push({ path: this.$route.path, query });
    },
    showView(val) {
      this.loadingSubmit = false;

      if (!!val) {
        this.form.status = val.status;
        this.form.id = val.id;
        this.form.originalId = val.originalId;
        this.changeRouteQuery();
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
    handleAvatarSuccess(res, file, row) {
      if (
        !!res &&
        res.code == 200 &&
        !!file &&
        !!file.response &&
        !!file.response.data
      ) {
        row.attachId = file.response.data.id;
        row.sysFile = file.response.data;
      }
    },
    removeEventProcess() {
      let selRows = this.$refs.processTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.processTable.removeCheckboxRow();
          this.$refs.processTable.$forceUpdate();
          this.processData = this.$refs.processTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventProcess() {
      this.addItemProcess();
    },
    addItemProcess() {
      this.processData.push({
        index: guid(),
        attachId: null,
        sysFile: {
          id: null,
          fileName: null,
          fileType: null,
          filePath: null,
          url: null,
          size: 1,
          documentId: null,
          documentType: null,
          type: null,
          uuid: null,
          alias: null,
        },
        process: null,
        remark: null,
      });
    },
    removeRowEventProcess(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.processTable.remove(row);
        this.$refs.processTable.$forceUpdate();
        this.processData = this.$refs.processTable.getTableData().fullData;
      });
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
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    handleDownload(file) {
      console.log("🚀 ~ file: dialog.vue:398 ~ handleDownload ~ file:", file);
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
          console.log("🚀 ~ file: list.vue:896 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["finMaterialList"],
          });
        });
    },
    doSubmit() {
      if (!this.workFlow) {
        this.loadingSubmit = true;
        submitTemp(this.form.id)
          .then((res) => {
            this.loadingSubmit = false;

            this.form.status = res.data.status;
            this.form.id = res.data.id;
            this.form.originalId = res.data.originalId;
            this.changeRouteQuery();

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
            console.log("🚀 ~ file: dialog.vue:927 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["finMaterialList"],
            });
          });
      } else {
        this.loadingSubmit = true;
        let form = { ...this.form };
        form.status = 1;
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
      if (!!this.isDialog) {
        this.$emit("changeDialogStatus", "edit");
      } else {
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
                isTemp: this.dialogStatus == "add" ? true : this.isTemp,
              },
            });
          });
      }
    },
    init() {
      this.resetForm();

      this.handleGetUnit();
      this.handleGetWages();
      this.handleGetColor();
      this.handleGetSpecification();

      if (this.dialogStatus == "add") {
        this.$refs.suppliers.addItemSupplier();
        this.$refs.auxes.addItemAux();
        this.$refs.raws.addItemRaw();
        this.$refs.routes.addItemRoute();
        this.addItemProcess();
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

      if (
        !this.isTemp ||
        (!!this.form && !!this.form.status && this.form.status == 2)
      ) {
        detail(this.form.id)
          .then((res) => {
            if (!!res) {
              console.log("🚀 ~ file: mainForm.vue:1121 ~ .then ~ res:", res);
              this.form = res.data;

              // 图片附件
              this.fileList = [];
              if (!!this.form.attaches && this.form.attaches.length > 0) {
                this.form.attaches.map((r) => {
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
              // 颜色/色号
              this.$refs.specifications.colorData = [];
              if (!!this.form.colors && this.form.colors.length > 0) {
                this.form.colors.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.specifications.colorData.push(item);
                });
              }
              // 规格
              this.$refs.specifications.specificationData = [];
              if (
                !!this.form.specifications &&
                this.form.specifications.length > 0
              ) {
                this.form.specifications.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.specifications.specificationData.push(item);
                });
              }
              // 详细
              this.$refs.specifications.detailData = [];
              if (!!this.form.details && this.form.details.length > 0) {
                this.$refs.specifications.detailData = this.form.details;
              }
              // 辅料
              this.$refs.auxes.auxData = [];
              if (!!this.form.auxes && this.form.auxes.length > 0) {
                this.form.auxes.map((r) => {
                  var item = {
                    index: guid(),
                    auxMaterialId: r.auxMaterial.id,
                    ...r,
                    colorOptions: [],
                    specificationOptions: [],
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

                  this.$refs.auxes.auxData.push(item);
                });
              }
              // 原材料
              this.$refs.raws.rawData = [];
              if (!!this.form.raws && this.form.raws.length > 0) {
                this.form.raws.map((r) => {
                  var item = {
                    index: guid(),
                    rawMaterialId: r.rawMaterial.id,
                    ...r,
                    colorOptions: [],
                    specificationOptions: [],
                  };
                  item.id = null;

                  listColor({
                    id: item.rawMaterialId,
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
                    id: item.rawMaterialId,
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

                  this.$refs.raws.rawData.push(item);
                });
              }
              // 工序
              this.$refs.routes.routeData = [];
              if (!!this.form.routes && this.form.routes.length > 0) {
                this.form.routes.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.routes.routeData.push(item);
                });
              }
              // 工艺要求
              this.processData = [];
              if (!!this.form.processes && this.form.processes.length > 0) {
                this.form.processes.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.processData.push(item);
                });
              }
              // 供应商
              this.$refs.suppliers.supplierData = [];
              if (!!this.form.suppliers && this.form.suppliers.length > 0) {
                this.form.suppliers.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.suppliers.supplierData.push(item);
                });
              }

              getWorkFlowByTableId(
                "fdc1c2e239174e0e81565a11a8528297",
                "外部表单"
              )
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
                          !!this.form.status &&
                          this.form.status == 1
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
              // this.form.number = getNumStr("CP");
              this.form.number = null;
            }
          });
      } else {
        detailTemp(this.form.id)
          .then((res) => {
            if (!!res) {
              console.log("🚀 ~ file: mainForm.vue:1283 ~ .then ~ res:", res);
              this.form = res.data;

              // 图片附件
              this.fileList = [];
              if (!!this.form.attaches && this.form.attaches.length > 0) {
                this.form.attaches.map((r) => {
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
              // 颜色/色号
              this.$refs.specifications.colorData = [];
              if (!!this.form.colors && this.form.colors.length > 0) {
                this.form.colors.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.specifications.colorData.push(item);
                });
              }
              // 规格
              this.$refs.specifications.specificationData = [];
              if (
                !!this.form.specifications &&
                this.form.specifications.length > 0
              ) {
                this.form.specifications.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.specifications.specificationData.push(item);
                });
              }
              // 详细
              this.$refs.specifications.detailData = [];
              if (!!this.form.details && this.form.details.length > 0) {
                this.$refs.specifications.detailData = this.form.details;
              }
              // 辅料
              this.$refs.auxes.auxData = [];
              if (!!this.form.auxes && this.form.auxes.length > 0) {
                this.form.auxes.map((r) => {
                  var item = {
                    index: guid(),
                    auxMaterialId: r.auxMaterial.id,
                    ...r,
                    colorOptions: [],
                    specificationOptions: [],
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

                  this.$refs.auxes.auxData.push(item);
                });
              }
              // 原材料
              this.$refs.raws.rawData = [];
              if (!!this.form.raws && this.form.raws.length > 0) {
                this.form.raws.map((r) => {
                  var item = {
                    index: guid(),
                    rawMaterialId: r.rawMaterial.id,
                    ...r,
                    colorOptions: [],
                    specificationOptions: [],
                  };
                  item.id = null;

                  listColor({
                    id: item.rawMaterialId,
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
                    id: item.rawMaterialId,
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

                  this.$refs.raws.rawData.push(item);
                });
              }
              // 工序
              this.$refs.routes.routeData = [];
              if (!!this.form.routes && this.form.routes.length > 0) {
                this.form.routes.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.routes.routeData.push(item);
                });
              }
              // 工艺要求
              this.processData = [];
              if (!!this.form.processes && this.form.processes.length > 0) {
                this.form.processes.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.processData.push(item);
                });
              }
              // 供应商
              this.$refs.suppliers.supplierData = [];
              if (!!this.form.suppliers && this.form.suppliers.length > 0) {
                this.form.suppliers.map((r) => {
                  var item = {
                    index: guid(),
                    ...r,
                  };
                  item.id = null;
                  this.$refs.suppliers.supplierData.push(item);
                });
              }

              getWorkFlowByTableId(
                "fdc1c2e239174e0e81565a11a8528297",
                "外部表单"
              )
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
                          !!this.form.status &&
                          this.form.status == 1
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
              // this.form.number = getNumStr("CP");
              this.form.number = null;
            }
          });
      }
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
        query: {},
      });
    },
    checkPermission,
    async doSave() {
      // 颜色/色号
      if (
        !this.$refs.specifications.colorData ||
        this.$refs.specifications.colorData.length <= 0
      ) {
        this.$message.warning("请填写规格详情：颜色/色号");
        return;
      }
      // 规格
      if (
        !this.$refs.specifications.specificationData ||
        this.$refs.specifications.specificationData.length <= 0
      ) {
        this.$message.warning("请填写规格详情：规格");
        return;
      }

      // 供应商
      const suppliers = this.$refs.suppliers.$refs.supplierTable
        .getTableData()
        .tableData.filter((r) => {
          if (!!r.supplierId) {
            return true;
          }
          return false;
        });
      this.form.suppliers = suppliers;

      // 辅料
      const auxes = this.$refs.auxes.$refs.auxTable
        .getTableData()
        .fullData.filter((r) => {
          if (!!r.auxMaterialId) {
            return true;
          }
          return false;
        });
      if (auxes.length > 0) {
        const errMap = await this.$refs.auxes.$refs.auxTable
          .fullValidate(auxes)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }
      }
      this.form.auxes = auxes;

      // 原材料
      const raws = this.$refs.raws.$refs.rawTable
        .getTableData()
        .fullData.filter((r) => {
          if (!!r.rawMaterialId) {
            return true;
          }
          return false;
        });
      if (raws.length > 0) {
        const errMap = await this.$refs.raws.$refs.rawTable
          .fullValidate(raws)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }
      } else {
        this.$message.warning("请填写 原材料列表 信息");
        return;
      }
      this.form.raws = raws;

      // 工序工价
      const routes = this.$refs.routes.$refs.routeTable
        .getTableData()
        .tableData.filter((r) => {
          if (!!r.procedureId) {
            return true;
          }
          return false;
        });
      if (routes.length > 0) {
        const errMap = await this.$refs.routes.$refs.routeTable
          .fullValidate(routes)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }
      }
      this.form.routes = routes;

      // // 工艺要求
      // const processes = this.$refs.processTable
      //   .getTableData()
      //   .tableData.filter((r) => {
      //     if (!!r.process) {
      //       return true;
      //     }
      //     return false;
      //   });
      // this.form.processes = processes;

      this.form.attaches = [];
      if (!!this.fileList && this.fileList.length > 0) {
        this.fileList.map((r) => {
          if (!!r.response && !!r.response.data) {
            this.form.attaches.push({
              attachId: r.response.data.id,
              sysFile: r.response.data,
            });
          }
        });
      }

      this.$refs["form"].validate((valid) => {
        if (valid) {
          const loading = this.$loading({
            lock: true,
            text: "保存中",
            spinner: "el-icon-loading",
            background: "rgba(0, 0, 0, 0.7)",
          });

          this.form.colors = this.$refs.specifications.colorData;
          this.form.specifications =
            this.$refs.specifications.specificationData;

          if (this.dialogStatus == "add") {
            addTemp(this.form)
              .then((res) => {
                loading.close();

                if (!!res && !!res.data) {
                  this.$message.success(`保存成功`);

                  this.form = res.data;

                  if (!!this.isDialog) {
                    this.$emit("changeDialogStatus", "view");
                  } else {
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
                            isTemp: true,
                          },
                        });
                      });
                  }
                } else {
                  this.$message.success(`保存失败，请重试`);
                }
              })
              .catch((err) => {
                // this.$message.success(`保存异常：` + err);
                console.log("🚀 ~ file: mainForm.vue:1758 ~ add ~ err:", err);
                loading.close();
              });
          } else if (this.dialogStatus == "edit") {
            if (!!this.form.status && this.form.status == 2) {
              this.form.status = 3;
              this.form.originalId = this.form.id;
              this.form.id = null;

              addTemp(this.form)
                .then((res) => {
                  loading.close();

                  if (!!res && !!res.data) {
                    this.$message.success(`保存成功`);

                    this.form = res.data;

                    if (!!this.isDialog) {
                      this.$emit("changeDialogStatus", "view");
                    } else {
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
                              isTemp: true,
                            },
                          });
                        });
                    }
                  } else {
                    this.$message.success(`保存失败，请重试`);
                  }
                })
                .catch((err) => {
                  // this.$message.success(`保存异常：` + err);
                  console.log("🚀 ~ file: mainForm.vue:1804 ~ add ~ err:", err);
                  loading.close();
                });
            } else {
              updateTemp(this.form)
                .then((res) => {
                  loading.close();

                  if (!!res && !!res.data) {
                    this.$message.success(`保存成功`);

                    this.form = res.data;

                    if (!!this.isDialog) {
                      this.$emit("changeDialogStatus", "view");
                    } else {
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
                              isTemp: true,
                            },
                          });
                        });
                    }
                  } else {
                    this.$message.success(`保存失败，请重试`);
                  }
                })
                .catch((err) => {
                  // this.$message.success(`保存异常：` + err);
                  console.log(
                    "🚀 ~ file: mainForm.vue:1846 ~ update ~ err:",
                    err
                  );
                  loading.close();
                });
            }
          }
        } else {
          return false;
        }
      });
    },
    resetForm() {
      this.form = {
        id: null,
        pdtNumber: null,
        // number: getNumStr("CP"),
        number: null,
        name: null,
        materialGroup: 0,
        unitId: null,
        unitName: null,
        remark: null,
        mainPicId: null,
        mainPic: null,
        status: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        auditTime: null,
        auditorId: null,
        auditor: "",
        attaches: [],
        colors: [],
        specifications: [],
        details: [],
        suppliers: [],
        auxes: [],
        raws: [],
        routes: [],
        processes: [],
        content: null,
        originalId: null,
      };
      this.activeTabName = "first";
      this.fileList = [];

      this.processData = [];

      this.$refs.specifications.colorData = [];
      this.$refs.specifications.specificationData = [
        {
          specification: "均码",
        },
      ];
      this.$refs.specifications.detailData = [];

      this.$refs.suppliers.supplierData = [];

      this.$refs.auxes.auxData = [];

      this.$refs.raws.rawData = [];

      this.$refs.routes.routeData = [];
    },
  },
};
</script>

<style scoped>
.addBtnCls {
  padding-top: 0px;
  padding-bottom: 0px;
  font-size: 20px;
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
</style>
