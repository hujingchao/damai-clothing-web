<template>
  <div class="app-container">
    <vxe-toolbar>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">物料档案：</span>
              <el-autocomplete ref="mtrlElac"
                               size="mini"
                               class="inline-input"
                               popper-class="el-autocomplete-suggestion"
                               v-model="mtrlVal"
                               :fetch-suggestions="queryMtrl"
                               @select="handleSelMtrl"
                               style="width: 260px;">
                <i slot="suffix"
                   v-if="!!mtrlVal"
                   class="el-icon-circle-close el-input__icon"
                   @click="clearMtrl" />
                <i slot="suffix"
                   class="el-icon-search el-input__icon"
                   @click="chooseMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">物料类别：</span>
              <el-select v-model="materialGroupArr"
                         placeholder="搜索物料类别"
                         multiple
                         clearable
                         filterable
                         size="mini"
                         style="width: 190px;">
                <el-option v-for="item in materialGroupOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.colorLike"
                        placeholder="搜索颜色/色号"
                        clearable
                        size="mini"
                        style="width: 190px;"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specificationLike"
                        placeholder="搜索规格"
                        clearable
                        size="mini"
                        style="width: 190px;"></el-input>

              <el-button type="primary"
                         plain
                         :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'"
                         @click="openVal = !openVal"
                         size="mini"
                         :loading="loading"
                         style="margin-left: 10px;">{{ !!openVal ? '收起'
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
              <el-button size="mini"
                         type="success"
                         plain
                         :loading="loading"
                         @click="handleExport">导出</el-button>
            </el-row>

            <el-row style="margin-top: 10px;"
                    v-if="!!openVal">
              <span style="font-weight: 600;">仓库：</span>
              <el-select v-model="repositoryArr"
                         placeholder="搜索仓库"
                         multiple
                         clearable
                         filterable
                         size="mini"
                         style="width: 300px;">
                <el-option v-for="item in repositoryOptions"
                           :key="item.id"
                           :label="item.name"
                           :value="item.id">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">包号：</span>
              <el-input v-model="queryParams.lotLike"
                        placeholder="搜索包号"
                        clearable
                        size="mini"
                        style="width: 190px;"></el-input>
            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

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
               row-id="id">
      <vxe-table-column type="seq"
                        title="序号"
                        align="center"
                        width="55" />
      <vxe-table-column field="material.mainPic"
                        title="主图"
                        align="center"
                        key="20"
                        width="60">
        <template slot-scope="scope">
          <el-image style="width: 30px; height: 30px"
                    :src="scope.row.material.mainPicUrl"
                    fit="cover"
                    v-if="!!scope.row.material && !!scope.row.material.mainPicUrl"
                    :preview-src-list="[scope.row.material.mainPicUrl]"></el-image>
          <span v-else></span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="material.number"
                        title="物料编码"
                        align="center"
                        min-width="160">
        <template #default="{ row }">
          <span @click="toMtrl(row)"
                style="color: #1890ff; cursor: pointer;">{{ row.material.number }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="material.name"
                        title="物料名称"
                        align="center"
                        min-width="160" />
      <vxe-table-column field="material.materialGroup"
                        title="物料类别"
                        align="center"
                        width="80">
        <template slot-scope="scope">
          <span style="color: #409EFF;"
                v-if="scope.row.material.materialGroup == 0">成品</span>
          <span style="color: #F56C6C;"
                v-if="scope.row.material.materialGroup == 1">辅料</span>
          <span style="color: #67C23A;"
                v-if="scope.row.material.materialGroup == 2">原材料</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="color"
                        title="颜色/色号"
                        align="center"
                        width="100" />
      <vxe-table-column field="specification"
                        title="规格"
                        align="center"
                        width="100" />
      <vxe-table-column field="material.unitName"
                        title="单位"
                        align="center"
                        width="60" />
      <vxe-table-column field="qty"
                        title="库存"
                        align="center"
                        width="80" />
      <vxe-table-column field="repositoryName"
                        title="仓库"
                        align="center"
                        width="80" />
      <vxe-table-column field="positionName"
                        title="货位"
                        align="center"
                        width="80" />
      <vxe-table-column field="piQty"
                        title="匹数"
                        align="center"
                        width="60" />
      <vxe-table-column field="lot"
                        title="包号"
                        align="center"
                        width="120" />
      <vxe-table-column field="price"
                        title="单价(元)"
                        align="center"
                        width="80" />
    </vxe-table>
    <vxe-pager :loading="loading"
               align="left"
               :current-page="tablePage.current"
               :page-size="tablePage.size"
               :total="tablePage.total"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
               @page-change="handlePageChange"></vxe-pager>

    <mtrlSelDialog ref="mtrlSelDialog"
                   :selMode="true"
                   :selStatus="'2'"
                   :selMultiple="selMtrlMultiple"
                   @chooseData="handleRetMtrl"></mtrlSelDialog>

    <rawMaterialMainDialog ref="rawMaterialMainDialog"></rawMaterialMainDialog>

    <auxMaterialMainDialog ref="auxMaterialMainDialog"></auxMaterialMainDialog>

    <finMaterialMainDialog ref="finMaterialMainDialog"></finMaterialMainDialog>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { page, exportInventory } from "@/api/inv/invInventory";
import { listForSelect } from "@/api/basedata/material";
import { list as repositoryList } from "@/api/basedata/repository";

import mtrlSelDialog from "@/views/basedata/material/components/listDialog.vue";

export default {
  name: "invInventoryList",
  props: {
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
    mtrlSelDialog,
    rawMaterialMainDialog: () =>
      import("@/views/basedata/material/rawMaterial/mainDialog.vue"),
    auxMaterialMainDialog: () =>
      import("@/views/basedata/material/auxMaterial/mainDialog.vue"),
    finMaterialMainDialog: () =>
      import("@/views/basedata/material/finMaterial/mainDialog.vue"),
  },
  data() {
    return {
      loading: false,
      openVal: false,
      sup_this: this,
      materialGroupOptions: [
        {
          label: "成品",
          value: 0,
        },
        {
          label: "辅料",
          value: 1,
        },
        {
          label: "原材料",
          value: 2,
        },
      ],
      repositoryOptions: [],
      materialGroupArr: [],
      repositoryArr: [],
      queryParams: {
        inMaterialGroup: null,
        colorLike: null,
        specificationLike: null,
        productId: null,
        productIds: null,
        repositoryId: null,
        repositoryIds: null,
        lotLike: null,
        current: 1,
        size: 50,
      },
      mtrlVal: null,
      selMtrlMultiple: false,
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
    };
  },
  created() {
    this.repositoryOptions = [];
    repositoryList().then((res) => {
      res.data.map((r) => {
        this.repositoryOptions.push(r);
      });
    });

    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    queryMtrl(queryString, cb) {
      this.queryParams.productId = null;

      let params = {
        commFilter: queryString,
      };
      listForSelect(params)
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
    handleSelMtrl(item) {
      this.queryParams.productId = item.id;
      this.mtrlVal = item.number + "  " + item.name;
    },
    clearMtrl() {
      this.queryParams.productId = null;
      this.mtrlVal = null;
    },
    chooseMtrl() {
      this.$refs.mtrlElac.activated = false;

      this.selMtrlMultiple = false;

      this.$refs.mtrlSelDialog.dialog = true;
    },
    handleRetMtrl(data) {
      if (!!this.selMtrlMultiple) {
      } else {
        this.queryParams.productId = data.id;
        this.mtrlVal = data.number + "  " + data.name;
      }

      this.$refs.mtrlSelDialog.dialog = false;
    },
    checkPermission,
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      this.queryParams.inMaterialGroup = this.materialGroupArr.join(",");
      this.queryParams.repositoryIds = this.repositoryArr.join(",");

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;
      page(this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          this.loading = false;
        })
        .catch((err) => {
          console.log(err);
          this.loading = false;
        });
    },
    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.materialGroupArr = [];
      this.repositoryArr = [];
      this.queryParams = {
        inMaterialGroup: null,
        colorLike: null,
        specificationLike: null,
        productId: null,
        productIds: null,
        repositoryId: null,
        repositoryIds: null,
        lotLike: null,
        current: 1,
        size: 50,
      };
      this.mtrlVal = null;
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    handleExport() {
      this.queryParams.inMaterialGroup = this.materialGroupArr.join(",");
      this.queryParams.repositoryIds = this.repositoryArr.join(",");
      this.loading = true;
      exportInventory(this.queryParams).then((res) => {
        this.loading = false;
        if (res) {
          const blob = new Blob([res.data], {
            type: "application/vnd.ms-excel",
          }); // 处理文档流
          const fileName = "即时库存.xlsx";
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
      }).catch((err) => {
        this.$message.error("导出失败！");
        this.loading = false;
      });
    },
    toMtrl(row) {
      if (row.material.materialGroup == 0) {
        // 成品
        this.$refs.finMaterialMainDialog.id = row.material.id;
        this.$refs.finMaterialMainDialog.isRead = true;
        this.$refs.finMaterialMainDialog.dialogStatus = "view";
        this.$refs.finMaterialMainDialog.isDialog = true;
        this.$refs.finMaterialMainDialog.dialogVisible = true;
      } else if (row.material.materialGroup == 1) {
        // 辅料
        this.$refs.auxMaterialMainDialog.id = row.material.id;
        this.$refs.auxMaterialMainDialog.isRead = true;
        this.$refs.auxMaterialMainDialog.dialogStatus = "view";
        this.$refs.auxMaterialMainDialog.isDialog = true;
        this.$refs.auxMaterialMainDialog.dialogVisible = true;
      } else if (row.material.materialGroup == 2) {
        // 原材料
        this.$refs.rawMaterialMainDialog.id = row.material.id;
        this.$refs.rawMaterialMainDialog.isRead = true;
        this.$refs.rawMaterialMainDialog.dialogStatus = "view";
        this.$refs.rawMaterialMainDialog.isDialog = true;
        this.$refs.rawMaterialMainDialog.dialogVisible = true;
      }
    },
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
