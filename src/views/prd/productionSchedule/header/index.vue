<template>
  <el-row>
    <span style="font-weight: 600;">裁床日期：</span>
    <el-date-picker v-model="dateRange"
                    type="daterange"
                    align="right"
                    unlink-panels
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    value-format="yyyy-MM-dd"
                    :picker-options="pickerOptions"
                    size="mini"
                    style="width: 220px;">
    </el-date-picker>

    <span style="font-weight: 600; margin-left: 10px;">物料档案：</span>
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

    <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
    <el-select v-model="form.colorId"
               placeholder="请选择 颜色"
               clearable
               filterable
               @change="colorChangeEvent"
               size="mini"
               style="width: 190px;">
      <el-option v-for="item in colorOptions"
                 :key="item.id"
                 :label="item.color"
                 :value="item.id">
      </el-option>
    </el-select>

    <span style="font-weight: 600; margin-left: 10px;">规格：</span>
    <el-select v-model="form.specificationId"
               placeholder="请选择 规格"
               clearable
               filterable
               @change="specificationChangeEvent"
               size="mini"
               style="width: 190px;">
      <el-option v-for="item in specificationOptions"
                 :key="item.id"
                 :label="item.specification"
                 :value="item.id">
      </el-option>
    </el-select>

    <span style="font-weight: 600; margin-left: 10px;">裁床号：</span>
    <el-input v-model="form.no"
              placeholder="搜索规格"
              clearable
              size="mini"
              style="width: 190px;"></el-input>

    <!-- <el-button type="primary" plain :icon="!!openVal ? 'el-icon-top' : 'el-icon-bottom'" @click="openVal = !openVal"
      size="mini" :loading="loading" style="margin-left: 10px;">{{ !!openVal ? '收起'
      :
      '展开' }}</el-button> -->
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
import {
  listForSelect,
  listColor,
  listSpecification,
} from "@/api/basedata/material";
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
        color: null,
        colorId: null,
        specificationId: null
      },
      rules: {

      },
      iconClass: "fa fa-angle-double-right",
      dateRange: [],
      mtrlVal: null,
      selMtrlMultiple: false,
      openVal: false,
      colorOptions: [],
      specificationOptions: []
    };
  },
  beforeRouteEnter() {
    let no = this.$route.params.no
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
      this.listColorAndSpec(item.id)
    },
    clearMtrl() {
      this.form.productId = null;
      this.form.color = null
      this.form.colorId = null
      this.form.specification = null
      this.form.specificationId = null
      this.mtrlVal = null;
      this.colorOptions.splice(0)
      this.specificationOptions.splice(0)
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
        this.listColorAndSpec(data.id)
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
      this.loading = true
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
      }).finally(() => {
        this.loading = false
      });
    },
    reset() {
      this.form = {
        no: null,
        specification: null,
        color: null,
        colorId: null,
        specificationId: null
      };
      this.search(true);
    },
    listColorAndSpec(productId) {
      this.form.color = null
      this.form.colorId = null
      this.form.specification = null
      this.form.specificationId = null

      this.colorOptions.splice(0)
      this.specificationOptions.splice(0)
      listColor({ id: productId }).then((res) => {
        this.colorOptions.push(...res.data)
      })
      listSpecification({ id: productId }).then((res) => {
        this.specificationOptions.push(...res.data)
      })
    },
    /** 颜色值更新事件 */
    colorChangeEvent(val) {
      this.form.color = this.colorOptions.find(t => t.id == val).color
    },
    /** 规格值更新事件 */
    specificationChangeEvent(val) {
      this.form.specification = this.specificationOptions.find(t => t.id == val).specification
    }
  },
};
</script>

<style scoped>
.header i {
  cursor: pointer;
}
</style>