<template>
  <div class="app-container">
    <vxe-toolbar>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              <span style="font-weight: 600;">时间：</span>
              <el-date-picker value-format="yyyy-MM-dd" type="daterange" v-model="filterDateArr"  range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" size="mini" style="width: 260px;"></el-date-picker>

              <span style="font-weight: 600; margin-left: 10px;">物料档案：</span>
              <el-autocomplete ref="mtrlElac" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="mtrlVal" :fetch-suggestions="queryMtrl" @select="handleSelMtrl" style="width: 260px;">
                <i slot="suffix" v-if="!!mtrlVal" class="el-icon-circle-close el-input__icon" @click="clearMtrl" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseMtrl" />
              </el-autocomplete>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.colorLike" placeholder="搜索颜色/色号" clearable size="mini" style="width: 190px;"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specificationLike" placeholder="搜索规格" clearable size="mini" style="width: 190px;"></el-input>

              <!-- 
              <el-button type="primary" plain :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'" @click="openVal = !openVal" size="mini" :loading="loading" style="margin-left: 10px;">{{ !!openVal ? '收起'
                  :
                  '展开' }}</el-button> -->
              <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
              <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button>
            </el-row>

        
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable1" highlight-hover-row highlight-current-row row-id="id"  show-footer :footer-method="footerMethod" :footer-span-method="footerRowspanMethod" >
          <vxe-table-column type="seq" title="序号" align="center" width="55" />
          <vxe-table-column field="cuttingDate" title="日期" align="center" width="160">
            <template slot-scope="scope">
              {{ scope.row.cuttingDate | dateFilter}}
              
            </template>
            </vxe-table-column>
          <vxe-table-column field="productName" title="产品名称" align="center" width="160" />
          <vxe-table-column field="color" title="颜色" align="center" width="160" />
          <vxe-table-column field="specification" title="尺码" align="center" width="160" />
          <vxe-table-column field="sumQty" title="裁床成品" align="center"  />
          <vxe-table-column field="finishQty" title="收货数" align="center"  />
          <vxe-table-column field="realPiQty" title="布料匹数" align="center"  />
          <vxe-table-column field="realQty" title="布料重量" align="center"  />
          <vxe-table-column field="usedQty" title="裁床用量" align="center"  />
          <vxe-table-column field="standardQty" title="标准用量" align="center"  />
          <vxe-table-column field="error" title="误差" align="center"  />
          <vxe-table-column field="errorRate" title="误差率(%)" align="center"  />

        

        </vxe-table>
        <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { cuttingTicketReportPage,cuttingTicketReportExport } from "@/api/report/report";

import { listForSelect } from "@/api/basedata/material";
export default {
  name: "prdCuttingTicketReport",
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
      
      filterDateArr: [],
      queryParams: {
        startDate:null,
        endDate:null,
        colorLike: null,
        specificationLike: null,
        productId: null,
        productIds: null,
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
    this.filterDateArr = [];
    var date = new Date();
    var dateAgo = new Date();
    dateAgo.setDate(date.getDate() - 180);
    var year = dateAgo.getFullYear();
    var month = dateAgo.getMonth() + 1;
    month = month > 9 ? month : "0" + month;
    var day = dateAgo.getDate(); //getDate() 方法可返回月份的某一天。也就是当前date的当前天数
    day = day > 9 ? day : "0" + day;
    var beginDate = year + "-" + month + "-" + day;
    this.filterDateArr.push(beginDate);
    this.queryParams.startDate = beginDate;

    var year1 = date.getFullYear();
    var month1 = date.getMonth() + 1;
    month1 = month1 > 9 ? month1 : "0" + month1;
    var day1 = date.getDate(); //getDate() 方法可返回月份的某一天。也就是当前date的当前天数
    day1 = day1 > 9 ? day1 : "0" + day1;
    var endDate = year1 + "-" + month1 + "-" + day1;
    this.filterDateArr.push(endDate);
    this.queryParams.endDate = endDate;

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
            [
              "sumQty",
              "finishQty",
              "realPiQty",
              "realQty",
              "error",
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
      if (this.filterDateArr && this.filterDateArr.length>0) {
        this.queryParams.startDate =  this.filterDateArr[0]
        this.queryParams.endDate =  this.filterDateArr[1]
      }else{
        this.queryParams.startDate =  null
        this.queryParams.endDate =  null
      }


      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = false;
      this.loading = true;
      cuttingTicketReportPage(this.queryParams)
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
      this.filterDateArr= [],
      this.queryParams = {
        startDate:null,
        endDate:null,
        colorLike: null,
        specificationLike: null,
        productId: null,
        productIds: null,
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

      cuttingTicketReportExport(this.queryParams).then((res)=>{
        const blob = new Blob([res.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }); // 处理文档流
        const fileName = "裁床统计报表.xlsx";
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
