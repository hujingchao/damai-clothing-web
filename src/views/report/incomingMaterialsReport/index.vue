<template>
  <div class="app-container">
    <vxe-toolbar>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">统计月份：</span>
              <el-date-picker value-format="yyyy-MM" type="month" v-model="queryParams.month" placeholder="请选择统计月份" size="mini" style="width: 190px;"></el-date-picker>

              <!-- 
              <span style="font-weight: 600; margin-left: 10px;">物料档案：</span>
              <el-autocomplete ref="mtrlElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="mtrlVal" :fetch-suggestions="queryMtrl" @select="handleSelMtrl" style="width: 260px;">
                <i slot="suffix" v-if="!!mtrlVal" class="el-icon-circle-close el-input__icon" @click="clearMtrl" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">物料类别：</span>
              <el-select v-model="materialGroupArr" placeholder="搜索物料类别" multiple clearable filterable size="mini" style="width: 190px;">
                <el-option v-for="item in materialGroupOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.colorLike" placeholder="搜索颜色/色号" clearable size="mini" style="width: 190px;"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specificationLike" placeholder="搜索规格" clearable size="mini" style="width: 190px;"></el-input>

              <el-button type="primary" plain :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'" @click="openVal = !openVal" size="mini" :loading="loading" style="margin-left: 10px;">{{ !!openVal ? '收起'
                  :
                  '展开' }}</el-button> -->
              <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
              <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button>
            </el-row>

            <!-- <el-row style="margin-top: 10px;" v-if="!!openVal">
              <span style="font-weight: 600;">仓库：</span>
              <el-select v-model="repositoryArr" placeholder="搜索仓库" multiple clearable filterable size="mini" style="width: 300px;">
                <el-option v-for="item in repositoryOptions" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>

              <span style="font-weight: 600; margin-left: 10px;">包号：</span>
              <el-input v-model="queryParams.lotLike" placeholder="搜索包号" clearable size="mini" style="width: 190px;"></el-input>
            </el-row> -->
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <el-tabs v-model="selectType" @tab-click="handleClick">
      <el-tab-pane label="原材料" name="原材料">
        <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable1" highlight-hover-row highlight-current-row row-id="id"  show-footer  :footer-method="footerMethod" :footer-span-method="footerRowspanMethod" >
          <vxe-table-column type="seq" title="序号" align="center" width="55" fixed="left" />
          <vxe-table-column field="productName" title="布料名称" align="center" width="120" fixed="left" />
          <vxe-table-column field="specification" title="规格" align="center" width="100" fixed="left" />
          <vxe-table-column field="color" title="色号" align="center" width="80" fixed="left" />

          <template>
            <vxe-colgroup align="center"  :title="item.dateStr" v-for="(item ,index) in columns" :key="index">
              <vxe-table-column  :field="'itemList['+index+'].piQty'" title="匹数" align="center" width="80">
                <template v-slot="{row}">
                  <span>{{row.itemList[index].piQty}}</span>
                </template>
              </vxe-table-column>

              <vxe-table-column :field="'itemList['+index+'].qty'" title="重量" align="center" width="80">
                <template v-slot="{row}">
                  <span>{{row.itemList[index].qty}}</span>
                </template>
              </vxe-table-column>
            </vxe-colgroup>
          </template>
          <vxe-colgroup align="center" title="总计">
            <vxe-table-column field="totalPiQty" title="匹数" align="center" width="80">
              <template v-slot="{row}">
                <span>{{row.totalPiQty}}</span>
              </template>
            </vxe-table-column>

            <vxe-table-column field="totalQty" title="重量" align="center" width="80">
              <template v-slot="{row}">
                <span>{{row.totalQty}}</span>
              </template>
            </vxe-table-column>
          </vxe-colgroup>

        </vxe-table>
        <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>
      </el-tab-pane>
      <el-tab-pane label="辅料" name="辅料">

        <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable2" highlight-hover-row highlight-current-row row-id="id" show-footer  :footer-method="footerMethod" :footer-span-method="footerRowspanMethod">
          <vxe-table-column type="seq" title="序号" align="center" width="55" />
          <vxe-table-column field="productName" title="布料名称" align="center" width="120" />
          <vxe-table-column field="specification" title="规格" align="center" width="100" />
          <vxe-table-column field="color" title="色号" align="center" width="80" />

          <vxe-table-column align="center" width="80" :field="'itemList['+index+'].qty'" :title="item.dateStr" v-for="(item ,index) in columns" :key="index">
            <template  v-slot="{row}">
              <span>{{row.itemList[index].qty}}</span>
            </template>
          </vxe-table-column>

          <vxe-table-column field="totalQty" title="总计" align="center" width="80">
            <template v-slot="{row}">
              <span>{{row.totalQty}}</span>
            </template>
          </vxe-table-column>

        </vxe-table>
        <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

      </el-tab-pane>
    </el-tabs>

  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { page } from "@/api/inv/invInventory";
