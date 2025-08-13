<template>
  <div>
    <vxe-table v-if="!tableLoading" class="mytable-style" height="auto" ref="xTable" id="id" size="mini"
      :data="tableData" border resizable show-overflow highlight-current-row v-loading="tableLoading" show-footer
      :tooltip-config="tooltipConfig" :footer-method="footerMethod" :cell-style="cellStyle">
      <vxe-table-column title="序号" type="seq" width="60" align="center" header-align="center" key="10"
        fixed="left"></vxe-table-column>
      <vxe-table-column field="cuttingNo" title="排单号" align="center" key="20" width="120" fixed="left" />
      <vxe-table-column field="ticketNo" title="框号" align="center" key="30" width="120" fixed="left">
      </vxe-table-column>
      <vxe-table-column field="orderNo" title="订单号" align="center" key="40" width="120" fixed="left"></vxe-table-column>
      <vxe-table-column field="productName" title="款号" align="center" key="50" width="120"
        fixed="left"></vxe-table-column>
      <vxe-table-column field="color" title="颜色" align="center" key="60" width="100" fixed="left"></vxe-table-column>
      <vxe-table-column field="specification" title="尺码" align="center" key="70" width="120"
        fixed="left"></vxe-table-column>
      <vxe-table-column field="cuttingDate" title="排单日期" align="center" key="80" width="120"
        fixed="left"></vxe-table-column>
      <vxe-table-column field="qty" title="排单数" align="center" key="90" width="100" fixed="left"></vxe-table-column>
      <vxe-colgroup title="工序" align="center">
        <vxe-colgroup :title="item.name" v-for="(item, index) in procedures" :key="index" align="center">
          <vxe-column title="条码" align="center" width="120">
            <template v-slot="{ row }">
              {{ getProcedureValue(row, item, "ticketNo") }}
            </template>
          </vxe-column>
          <vxe-column title="日期" align="center" width="120">
            <template v-slot="{ row }">
              {{ getProcedureValue(row, item, "reportTime") }}
            </template>
          </vxe-column>
          <vxe-column title="工号" align="center" width="120">
            <template v-slot="{ row }">
              {{ getProcedureValue(row, item, "jobNumber") }}
            </template>
          </vxe-column>
          <vxe-column title="姓名" align="center" width="120">
            <template v-slot="{ row }">
              {{ getProcedureValue(row, item, "nickname") }}
            </template>
          </vxe-column>
          <vxe-column title="正品" :field="'reportedQty' + index" align="center" width="120">
            <template v-slot="{ row }">
              {{ getProcedureValue(row, item, "reportedQty") }}
            </template>
          </vxe-column>
          <vxe-column title="次品" align="center" width="120">
            <template v-slot="{ row }">
              {{ getProcedureValue(row, item, "defectQty") }}
            </template>
          </vxe-column>
        </vxe-colgroup>
      </vxe-colgroup>
      <vxe-colgroup title="收货"
                    align="center">
        <vxe-column title="日期"
                      align="center"
                      width="120">
            <template v-slot="{ row }">
              {{ row.inStockTime }}
            </template>
          </vxe-column>
          <vxe-column title="姓名"
                      align="center"
                      width="120">
            <template v-slot="{ row }">
              {{ row.inStockUserName }}
            </template>
          </vxe-column>
          <vxe-column title="数量"
                      align="center"
                      field="inStockQty"
                      width="120">
            <template v-slot="{ row }">
              {{ row.inStockQty }}
            </template>
          </vxe-column>
          <vxe-column title="备注"
                      align="center"
                      width="120">
            <template v-slot="{ row }">
              {{ (row.inStockRemark ? row.inStockRemark : '') + (row.inStockRemark && row.inStockItemRemark ? '，' : '') + (row.inStockItemRemark ? row.inStockItemRemark : '') }}
            </template>
          </vxe-column>
      </vxe-colgroup>
    </vxe-table>
  </div>
</template>

<script>
export default {
  name: "agingSchedule-main",
  props: {
    tableData: {
      type: Array,
      required: true,
    },
    tableLoading: {
      type: Boolean,
      required: true,
    },
    procedures: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      billData: {},
      heightNumber: 550,
      accounts: [
        {
          field: "oneMonth",
          title: "1个月内",
          minCount: 0,
          maxCount: 30,
        },
        {
          field: "threeMonth",
          title: "3个月内",
          minCount: 30,
          maxCount: 90,
        },
        {
          field: "sixMonth",
          title: "6个月内",
          minCount: 90,
          maxCount: 180,
        },
        {
          field: "oneYear",
          title: "一年内",
          minCount: 180,
          maxCount: 365,
        },
        {
          field: "overOneYear",
          title: "一年以上",
          minCount: 365,
          maxCount: 99999,
        },
      ],
      tooltipConfig: {
        showAll: true,
        enterable: true,
        contentMethod: ({ type, column, row, items, _columnIndex }) => {
          // const { field } = column
          // 重写默认的提示内容
          if (column.field === 'reportedQty' &&!!row.reportedQty &&row.reportedQty>0 && row.reportedQty > row.qty) {
            return row[column.field] ? '原因：' + row['reason'] : ''
          } else if (column.field === 'rate') {
            // 返回空字符串，控制单元格不显示提示内容
            return ''
          }
          // 其余的单元格使用默认行为
          return null
        }
      }
    };
  },
  computed: {
    isFullscreen1() {
      return this.$store.getters.isFullscreen;
    },
  },
  mounted() {
    this.heightNumber = (document.body.clientHeight - 180) + 'px';
  },
  methods: {
    cellStyle ({ row, column }) {
      if (column.field === 'reportedQty') {
        if (!!row.reportedQty &&row.reportedQty>0 && row.reportedQty > row.qty) {
          return {
            color: '#FF0000'
          }
        } 
      }
    },
    getProcedureValue(row, procedure, type) {
      let obj = row.procedureVoList.find(x => x.procedureId == procedure.id)
      if (!obj) {
        return ''
      }
      return obj[type]
    },
    footerMethod({ columns, data }) {
      const sums = [];
      columns.forEach((column, columnIndex) => {
        if (columnIndex === 0) {
          sums.push("合计");
        } else {
          let sumCell = null;
          if(column.property == 'qty' || column.property == 'inStockQty') {
              sumCell = this.XEUtilsSum(data, column.property);
          } else if(column.property && column.property.indexOf("reportedQty") >= 0) {
            let index = column.property.substr(11)
            sumCell = 0;
            for (let i = 0; i < data.length; i++) {
              sumCell += Number(this.getProcedureValue(data[i], this.procedures[index], "reportedQty") || 0);
            }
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
        total += Number(list[index][field] || 0);
      }
      return total.toFixed(2);
    },
  },
};
</script>

<style scoped>
::v-deep .mytable-style.vxe-table .vxe-body--column.col-red {
  background-color: red;
  color: #fff;
}

::v-deep .mytable-style.vxe-table .vxe-body--column.col-blue {
  background-color: blue;
  color: #fff;
}
</style>