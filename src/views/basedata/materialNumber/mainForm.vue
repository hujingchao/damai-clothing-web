<template>
  <div class="app-container" style="padding-top: 0px;">
    <vxe-toolbar ref="xToolbar">
      <template #buttons>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doSave" v-if="dialogStatus == 'add' || dialogStatus == 'edit'">确认</el-button>
        <el-button type="primary" size="mini" :loading="loadingSubmit" @click="doEdit" style="margin-left: 10px;" v-if="dialogStatus == 'view'">修改</el-button>
        <el-button type="primary" plain size="mini" @click="toList" style="margin-left: 10px;">列表</el-button>
      </template>
    </vxe-toolbar>

    <el-form :model="form" :rules="rules" ref="form" label-width="120px" style="height: 80vh; margin-top: 4px;">
      <div style="height: 100%; width: 100%; display: flex; justify-content: flex-start;">
        <el-tabs tab-position="left" style="height: 100%;" v-model="activeTabName" @tab-click="handleTabClick">
          <el-tab-pane label="基本信息" name="first"></el-tab-pane>
          <el-tab-pane label="供应商列表" name="second"></el-tab-pane>
          <el-tab-pane label="辅料列表" name="third"></el-tab-pane>
          <el-tab-pane label="工序工价" name="fourth"></el-tab-pane>
          <el-tab-pane label="工艺要求" name="fifth"></el-tab-pane>
          <el-tab-pane label="其他信息" name="sixth"></el-tab-pane>
        </el-tabs>

        <div style="width: 100%; margin-left: 20px;" class="mainCls" id="mainDiv" @scroll="scrollEvent">
          <el-card id="firstCard">
            <div slot="header" class="clearfix">
              <span>基本信息</span>
            </div>

            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="货品编码" prop="number">
                  <el-input v-model="form.number" placeholder="请填写 货品编码" style="width: 300px;" :disabled="dialogStatus == 'view'" />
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
                <el-form-item label="单位" prop="unitId">
                  <el-select v-model="form.unitId" placeholder="请选择 单位" clearable filterable style="width: 300px;" :disabled="dialogStatus == 'view'">
                    <el-option v-for="item in unitOptions" :key="item.id" :label="item.label" :value="item.id">
                    </el-option>
                  </el-select>
                  <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateUnit" :loading="loadingSubmit" style="margin-left: 3px;" v-if="dialogStatus != 'view'"></el-button>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="备注" prop="remark">
                  <el-input type="textarea" v-model="form.remark" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>

          </el-card>

          <el-card id="secondCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>供应商列表</span>
            </div>

            <suppliers ref="suppliers" :dialogStatus="dialogStatus" />
          </el-card>

          <el-card id="thirdCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>辅料列表</span>
            </div>

            <auxes ref="auxes" :dialogStatus="dialogStatus" @handlePictureCardPreview="handlePictureCardPreview" />
          </el-card>

          <el-card id="fourthCard" style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span>工序工价</span>
            </div>

            <routes ref="routes" :dialogStatus="dialogStatus" :wageOptions="wageOptions" @showUserAvatar="showUserAvatar" />
          </el-card>

          <el-card id="fifthCard" style="margin-top: 10px;">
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

          <el-card id="sixthCard" style="margin-top: 10px;">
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
          </el-card>

        </div>
      </div>
    </el-form>

    <el-dialog :visible.sync="dialogVisible" :append-to-body="true">
      <img width="100%" :src="dialogImageUrl" alt="">
    </el-dialog>

    <unit-dialog ref="unitDialog" @refreshUnit="refreshUnit"></unit-dialog>

  </div>
</template>

<script>
import {
  detail,
  add,
  update,
  listColor,
  listSpecification,
} from "@/api/basedata/material";
import checkPermission from "@/utils/permission";
import { getNumStr, getNowTimeLineStr, guid, trimString } from "@/api/guid";
import { getToken } from "@/utils/auth";
import { list as unitList } from "@/api/basedata/unit";
import { list as wagesList } from "@/api/basedata/wages";
import { mapGetters } from "vuex";

import EditorBar from "@/components/wangEnduit/index";

