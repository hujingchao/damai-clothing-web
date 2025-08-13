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
          <el-tab-pane label="其他信息" name="eighth"></el-tab-pane>
        </el-tabs>

        <div style="width: 100%; margin-left: 20px;" class="mainCls" id="mainDiv" @scroll="scrollEvent">
          <el-card id="firstCard">
            <div slot="header" class="clearfix">
              <span>基本信息</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="名称" prop="name">
                  <el-input v-model="form.name" placeholder="请填写 名称" style="width: 300px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="编码" prop="number">
                  <el-input v-model="form.number" placeholder="请填写 编号" style="width: 300px;" :disabled="dialogStatus == 'view'" />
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
                <el-form-item label="备注" prop="remark">
                  <el-input type="textarea" v-model="form.remark" style="width: 1024px;" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="图册">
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

            <specifications ref="specifications" :dialogStatus="dialogStatus" @handleGetColor="handleGetColor" @handleGetSpecification="handleGetSpecification" />
          </el-card>

          <el-card id="thirdCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>供应商列表</span>
            </div>

            <suppliers ref="suppliers" :dialogStatus="dialogStatus" />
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

  </div>
</template>

<script>
import { detail, unAudit } from "@/api/basedata/material";
import {
  add as addTemp,
  update as updateTemp,
  detail as detailTemp,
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
import { list as colorList } from "@/api/basedata/color";
import { list as specificationList } from "@/api/basedata/specification";
import { mapGetters } from "vuex";

import submitProcess from "@/components/Flowable/submitProcess";
import approval from "@/components/Flowable/approval";

export default {
  name: "auxMaterialDialog",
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
    specifications: () => import("./components/specifications.vue"),
    suppliers: () => import("./components/suppliers.vue"),
    unitDialog: () => import("@/views/basedata/unit/dialog.vue"),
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
      activeTabName: "first",
      nodeActiveIdx: 0,
      sup_this: this,
      workFlow: null,
      nodeList: [],
      unitOptions: [],
      form: {
        id: null,
        // number: getNumStr("FL"),
        number: null,
        name: null,
        materialGroup: 1,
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
        suppliers: [],
        originalId: null,
      },
      rules: {
        // number: [
        //   {
        //     required: true,
        //     message: "编码必填",
        //   },
        // ],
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
      loadingSubmit: false,
      timer: null,
    };
  },
  created() {},
  watch: {},
  mounted() {
    this.timer = setTimeout(() => {
      this.$refs.suppliers.supplierHeight = document.body.clientHeight - 620;
      this.$refs.specifications.detailHeight = document.body.clientHeight - 260;

      this.init();

      clearTimeout(this.timer);
    }, 500);
  },
  methods: {
    handleGetColor() {
      this.$refs.specifications.colorOptions = [];
      colorList().then((res) => {
        if (!!res && !!res.data) {
          let colors = [];
          if (!!this.$refs.specifications.colorData) {
            this.$refs.specifications.colorData.map((r) => {
              colors.push(r.color);
            });

            res.data.map((r) => {
              if (colors.indexOf(r.name) < 0) {
                this.$refs.specifications.colorOptions.push(r);
              }
            });
          }
        }
      });
    },
    handleGetSpecification() {
      this.$refs.specifications.specificationOptions = [];
      specificationList().then((res) => {
        if (!!res && !!res.data) {
          let specifications = [];
          if (!!this.$refs.specifications.specificationData) {
            this.$refs.specifications.specificationData.map((r) => {
              specifications.push(r.specification);
            });

            res.data.map((r) => {
              if (specifications.indexOf(r.name) < 0) {
                this.$refs.specifications.specificationOptions.push(r);
              }
            });
          }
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
    scrollEvent(e) {
      const firstCard = document.getElementById("firstCard");
      const secondCard = document.getElementById("secondCard");
      const thirdCard = document.getElementById("thirdCard");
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
        case "eighth":
          mainDiv.scrollTop =
            firstCard.offsetHeight +
            10 +
            secondCard.offsetHeight +
            10 +
            thirdCard.offsetHeight +
            10;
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
      console.log("🚀 ~ file: mainForm.vue:495 ~ handleDownload ~ file:", file);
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
          console.log("🚀 ~ file: list.vue:540 ~ unAudit ~ err:", err);
        })
        .finally(() => {
          this.$store.dispatch("tagsView/refreshCachedView", {
            name: ["auxMaterialList"],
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
            console.log("🚀 ~ file: dialog.vue:571 ~ submit ~ err:", err);
          })
          .finally(() => {
            this.$store.dispatch("tagsView/refreshCachedView", {
              name: ["auxMaterialList"],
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
    async init() {
      this.resetForm();

      if (this.dialogStatus == "add") {
        this.$refs.suppliers.addItemSupplier();
      }
      if (this.dialogStatus == "edit") {
        this.form.updateTime = getNowTimeLineStr();
        this.form.updaterId = this.$store.getters.userObj.id;
        this.form.updater = this.$store.getters.userObj.nickname;
      }

      if (!!this.id && this.id != "") {
        this.form.id = this.id;
        await this.getDetail();
      }

      this.handleGetUnit();
      this.handleGetColor();
      this.handleGetSpecification();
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
              console.log("🚀 ~ file: mainForm.vue:655 ~ .then ~ res:", res);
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
                "764d0afbfc9148c0a824067c1d347d03",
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
              // this.form.number = getNumStr("FL");
              this.form.number = null;
            }
          });
      } else {
        detailTemp(this.form.id)
          .then((res) => {
            if (!!res) {
              console.log("🚀 ~ file: mainForm.vue:815 ~ .then ~ res:", res);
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
                "764d0afbfc9148c0a824067c1d347d03",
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
              // this.form.number = getNumStr("FL");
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
      // // 颜色/色号
      // if (
      //   !this.$refs.specifications.colorData ||
      //   this.$refs.specifications.colorData.length <= 0
      // ) {
      //   this.$message.warning("请填写规格详情：颜色/色号");
      //   return;
      // }
      // // 规格
      // if (
      //   !this.$refs.specifications.specificationData ||
      //   this.$refs.specifications.specificationData.length <= 0
      // ) {
      //   this.$message.warning("请填写规格详情：规格");
      //   return;
      // }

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
                console.log("🚀 ~ file: mainForm.vue:1111 ~ add ~ err:", err);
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
                  console.log("🚀 ~ file: mainForm.vue:1157 ~ add ~ err:", err);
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
                    "🚀 ~ file: mainForm.vue:1199 ~ update ~ err:",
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
        // number: getNumStr("FL"),
        number: null,
        name: null,
        materialGroup: 1,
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
        suppliers: [],
        originalId: null,
      };
      this.activeTabName = "first";
      this.fileList = [];

      this.$refs.specifications.colorData = [];
      this.$refs.specifications.specificationData = [
        {
          specification: "均码",
        },
      ];
      this.$refs.specifications.detailData = [];

      this.$refs.suppliers.supplierData = [];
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
