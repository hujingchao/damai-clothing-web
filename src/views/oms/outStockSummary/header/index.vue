<template>
  <el-row>
    <span style="font-weight: 600;">出库日期：</span>
    <el-date-picker v-model="dateRange" type="daterange" align="right" unlink-panels range-separator="至"
      start-placeholder="开始日期" end-placeholder="结束日期" :picker-options="pickerOptions" size="mini" style="width: 220px;" value-format="yyyy-MM-dd">
    </el-date-picker>

    <span style="font-weight: 600; margin-left: 10px;">商家编码：</span>
    <el-input v-model="form.sjNumber" placeholder="搜索商家编码：" clearable size="mini" style="width: 190px;"></el-input>

    <span style="font-weight: 600; margin-left: 10px;">货品编码：</span>
    <el-input v-model="form.materialNumber" placeholder="搜索货品编码：" clearable size="mini" style="width: 190px;"></el-input>

    <span style="font-weight: 600; margin-left: 10px;">货品名称：</span>
    <el-input v-model="form.materialName" placeholder="搜索货品编码：" clearable size="mini" style="width: 190px;"></el-input>


    <el-button type="primary" @click="search(true)" size="mini" :loading="loading"
      style="margin-left: 10px;">查询</el-button>
    <el-button @click="reset" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
    <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button>
  </el-row>
</template>

<script>
import {exportOutStockSummary} from '@/api/oms/omsSaleOutStock'
import mtrlSelDialog from "@/views/basedata/material/components/listDialog.vue";
export default {
  components: {
    mtrlSelDialog,
  },
  name: "outStockSummary-header",
  props: {
    loading: {
      type: Boolean,
      required: true
    }
  },
  data() {
    var checkTime1 = (rule, val, callback) => {
      if (!val) {
        callback(new Error("请输入天数"));
      } else {
        callback();
      }
    };
    var checkTime2 = (rule, val, callback) => {
      if (!val) {
        callback(new Error("请输入天数"));
      } else {
        callback();
      }
    };
    return {
      pickerOptions: {
        onPick: ({ maxDate, minDate }) => {
          this.selectDate = minDate.getTime()
          if (maxDate) {
            this.selectDate = ''
          }
        },
        disabledDate: (time) => {
          if (this.selectDate !== '') {
            const one = 30 * 24 * 3600 * 1000
            const minTime = this.selectDate - one
            const maxTime = this.selectDate + one
            return time.getTime() < minTime || time.getTime() > maxTime
          }
        }
      },
      form: {

      },
      rules: {

      },
      iconClass: "fa fa-angle-double-right",
      dateRange: [],
      mtrlVal: null,
      selMtrlMultiple: false,
      openVal:false
    };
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
          console.log("🚀 ~ file: index.vue:276 ~ form ~ err:", err);
          cb([]);
        });
    },
    handleSelMtrl(item) {
      console.log("🚀 ~ handleSelMtrl ~ item:", item);
      this.form.productId = item.id;
      this.mtrlVal = item.number + "  " + item.name;
    },
    clearMtrl() {
      this.form.productId = null;
      this.mtrlVal = null;
    },
    chooseMtrl() {
      this.$refs.mtrlElac.activated = false;

      this.selMtrlMultiple = false;

      this.$refs.mtrlSelDialog.dialog = true;
    },
    search(isReset = false) {
      if (this.dateRange.length > 0) {
        this.form.cuttingStartDate = this.dateRange[0];
        this.form.cuttingEndDate = this.dateRange[1];
      } else {
        this.form.cuttingStartDate = null;
        this.form.cuttingEndDate = null;
      }
      this.$emit("search", this.form, isReset);
    },
    exportExcel() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.$emit("exportExcel", this.form);
        } else {
          return false;
        }
      });
    },
    handleExport(){
      exportOutStockSummary(this.form).then((res) => {
        console.log("🚀 ~ exportTargetSummary ~ res:", res)
        if (res) {
          const blob = new Blob([res.data], {
            type: "application/vnd.ms-excel",
          }); // 处理文档流
          const fileName = "出库汇总表.xlsx";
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
      });
    },
    reset() {
      this.form = {

      };
      this.search(true);
    },
  },
};
</script>

<style scoped>
.header i {
  cursor: pointer;
}
</style>