import { materialsReportPage,materialsReportExport } from "@/api/report/report";

import { transDateFormat } from "@/api/guid";

import { listForSelect } from "@/api/basedata/material";
import { list as repositoryList } from "@/api/basedata/repository";

export default {
  name: "incomingMaterialsReport",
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
  components: {},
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
      selectType: "原材料",
      queryParams: {
        month: transDateFormat(new Date(),"yyyy-MM"),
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
    handleClick() {
      this.handleSearch(true);
    },

    footerMethod({ columns, data }) {

      return [
        columns.map((column, columnIndex) => {
          if(columnIndex === 0){
            return null
          }
          if (columnIndex === 1) {
            return "合计";
          }

          if (
            ![
              "seq",
              "productName",
              "specification",
              "color",
            ].includes(column.property)
          ) {
            return this.sumNum(data, column.property).toFixed(2);
          }
          return null;
        })
      ];
    },



    sumNum(list, field) {
      let count = 0;

      if(field &&  field.includes("itemList")){
        list.forEach((item) => {
          count = this.$accAdd(count, eval('item.'+field) ? eval('item.'+field) : 0);
          
        });
      }
      else{
        list.forEach((item) => {
          count = this.$accAdd(count, item[field] ? item[field] : 0);
        });
      }
      return count;
    },


    footerRowspanMethod({ _rowIndex, _columnIndex }) {
      if (_rowIndex == 0) {
        if (_columnIndex == 1) {
          return { rowspan: 1, colspan: 3 };
        } else if (_columnIndex > 1 && _columnIndex <4) {
          return {
            rowspan: 0,
            colspan: 0,
          };
        }
      }
    },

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
          console.log("🚀 ~ file: index.vue:276 ~ queryMtrl ~ err:", err);
          cb([]);
        });
    },
    handleSelMtrl(item) {
      console.log("🚀 ~ handleSelMtrl ~ item:", item);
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
      if (!this.queryParams.month) {
        this.$message.warning("请选择要查询的月份！");
        return;
      }
      this.getColumns(this.queryParams.month);

      this.queryParams.inMaterialGroup = this.materialGroupArr.join(",");
      this.queryParams.repositoryIds = this.repositoryArr.join(",");

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.queryParams.selectType = this.selectType;
      this.loading = false;
      this.loading = true;
      materialsReportPage(this.queryParams)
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

    //获取查询月份的所有日期
    getColumns(selectMonth) {
      console.log("🚀 ~ getColumns ~ selectMonth:", selectMonth);
      const currentDate = new Date(selectMonth);
      const month = currentDate.getMonth();
      const year = currentDate.getFullYear();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const dates = [];
      for (let i = 0; i < daysInMonth; i++) {
        const date = new Date(year, month, i + 1);
        let dateStr = date.getMonth() + 1 + "月" + date.getDate() + "日";

        let a = {
          date:date,
          dateStr:dateStr
        }
        dates.push(a);
      }
      this.columns = dates;
      console.log("🚀 ~ getColumns ~ this.columns:", this.columns);
    },

    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.materialGroupArr = [];
      this.repositoryArr = [];
      this.queryParams = {
        month: transDateFormat(new Date(),"yyyy-MM"),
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

      materialsReportExport(this.queryParams).then((res)=>{
        const blob = new Blob([res.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }); // 处理文档流
        const fileName = "来料汇总表.xlsx";
        const elink = document.createElement("a");
        elink.download = fileName;
        elink.style.display = "none";
        elink.href = URL.createObjectURL(blob);
        document.body.appendChild(elink);
        elink.click();
        URL.revokeObjectURL(elink.href); // 释放URL 对象
        document.body.removeChild(elink);

      })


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
