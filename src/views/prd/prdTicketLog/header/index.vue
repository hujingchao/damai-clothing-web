<template>
  <el-row>
    <span style="font-weight: 600; margin-left: 10px;">票号：</span>
    <el-input v-model="form.remark"
              placeholder="搜索票号"
              clearable
              size="mini"
              style="width: 190px;"></el-input>
    <el-button type="primary"
               @click="search(true)"
               size="mini"
               :loading="loading"
               style="margin-left: 10px;">查询</el-button>
    <el-button @click="reset"
               type="primary"
               size="mini"
               style="margin-left: 10px;">重置</el-button>
    <el-button size="mini"
               type="success"
               plain
               :loading="loading"
               @click="handleExport">导出</el-button>

    <mtrlSelDialog ref="mtrlSelDialog"
                   :selMode="true"
                   :selStatus="'2'"
                   :selMultiple="selMtrlMultiple"
                   @chooseData="handleRetMtrl"></mtrlSelDialog>
  </el-row>

</template>

<script>
import { exportProductionSchedule } from '@/api/prd/prdCutting'
import mtrlSelDialog from "@/views/basedata/material/components/listDialog.vue";
import { listForSelect } from "@/api/basedata/material";
export default {
  components: {
    mtrlSelDialog,
  },
  name: "productIODetailReport-header",
  props: {
    loading: {
      type: Boolean,
      required: true
    }
  },
  data() {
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
        no: null,
        specification: null,
        remark: null
      },
      rules: {

      },
      iconClass: "fa fa-angle-double-right",
      dateRange: [],
      mtrlVal: null,
      selMtrlMultiple: false,
      openVal: false
    };
  },
  beforeRouteEnter() {
    let no = this.$route.params.no
    console.log("🚀 ~ beforeRouteEnter ~ no:", no)
    if (no) {
      this.form.no = no
      this.search()
    }
  },
  methods: {
    queryMtrl(queryString, cb) {
      this.form.productId = null;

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
    handleRetMtrl(data) {
      if (!!this.selMtrlMultiple) {
      } else {
        this.form.productId = data.id;
        this.mtrlVal = data.number + "  " + data.name;
      }

      this.$refs.mtrlSelDialog.dialog = false;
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
    handleExport() {
      exportProductionSchedule(this.form).then((res) => {
        if (res) {
          const blob = new Blob([res.data], {
            type: "application/vnd.ms-excel",
          }); // 处理文档流
          const fileName = "生产进度表.xlsx";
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
        no: null,
        specification: null,
        remark: null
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