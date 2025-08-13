<template>
  <div>
    <vxe-table class="mytable-style" :height="heightNumber" ref="xTable" id="id" size="mini" :data="tableData" border
      resizable show-overflow highlight-current-row
      :edit-config="{ trigger: 'click', mode: 'cell', activeMethod: true }" v-loading="tableLoading" show-footer
      :footer-method="footerMethod">
      <vxe-table-column title="序号" type="seq" width="60" align="center" header-align="center"
        key="10"></vxe-table-column>
      <vxe-table-column field="outStockDate" title="日期" align="center">
        <template #default="{ row }">
          <span>{{ row.outStockDate | dateFilter }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="sjNumber" title="商家编码" align="center" />
      <vxe-table-column field="materialNumber" title="货品编码" align="center" />
      <vxe-table-column field="materialName" title="货品名称" align="center" />
      <vxe-table-column field="color" title="颜色" align="center" />
      <vxe-table-column field="specification" title="规格" align="center" />
      <vxe-table-column field="qty" title="数量" align="center" />
      <vxe-table-column field="lotQty" title="包数" align="center" />
      <vxe-table-column field="remark" title="备注" align="center" />
    </vxe-table>
  </div>
</template>

<script>
export default {
  name: "outStockSummary-main",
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
    };
  },
  computed: {
    isFullscreen1() {
      return this.$store.getters.isFullscreen;
    },
  },
  mounted() {
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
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
          switch (column.property) {
            case "qty":
            case "reportedQty":
              sumCell = this.XEUtilsSum(data, column.property);
              break;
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