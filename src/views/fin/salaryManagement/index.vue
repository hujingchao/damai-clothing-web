<template>
  <div class="app-container">
    <el-form ref="queryFormRef"
             :model="queryParams"
             inline>
      <el-row justify="space-between"
              type="flex">
        <el-col :span="20">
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

          <el-form-item label="部门"
                        prop="deptIds">
            <el-select v-model="queryParams.deptIds"
                       placeholder="搜索部门"
                       multiple
                       clearable
                       filterable
                       size="mini"
                       style="width: 200px;">
              <el-option v-for="item in deptOptions"
                         :key="item.id"
                         :label="item.name"
                         :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="员工"
                        prop="staffIds">
            <el-select v-model="queryParams.staffIds"
                       placeholder="搜索员工"
                       multiple
                       clearable
                       filterable
                       size="mini"
                       style="width: 200px;">
              <el-option v-for="item in staffOptions"
                         :key="item.id"
                         :label="item.nickname"
                         :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4" style="text-align: right;">
          <el-button type="primary"
                     @click="handleSearch(true)"
                     size="mini"
                     :loading="loading"
                     style="margin-left: 10px;">查询</el-button>
          <el-button @click="resetEvent"
                     type="primary"
                     size="mini"
                     style="margin-left: 10px;">重置</el-button>
          <el-button @click="exportEvent" type="success" size="mini" style="margin-left: 10px;">导出</el-button>
        </el-col>
      </el-row>
    </el-form>

    <el-table v-loading="loading"
              :data="tableData"
              border
              size="mini"
              resizable
              :max-height="heightNumber"
              ref="xTable"
              highlight-hover-row
              highlight-current-row
              :span-method="mergeSummary"
              show-footer
              show-summary
              :summary-method="getSummaries">
      <el-table-column type="index"
                       label="序号"
                       align="center"
                       width="55" />
      <el-table-column prop="staffNum"
                       label="员工编码"
                       align="center"
                       min-width="100">
      </el-table-column>
      <el-table-column prop="staffName"
                       label="员工名称"
                       align="center"
                       min-width="100">
      </el-table-column>
      <el-table-column prop="deptName"
                       label="部门"
                       align="center"
                       min-width="100">
      </el-table-column>
      <!-- <el-table-column prop="basicSalary"
                        label="基本薪资/月"
                        align="center"
                        min-width="140">
      </el-table-column> -->
      <el-table-column v-for="yearDto in columns"
                       :key="yearDto.year"
                       :label="yearDto.year + '年'"
                       align="center">
        <el-table-column v-for="month in yearDto.month"
                         :key="yearDto.year + '-' + month"
                         :prop="yearDto.year + '-' + month"
                         :label="month + '月'"
                         align="center"
                         min-width="60">
          <template #default="{row}">
            <span>{{row.pieceRates[yearDto.year + '-' + month]}}</span>
          </template>
        </el-table-column>
      </el-table-column>
      <el-table-column prop="allSalary"
                       label="总工资"
                       align="center"
                       min-width="80" />
    </el-table>
  </div>
</template>

<script>
import { listStaffSalary, exportStaffSalary } from "@/api/fin/staffSalary";
import { list as listDepts } from "@/api/system/dept"
import { getAllUsers } from "@/api/system/user"

import { getYearFirstDay, getYearLastDay } from '@/utils'

export default {
  name: "salaryManagement",
  data() {
    return {
      /** 加载中 */
      loading: false,
      /** 部门options */
      deptOptions: [],
      /** 员工options */
      staffOptions: [],
      showAllQueryParams: false,
      /** 过滤条件 */
      queryParams: {
        deptIds: [],
        staffIds: [],
        filterDateArr: [],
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
      /** 动态列 */
      columns: [],
      heightNumber: 600,
    };
  },
  created() {
    this.queryParams.filterDateArr = [getYearFirstDay(), getYearLastDay()]
    this.handleSearch(true);
    this.listDepts();
    this.listStaffs();
    this.heightNumber = document.body.clientHeight - 190;
  },
  methods: {
    /** 查询部门 */
    listDepts() {
      listDepts({ queryMode: 'list' }).then((res) => {
        this.deptOptions = res.data;
      });
    },
    /** 查询员工 */
    listStaffs() {
      getAllUsers().then((res) => {
        this.staffOptions = res.data;
      });
    },
    /** 查询 */
    handleSearch() {
      this.loading = true;
      listStaffSalary(this.queryParams).then((res) => {
        this.tableData = res.data.data;
        this.columns = res.data.columns
        this.loading = false;
        this.$refs.xTable.updateFooter()
      }).catch((err) => {
        this.loading = false;
      });
    },
    /** 重置 */
    resetEvent() {
      this.$refs.queryFormRef.resetFields();
      this.handleSearch(true);
    },
    sumNum(list, field) {
      let count = 0;
      list.forEach((item) => {
        let itemNum = isNaN(Number(item[field])) ? 0 : Number(item[field]);
        count = this.$accAdd(count, itemNum)
      });
      return count;
    },
    /** 合计行 */
    getSummaries({ columns, data }) {
      const sums = [];
      columns.map((column, columnIndex) => {
        if (columnIndex == 0) {
          sums[columnIndex] = "合计"
        } else if (columnIndex != columns.length - 1 && columnIndex > 3) {
          let count = 0;
          data.forEach((item) => {
            let itemNum = isNaN(Number(item.pieceRates[column.property])) ? 0 : Number(item.pieceRates[column.property]);
            count = this.$accAdd(count, itemNum)
          });
          sums[columnIndex] = count
        } else if (columnIndex == columns.length - 1) {
          sums[columnIndex] = `${this.sumNum(data, column.property)}`
        } else {
          sums[columnIndex] = ''
        }
      })
      return sums;
    },
    /** 合并合计行单元格 */
    mergeSummary({ row, column, rowIndex, columnIndex }) {
      this.$nextTick(() => {
        if (this.$refs.xTable.$el) {
          let current = this.$refs.xTable.$el
            .querySelector(".el-table__footer-wrapper")
            .querySelector(".el-table__footer");
          let cell = current.rows[0].cells;
          cell[0].style.textAlign = "center"; // 合计行第一列字段居中显示。
          cell[1].style.display = "none"; // 隐藏被合并的单元格，不隐藏的话还会占着位置。
          cell[2].style.display = "none"; // 隐藏被合并的单元格，不隐藏的话还会占着位置。
          cell[3].style.display = "none"; // 隐藏被合并的单元格，不隐藏的话还会占着位置。
          cell[0].colSpan = "4"; // 合并单元格
        }
      });
    },
    /** 导出 */
    exportEvent() {
      this.loading = true;
      exportStaffSalary(this.queryParams)
        .then((res) => {
          this.loading = false;
          if (res) {
            const blob = new Blob([res.data], {
              type: "application/vnd.ms-excel",
            }); // 处理文档流
            const fileName = "工资管理.xlsx";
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