export default {
  name: "materialNumberDialog",
  props: {
    id: {
      type: String,
      default: null,
    },
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    EditorBar,
    suppliers: () => import("./components/suppliers.vue"),
    auxes: () => import("./components/auxes.vue"),
    routes: () => import("./components/routes.vue"),
    unitDialog: () => import("@/views/basedata/unit/dialog.vue"),
  },
  computed: {
    ...mapGetters(["userObj"]),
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
        number: null,
        name: null,
        materialGroup: 0,
        unitId: null,
        unitName: null,
        remark: null,
        wageId: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        suppliers: [],
        auxes: [],
        routes: [],
        processes: [],
        content: null,
      },
      rules: {
        number: [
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
      dialogImageUrl: "",
      dialogVisible: false,
      disabled: false,
      processHeight: 400,
      processIndex: null,
      excludeProcessIds: [],
      processData: [],
      loadingSubmit: false,
      timer: null,
    };
  },
  created() {},
  watch: {},
  mounted() {
    this.processHeight = document.body.clientHeight - 260;

    this.timer = setTimeout(() => {
      this.$refs.suppliers.supplierHeight = document.body.clientHeight - 620;
      this.$refs.auxes.auxHeight = document.body.clientHeight - 260;
      this.$refs.routes.routeHeight = document.body.clientHeight - 260;
      this.$refs.routes.rsHeight = document.body.clientHeight - 260;

      this.init();

      clearTimeout(this.timer);
    }, 500);
  },
  methods: {
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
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
    showUserAvatar(user) {
      this.dialogImageUrl = user.avatar;
      this.dialogVisible = true;
    },
    scrollEvent(e) {
      const firstCard = document.getElementById("firstCard");
      const secondCard = document.getElementById("secondCard");
      const thirdCard = document.getElementById("thirdCard");
      const fourthCard = document.getElementById("fourthCard");
      const fifthCard = document.getElementById("fifthCard");
      const sixthCard = document.getElementById("sixthCard");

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
    },
    handleTabClick(tab, event) {
      const mainDiv = document.getElementById("mainDiv");
      const firstCard = document.getElementById("firstCard");
      const secondCard = document.getElementById("secondCard");
      const thirdCard = document.getElementById("thirdCard");
      const fourthCard = document.getElementById("fourthCard");
      const fifthCard = document.getElementById("fifthCard");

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
        default:
          break;
      }
    },
    changeRouteQuery() {
      const query = JSON.parse(JSON.stringify(this.$route.query));
      query.id = this.form.id;

      this.$router.push({ path: this.$route.path, query });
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

      this.handleGetUnit();
      this.handleGetWages();

      if (this.dialogStatus == "add") {
        this.$refs.suppliers.addItemSupplier();
        this.$refs.auxes.addItemAux();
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
    setFormData() {
      console.log("🚀 ~ setFormData ~ this.form:", this.form);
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
      } else {
        if (this.dialogStatus == "edit") {
          this.$refs.auxes.insertEventAux();
        }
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
      } else {
        if (this.dialogStatus == "edit") {
          this.$refs.suppliers.insertEventSupplier();
        }
      }
    },
    getDetail() {
      this.nodeActiveIdx = 0;
      this.workFlow = null;

      detail(this.form.id)
        .then((res) => {
          if (!!res) {
            console.log("🚀 ~ file: mainForm.vue:695 ~ .then ~ res:", res);
            this.form = res.data;

            this.setFormData();
          }
        })
        .finally(() => {
          if (this.dialogStatus == "add") {
            this.form.id = null;
            this.form.number = null;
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
        query: {},
      });
    },
    checkPermission,
    async doSave() {
      if (!!this.form.number && this.form.number != "") {
        this.form.number = trimString(this.form.number);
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
      if (suppliers.length > 0) {
        const errMap = await this.$refs.suppliers.$refs.supplierTable
          .fullValidate(suppliers)
          .catch((errMap) => errMap);
        if (errMap) {
          return;
        }
      }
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
                } else {
                  this.$message.success(`保存失败，请重试`);
                }
              })
              .catch((err) => {
                // this.$message.success(`保存异常：` + err);
                console.log("🚀 ~ file: mainForm.vue:855 ~ add ~ err:", err);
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
                } else {
                  this.$message.success(`保存失败，请重试`);
                }
              })
              .catch((err) => {
                // this.$message.success(`保存异常：` + err);
                console.log("🚀 ~ file: mainForm.vue:896 ~ update ~ err:", err);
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
        number: null,
        name: null,
        materialGroup: 0,
        unitId: null,
        unitName: null,
        remark: null,
        createTime: getNowTimeLineStr(),
        creatorId: this.$store.getters.userObj.id,
        creator: this.$store.getters.userObj.nickname,
        updateTime: null,
        updaterId: null,
        updater: "",
        suppliers: [],
        auxes: [],
        routes: [],
        processes: [],
        content: null,
      };
      this.activeTabName = "first";

      this.processData = [];

      this.$refs.suppliers.supplierData = [];

      this.$refs.auxes.auxData = [];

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

::v-deep .el-input.is-disabled .el-input__inner {
  color: #75777a;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  color: #75777a;
}
</style>
