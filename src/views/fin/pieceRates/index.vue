<template>
  <div class="app-container">
    <el-form ref="queryFormRef" :model="queryParams" inline>
      <el-row justify="space-between" type="flex">
        <el-col :span="18">

          <el-form-item label="日期" prop="filterDateArr">
            <el-date-picker v-model="queryParams.filterDateArr" type="daterange" align="right" unlink-panels value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" :picker-options="pickerOptions" size="mini" style="width: 220px;">
            </el-date-picker>
          </el-form-item>

          <el-form-item label="部门" prop="deptIds">
            <el-select v-model="queryParams.deptIds" placeholder="搜索部门" multiple clearable filterable size="mini" style="width: 200px;">
              <el-option v-for="item in deptOptions" :key="item.id" :label="item.name" :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="员工" prop="staffIds">
            <el-select v-model="queryParams.staffIds" placeholder="搜索员工" multiple clearable filterable size="mini" style="width: 200px;">
              <el-option v-for="item in staffOptions" :key="item.id" :label="item.nickname" :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" plain :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'" @click="openVal = !openVal" size="mini" :loading="loading" style="margin-left: 10px;">{{
      !!openVal ? '收起'
        : '展开' }}</el-button>
          <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
          <el-button @click="resetEvent" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
          <el-button @click="handleExport" type="success" size="mini" style="margin-left: 10px;">导出</el-button>
        </el-col>
      </el-row>

      <el-row style="margin: 10px 0;" v-if="!!openVal">
        <el-form-item label="商家编码" prop="number">
          <el-input v-model="queryParams.number" clearable placeholder="请输入商家编码" />
        </el-form-item>
        <el-form-item label="产品名称" prop="productName">
          <el-input v-model="queryParams.productName" clearable placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="产品颜色" prop="color">
          <el-input v-model="queryParams.color" clearable placeholder="请输入产品颜色" />
        </el-form-item>
        <el-form-item label="产品规格" prop="specification">
          <el-input v-model="queryParams.specification" clearable placeholder="请输入产品规格" />
        </el-form-item>
      </el-row>
      <el-row style="margin: 10px 0;" v-if="!!openVal">
        <el-form-item label="工序" prop="specification">
          <el-autocomplete ref="itemProcedureNumElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="queryParams.procedureName" :fetch-suggestions="((queryString, cb) => { queryProcedure(queryString, cb) })" @select="handleSelProcedure" style="width: 220px;" placeholder="请选择 工序">
            <i slot="suffix" v-if="!!queryParams.procedureId" class="el-icon-circle-close el-input__icon" @click="clearRowProcedure" />
          </el-autocomplete>
        </el-form-item>
      </el-row>
    </el-form>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" ref="xTable" highlight-hover-row highlight-current-row row-id="id" show-footer :footer-method="footerMethod" :checkbox-config="{ range: true, trigger: 'row' }">
      <vxe-table-column type="seq" title="序号" align="center" width="55" />
      <vxe-table-column field="staffNum" title="员工编码" align="center" min-width="100">
      </vxe-table-column>
      <vxe-table-column field="staffName" title="员工名称" align="center" min-width="100">
      </vxe-table-column>
      <vxe-table-column field="deptName" title="部门" align="center" min-width="100">
      </vxe-table-column>
      <vxe-table-column field="reportTime" title="汇报日期" align="center" width="110">
        <template #default="{ row }">
          <span>{{ row.reportTime | dateFilter }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="ticketNo" title="工票号" align="center" min-width="80" />
      <vxe-table-column field="procedureName" title="工序" align="center" min-width="80" />
      <vxe-table-column field="price" title="工价" align="center" min-width="80" />
      <vxe-table-column field="realReportedQty" title="上数汇报数量" align="center" min-width="80" />
      <vxe-table-column field="qty" title="数量" align="center" min-width="80" />
      <vxe-table-column field="isInStock" title="是否收货" align="center" min-width="80">
        <template v-slot="{ row }">
          <span v-if="row.isInStock">是</span>
          <span v-if="!row.isInStock">否</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="predictAmount" title="预估工资" align="center" min-width="80">
        <template v-slot="{ row }">
          <span v-if="row.isInStock">{{ row.amount }}</span>
          <span v-if="!row.isInStock">{{ row.predictAmount }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="amount" title="工资" align="center" min-width="80" />
      <vxe-table-column field="number" title="商家编码" align="center" min-width="100" />
      <vxe-table-column field="productName" title="产品名称" align="center" min-width="100" />
      <vxe-table-column field="color" title="产品颜色" align="center" min-width="100" />
      <vxe-table-column field="specification" title="产品规格" align="center" min-width="100" />
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>
  </div>
</template>

<script>
import { list as procedureList } from "@/api/basedata/procedure";
import { pagePieceRates, exportPieceRate } from "@/api/fin/staffSalary";
import { list as listDepts } from "@/api/system/dept";
import { getAllUsers } from "@/api/system/user";
export default {
  name: "pieceRates",
  data() {
    return {
      openVal: false,
      /** 加载中 */
      loading: false,
      /** 部门options */
      deptOptions: [],
      /** 员工options */
      staffOptions: [],
      /** 分页参数 */
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      showAllQueryParams: false,
      /** 过滤条件 */
      queryParams: {
        deptIds: [],
        staffIds: [],
        filterDateArr: [],
        number: null,
        productName: null,
        color: null,
        specification: null,
        procedureId: null,
        procedureName: null,
        procedureNumber: null,
        procedureRemark: null,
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
    };
  },
  created() {
    this.handleSearch(true);
    this.listDepts();
    this.listStaffs();
    this.heightNumber = document.body.clientHeight - 190;
  },
  methods: {
    handleExport() {
      this.loading = true;
      exportPieceRate(this.queryParams)
        .then((res) => {
          console.log("🚀 ~ .then ~ res:", res);
          this.loading = false;
          if (res) {
            const blob = new Blob([res.data], {
              type: "application/vnd.ms-excel",
            }); // 处理文档流
            const fileName = "计件工资表.xlsx";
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
        })
        .catch((err) => {
          this.$message.error("导出失败！");
          this.loading = false;
        });
    },
    /** 查询部门 */
    listDepts() {
      listDepts({ queryMode: "list" }).then((res) => {
        this.deptOptions = res.data;
      });
    },
    /** 查询员工 */
    listStaffs() {
      getAllUsers().then((res) => {
        this.staffOptions = res.data;
      });
    },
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
      pagePieceRates(this.tablePage, this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    /** 重置 */
    resetEvent() {
      (this.queryParams = {
        deptIds: [],
        staffIds: [],
        filterDateArr: [],
        number: null,
        productName: null,
        color: null,
        specification: null,
        procedureId: null,
        procedureName: null,
        procedureNumber: null,
        procedureRemark: null,
      }),
        this.handleSearch(true);
    },
    queryProcedure(queryString, cb) {
      this.queryParams.procedureId = null;
      this.queryParams.procedureName = null;
      this.queryParams.procedureRemark = null;
      let params = {
        commFilter: queryString,
      };
      procedureList(params)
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
    handleSelProcedure(e) {
      this.queryParams.procedureId = e.id;
      this.queryParams.procedureNumber = e.number;
      this.queryParams.procedureName = e.name;
      this.queryParams.procedureRemark = e.remark;
    },
    clearRowProcedure(e) {
      this.queryParams.procedureId = null;
      this.queryParams.procedureNumber = null;
      this.queryParams.procedureName = null;
      this.queryParams.procedureRemark = null;
    },
    /** 合计行 */
    footerMethod({ columns, data }) {
      return [
        columns.map((column, columnIndex) => {
          if (columnIndex === 0) {
            return "合计";
          }
          if (
            column.field === "predictAmount" ||
            column.field === "amount" ||
            column.field === "qty"
          ) {
            return this.sumNum(data, column.field);
          }
          return null;
        }),
      ];
    },
    sumNum(list, field) {
      let count = 0;
      list.forEach((item) => {
        count = this.$accAdd(count, item[field] ? item[field] : 0);
      });
      return count;
    },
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