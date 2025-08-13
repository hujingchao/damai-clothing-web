<template>
  <div class="app-container">
    <el-form ref="queryFormRef"
             label-width="120"
             :model="queryParams"
             inline>
      <el-row justify="space-between"
              type="flex">
        <el-col :span="18">

          <el-form-item label="日期"
                        prop="filterDateArr">
            <el-date-picker v-model="queryParams.filterDateArr"
                            type="daterange"
                            align="right"
                            unlink-panels
                            value-format="yyyy-MM-dd"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期"
                            :picker-options="pickerOptions"
                            size="mini"
                            style="width: 220px;">
            </el-date-picker>
          </el-form-item>

          <el-form-item label="单据类型"
                        prop="srcType">
            <el-select v-model="queryParams.srcType"
                       clearable
                       filterable
                       size="mini"
                       style="width: 200px;">
              <el-option v-for="item in srcTypeOptions"
                         :key="item"
                         :label="item"
                         :value="item">
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="商家编码"
                        prop="sjNumber">
            <el-input v-model="queryParams.sjNumber"
                      clearable
                      placeholder="请输入商家编码"
                      size="mini" />
          </el-form-item>
          <el-form-item label="物料类别"
                        prop="materialGroup">
            <el-select v-model="queryParams.materialGroup"
                       placeholder="搜索物料类别"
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
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-button type="primary"
                     plain
                     :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'"
                     @click="openVal = !openVal"
                     size="mini"
                     :loading="loading"
                     style="margin-left: 10px;">{{!!openVal ? '收起' : '展开' }}</el-button>
          <el-button type="primary"
                     @click="handleSearch(true)"
                     size="mini"
                     :loading="loading"
                     style="margin-left: 10px;">查询</el-button>
          <el-button @click="resetEvent"
                     type="primary"
                     size="mini"
                     style="margin-left: 10px;">重置</el-button>
          <el-button @click="exportEvent"
                     type="primary"
                     size="mini"
                     style="margin-left: 10px;">导出</el-button>
        </el-col>
      </el-row>

      <el-row style="margin: 10px 0;"
              v-if="!!openVal">

        <el-form-item label="产品名称"
                      prop="productName">
          <el-input v-model="queryParams.productName"
                    clearable
                    placeholder="请输入产品名称"
                    size="mini" />
        </el-form-item>
        <el-form-item label="产品颜色"
                      prop="color">
          <el-input v-model="queryParams.color"
                    clearable
                    placeholder="请输入产品颜色"
                    size="mini" />
        </el-form-item>
        <el-form-item label="产品规格"
                      prop="specification">
          <el-input v-model="queryParams.specification"
                    clearable
                    placeholder="请输入产品规格"
                    size="mini" />
        </el-form-item>
      </el-row>
    </el-form>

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
               row-id="id"
               :checkbox-config="{ range: true, trigger: 'row' }"
               :scroll-y="{ enabled: true}"
               show-footer
               :footer-method="footerMethod">
      <vxe-table-column type="seq"
                        title="序号"
                        align="center"
                        width="55" />
      <vxe-table-column field="materialGroupName"
                        title="商品分类"
                        align="center"
                        min-width="100">
      </vxe-table-column>
      <vxe-table-column field="productName"
                        title="商品名称"
                        align="center"
                        min-width="100">
      </vxe-table-column>
      <vxe-table-column field="productNum"
                        title="商品编码"
                        align="center"
                        min-width="100">
      </vxe-table-column>
      <vxe-table-column field="sjNumber"
                        title="商家编码"
                        align="center"
                        min-width="100">
      </vxe-table-column>
      <vxe-table-column field="bizDate"
                        title="日期"
                        align="center"
                        width="110">
        <template #default="{ row }">
          <span>{{ row.bizDate | dateFilter }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="lot"
                        title="包号"
                        align="center"
                        min-width="80" />
      <vxe-table-column field="color"
                        title="颜色"
                        align="center"
                        min-width="80" />
      <vxe-table-column field="specification"
                        title="规格型号"
                        align="center"
                        min-width="80" />
      <vxe-table-column field="srcType"
                        title="单据类型"
                        align="center"
                        min-width="100">
      </vxe-table-column>
      <vxe-table-column field="io"
                        title="出/入"
                        align="center"
                        min-width="100">
      </vxe-table-column>
      <vxe-table-column field="qty"
                        title="数量"
                        align="center"
                        min-width="80" />
      <vxe-table-column field="piQty"
                        title="匹数"
                        align="center"
                        min-width="80" />
      <vxe-table-column field="repositoryName"
                        title="仓库"
                        align="center"
                        min-width="100" />
      <vxe-table-column field="positionName"
                        title="仓位"
                        align="center"
                        min-width="100" />
    </vxe-table>
    <vxe-pager :loading="loading"
               align="left"
               :current-page="tablePage.current"
               :page-size="tablePage.size"
               :total="tablePage.total"
               :page-sizes="pageSizes"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
               @page-change="handlePageChange"></vxe-pager>
  </div>
</template>

<script>
import { page, exportInvIoBill } from "@/api/inv/invIoBill";
export default {
  name: "ioBill",
  data() {
    return {
      openVal: false,
      /** 加载中 */
      loading: false,
      /** 分页参数 */
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      pageSizes: [20, 50, 100, 500, 1000, 2000, 5000],
      /** 过滤条件 */
      queryParams: {
        filterDateArr: [],
        specification: null,
        color: null,
        productName: null,
        sjNumber: null,
        srcType: null,
        materialGroup: null
      },
      /** 时间控件配置参数 */
      pickerOptions: {
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit("pick", [start, end]);
            },
          },
        ],
      },
      /** 表格数据 */
      tableData: [],
      heightNumber: 600,
      srcTypeOptions: ['销售出库单', '裁床单-辅料', '裁床单-原材料', '采购入库单', '生产入库单'],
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
    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 190;
  },
  methods: {
    /** 翻页 */
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    /** 查询 */
    handleSearch(isReset = false) {
      if (isReset) {
        this.tablePage.current = 1;
      }

      this.loading = true;
      page(this.tablePage, this.queryParams).then((res) => {
        this.tablePage.total = res.data.total;
        this.tableData = res.data.records;

        this.loading = false;
      }).catch((err) => {
        this.loading = false;
      });
    },
    /** 重置 */
    resetEvent() {
      this.queryParams = {
        filterDateArr: [],
        specification: null,
        color: null,
        productName: null,
        sjNumber: null,
        srcType: null,
      },
        this.handleSearch(true);
    },
    /** 表尾合计 */
    footerMethod({ columns, data }) {
      const sums = [];
      columns.forEach((column, columnIndex) => {
        if (columnIndex === 0) {
          sums.push("合计");
        } else {
          let sumCell = null;
          switch (column.property) {
            case "qty":
            case "piQty":
              sumCell = this.XEUtilsSum(data, column.property);
              break;
          }
          sums.push(sumCell);
        }
      });
      // 返回一个二维数组的表尾合计
      return [sums];
    },
    XEUtilsSum(list, field) {
      var total = 0;
      for (var index = 0; index < list.length; index++) {
        let qty = Number(list[index][field] || 0)
        if (list[index].io == '出库') {
          qty = 0 - qty;
        }
        total += qty;
      }
      return total.toFixed(4);
    },
    /** 导出 */
    exportEvent() {
      this.loading = true;
      exportInvIoBill(this.queryParams).then((res) => {
        this.loading = false;
        if (res) {
          console.log("🚀 ~ exportInvIoBill ~ res:", res)
          const blob = new Blob([res.data], {
            type: "application/vnd.ms-excel",
          }); // 处理文档流
          const fileName = "物料收发明细账.xlsx";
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
    }
  },
};
</script>

<style scoped>
::v-deep .el-form-item {
  margin-bottom: 0;
}

.optionsCellClass {
  white-space: normal;
}

.el-dropdown-link {
  cursor: pointer;
  color: #409eff;
  margin-left: 10px;
}

.el-icon-arrow-down {
  font-size: 12px;
}
</style>