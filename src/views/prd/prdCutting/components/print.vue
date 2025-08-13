<template>
  <el-dialog title="打印预览" :visible.sync="dialogVisible" width="30%" append-to-body top="2vh" destroy-on-close>
    <el-row type="flex" justify="end">
      <el-button size="mini" type="primary" id="info-btn" v-print="'#ticketPrint'">打印</el-button>
    </el-row>
    <div id="ticketPrint" v-if="dialogVisible">
      <div class="page-break-before" v-for="(item, index) in multipleSelection" :key="index"
        style="width: 72mm;height: 130mm;padding:10mm 2.5mm  0 2.5mm;">
        <div style="font-size:26px;text-align:center;font-weight:700;">智能工票</div>

        <div style="font-size:16px;font-weight:700;">{{ parseDate(item.cuttingDate) }}</div>
        <table class="table-layout">
          <tbody>
            <tr>
              <td class="table-cell" align="center">
                单据号
              </td>
              <td class="table-cell" colspan="3">
                {{ item.cuttingNum }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                订单号
              </td>
              <td class="table-cell" colspan="3">
                {{ item.srcNo }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                货号
              </td>
              <td class="table-cell" colspan="3">
                {{ item.productName }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                颜色
              </td>
              <td class="table-cell" colspan="3">
                {{ item.color }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                筐号
              </td>
              <td class="table-cell">
                {{ item.ticketNo }}
              </td>
              <td class="table-cell" align="center">
                数量
              </td>
              <td class="table-cell">
                {{ item.qty }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                尺码
              </td>
              <td class="table-cell" colspan="3">
                {{ item.specification }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                裁床号
              </td>
              <td class="table-cell" colspan="3">
                {{ item.equipmentNum }}
              </td>
            </tr>
            <tr>
              <td class="table-cell" align="center">
                备注
              </td>
              <td class="table-cell" colspan="3">
                {{ item.remark }}
              </td>
            </tr>
          </tbody>
        </table>
        <div style="text-align: center;margin-top: 5px;">
          <img :src="item.url" style="width: 120px;height: 120px;" />
          <div>{{ item.ticketNo }}</div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { parseDate } from "@/utils"
export default {
  props: ['multipleSelection'],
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

  // .page-break-before {
  //   page-break-before: always;
  //   /* 每个项目前都会进行分页 */
  // }

  /*最外层打印节点*/
  #ticketPrint {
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
