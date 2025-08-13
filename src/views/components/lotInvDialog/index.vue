<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialog" title="选择" destroy-on-close width="80%"
    top="50px" :close-on-click-modal="false" @open="handleOpen">

    <el-button size="mini" type="primary" plain :loading="loading" @click="handleReturnData">返回数据</el-button>

    <vxe-toolbar :refresh="{ query: handleSearch }" custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">编码：</span>
              <el-input v-model="queryParams.number" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">名称：</span>
              <el-input v-model="queryParams.name" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.color" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specification" clearable size="mini" style="width:190px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">数据状态：</span>
              <el-select v-model="statusArr" multiple clearable size="mini" style="width:180px">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading"
                style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel" type="primary" size="mini" :loading="loading"
                style="margin-left: 10px;">重置</el-button>
            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber"
      show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id"
      :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange"
      @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox" align="center" width="55" v-if="!!selMultiple" />
      <vxe-table-column type="seq" align="center" width="55" title="序号">
      </vxe-table-column>
      <vxe-table-column field="lot" title="包号" align="center" type="expand">
        <template #default="{ row }">
          {{ row.lot }}
        </template>
        <template #content="{ row }">
          <el-card id="secondCard" style="margin: 10px;">
            <div slot="header" class="clearfix">
              <span>物料详情</span>
            </div>
            <vxe-table :data="row.materials" border size="mini" resizable show-overflow highlight-hover-row
              highlight-current-row>
              <vxe-table-column field="materialNumber" title="物料编码" align="center"></vxe-table-column>
              <vxe-table-column field="materialName" title="物料名称" align="center"></vxe-table-column>
              <vxe-table-column field="materialGroup" title="类别" align="center">
                <template slot-scope="scope">
                  <span style="color: #F56C6C;" v-if="scope.row.materialGroup == 1">辅料</span>
                  <span style="color: #67C23A;" v-if="scope.row.materialGroup == 2">原材料</span>
                </template>
              </vxe-table-column>
              <vxe-table-column field="unitName" title="单位" align="center"></vxe-table-column>
              <vxe-table-column field="mainPic" title="主图" align="center">
                <template slot-scope="scope">
                  <el-image style="width: 60px; height: 60px" :src="scope.row.mainPicUrl" fit="cover"
                    v-if="!!scope.row.mainPicUrl" :preview-src-list="[scope.row.mainPicUrl]"></el-image>
                  <span v-else></span>
                </template>
              </vxe-table-column>
              <vxe-table-column field="color" title="颜色" align="center"></vxe-table-column>
              <vxe-table-column field="specification" title="规格" align="center"></vxe-table-column>
              <vxe-table-column field="qty" title="数量" align="center"></vxe-table-column>
              <vxe-table-column field="price" title="单价" align="center"></vxe-table-column>
              <vxe-table-column field="piQty" title="卷数" align="center"></vxe-table-column>
            </vxe-table>
          </el-card>
        </template>
      </vxe-table-column>
      <vxe-table-column field="repositoryName" title="仓库" align="center" />
      <vxe-table-column field="positionName" title="货位" align="center">
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size"
      :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
      @page-change="handlePageChange"></vxe-pager>

  </el-dialog>
</template>

<script>
import { getPageByLot } from "@/api/inv/invInventory";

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
  },
  data() {
    return {
      dialog: false,
      loading: false,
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
        inMaterialGroup: null,
        number: null,
        name: null,
        color: null,
        specification: null,
        status: null,
        inStatus: null,
        current: 1,
        size: 50,
      },
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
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
      console.log(
        "🚀 ~ file: listDialog.vue:256 ~ handleReturnData ~ data:",
        data
      );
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
    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.queryParams = {
        inMaterialGroup: null,
        number: null,
        name: null,
        color: null,
        specification: null,
        status: null,
        inStatus: null,
        current: 1,
        size: 50,
      };
    },
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      if (!!this.selMode && !!this.selStatus && this.selStatus != "") {
        this.queryParams.inStatus = this.selStatus;
      } else {
        this.queryParams.inStatus = this.statusArr.join(",");
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;

      getPageByLot(this.queryParams)
        .then((res) => {
          console.log("🚀 ~ .then ~ res:", res)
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
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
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
          (item) => item.id !== row.id
        );
      }
      console.log("🚀 ~ checkboxChange ~ this.selectionRows:", this.selectionRows)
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
  },
};
</script>

<style scoped>
::v-deep .el-dialog__body {
  padding: 0px 20px;
}
</style>