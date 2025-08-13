<template>
  <el-dialog v-dialogDrag
             :append-to-body="true"
             :visible.sync="visible"
             title="选择"
             destroy-on-close
             width="80%"
             top="50px"
             :close-on-click-modal="false"
             @open="handleOpen">

    <el-button size="mini"
               type="primary"
               plain
               :loading="loading"
               @click="handleReturnData">返回数据</el-button>

    <vxe-toolbar :refresh="{ query: handleSearch }"
                 custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600; margin-left: 10px;">物料类别：</span>
              <el-select v-model="materialGroupArr" placeholder="搜索物料类别" multiple clearable filterable size="mini" style="width: 190px;" :disabled="notChange">
                <el-option v-for="item in materialGroupOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600;">编码：</span>
              <el-input v-model="queryParams.productNum"
                        clearable
                        size="mini"
                        style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">名称：</span>
              <el-input v-model="queryParams.productName"
                        clearable
                        size="mini"
                        style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.color"
                        clearable
                        size="mini"
                        style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specification"
                        clearable
                        size="mini"
                        style="width:190px"></el-input>

              <el-button type="primary"
                         @click="handleSearch(true)"
                         size="mini"
                         :loading="loading"
                         style="margin-left: 10px;">查询</el-button>
              <el-button @click="resetForm"
                         type="primary"
                         size="mini"
                         :loading="loading"
                         style="margin-left: 10px;">重置</el-button>
            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-table :data="tableData"
               border
               ref="xTable"
               size="mini"
               resizable
               show-overflow
               :checkbox-config="{
                  range: true,
                  trigger: 'row'
                 }"
               highlight-hover-row
               highlight-current-row
               @cell-dblclick="dbClick"
               @checkbox-change="checkboxChange"
               @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column v-if="selMultiple"
                        type="checkbox"
                        width="55"
                        align="center"></vxe-table-column>
      <vxe-table-column field="productNum"
                        title="物料编码"
                        align="center"></vxe-table-column>
      <vxe-table-column field="productName"
                        title="物料名称"
                        align="center"></vxe-table-column>
      <vxe-table-column field="unitName"
                        title="单位"
                        align="center"></vxe-table-column>
      <vxe-table-column field="mainPicUrl"
                        title="主图"
                        align="center">
        <template slot-scope="scope">
          <el-image style="width: 60px; height: 60px"
                    :src="scope.row.mainPicUrl"
                    fit="cover"
                    v-if="!!scope.row.mainPicUrl"
                    :preview-src-list="[scope.row.mainPicUrl]"></el-image>
          <span v-else></span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="color"
                        title="颜色"
                        align="center"></vxe-table-column>
      <vxe-table-column field="specification"
                        title="规格"
                        align="center"></vxe-table-column>
      <vxe-table-column field="qty"
                        title="数量"
                        align="center"></vxe-table-column>
      <vxe-table-column field="price"
                        title="单价"
                        align="center"></vxe-table-column>
      <vxe-table-column field="repositoryName"
                        title="仓库"
                        align="center"></vxe-table-column>
      <vxe-table-column field="positionName"
                        title="仓位"
                        align="center"></vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading"
               align="left"
               :current-page="tablePage.current"
               :page-size="tablePage.size"
               :total="tablePage.total"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
               @page-change="handlePageChange"></vxe-pager>

  </el-dialog>
</template>

<script>
import { pageForPackage } from "@/api/inv/invInventory";

export default {
  components: {},
  props: {
    selStatus: {
      type: String,
      default: "",
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
    selectedIds: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
      queryParams: {
        productNum: null,
        productName: null,
        color: null,
        specification: null,
      },
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
      materialGroupArr: [],
      notChange:false,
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
    };
  },
  created() {
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    handleOpen() {
      this.handleSearch(true);
    },
    handleReturnData(data) {
      if (this.selMultiple) {
        let selRows = this.selectionRows;
        if (!!selRows && selRows.length > 0) {
          this.$emit("chooseData", selRows);
          this.visible = false
          this.tableData.splice(0)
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
          this.visible = false
          this.tableData.splice(0)
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      }
    },
    resetForm() {
      this.queryParams = {
        number: null,
        name: null,
        color: null,
        specification: null,
      };
      this.tablePage = {
        current: 1,
        size: 50,
        total: 0,
      }
      this.handleSearch(true);
    },
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }
      this.queryParams.inMaterialGroup = this.materialGroupArr;
      let data = {
        ...this.queryParams,
        selectedIds: this.selectedIds
      }
      this.loading = true;

      pageForPackage(this.tablePage, data).then((res) => {
        this.tablePage.total = res.data.total;
        this.tableData = res.data.records;

        if (!!isReset) {
          if (!!this.$refs.xTable) {
            this.$refs.xTable.clearCheckboxReserve();
          }
          this.selectionRows = [];
        }
      }).finally((err) => {
        this.loading = false;
      });
    },
    dbClick(item) {
      if (item.row && !this.selMultiple) {
        this.$emit("chooseData", item.row);
        this.visible = false;
        this.tableData.splice(0)
      }
      if (this.selMultiple) {
        let rows = this.$refs.xTable.getCheckboxRecords(true);
        let has = rows.some((t) => {
          if (t.id === item.row.id) {
            return true;
          }
        });
        if (!has) {
          rows.push(item.row);
        }
        this.$emit("chooseData", rows);
        this.visible = false;
        this.tableData.splice(0)
      }
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    // 复选框事件(保留翻页选中的数据)
    checkboxChange({ checked, records, reserves, row }) {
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
          (item) => item.id !== row.id
        );
      }
    },
    //vxe复选框当前页全选中方法(保留翻页选中的数据)：
    selectAllCheckboxChange({ checked, records, reserves }) {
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
  },
};
</script>

<style scoped>
::v-deep .el-dialog__body {
  padding: 0px 20px;
}
</style>