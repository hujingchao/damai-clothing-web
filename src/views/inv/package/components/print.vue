<template>
  <el-dialog title="打印预览" :visible.sync="dialogVisible" width="30%" append-to-body top="2vh" destroy-on-close>
    <el-row type="flex" justify="end">
      <el-button size="mini" type="primary" id="lot-btn" v-print="'#lotPrint'">打印</el-button>
    </el-row>
    <div id="lotPrint" v-if="dialogVisible">
      <div class="page-break-before" v-for="(ite, index) in lotList" :key="index" style="width: 72mm;min-height: 130mm;padding:10mm 2.5mm  0 2.5mm;">
        <div style="font-size:26px;text-align:center;font-weight:700;">产品标识卡</div>
        <div  v-for="(item, index) in ite.data" :key="index">
          <div style="font-size:12px">货品{{ index + 1 }}:{{ !!item.materialDetailNumber ? item.materialDetailNumber + '、'
    : '' }}
            {{ item.materialName }}、{{ item.color }}、{{ item.qty }}</div>
        </div>
        <div style="text-align: center;margin-top: 5px;">
          <img :src="ite.url" style="width: 120px;height: 120px;" />
          <div>{{ ite.key }}</div>
        </div>
      </div>

    </div>
  </el-dialog>
</template>

<script>
import { parseDate } from "@/utils"
export default {
  props: ['lotList'],
  data() {
    return {
      dialogVisible: false,
    }
  },
  computed: {},
  watch: {},
  created() { },
  methods: {
    parseDate,
  }
}

</script>


<style lang="scss" scoped>
@media print {

  .page-break-before {
    page-break-before: always;
    /* 每个项目前都会进行分页 */
  }

  /*最外层打印节点*/
  #lotPrint {
    display: block;
    height: auto;
    overflow: hidden;
  }

  @page {
    margin: 0;
    size: auto;
  }

  body {
    padding: 10mm;
  }

  header,
  footer {
    display: none;
  }

  .no-print {
    display: none;
  }
}

.headRow {
  z-index: 999;
  position: fixed;
  top: 95px;
  padding: 10px;
  width: 100%;
  background: white;
  padding: 10px;
}

div.page-break-before {
  font-size: 14px;

  table.table-layout {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;

    td.table-cell {
      min-height: 24px;
      border: 1px solid #000;
      padding-right: 10px;
    }
  }
}


.label-left-align ::v-deep .el-form-item__label {}

.label-center-align ::v-deep .el-form-item__label {
  text-align: center;
}

.label-right-align ::v-deep .el-form-item__label {}
</style>
