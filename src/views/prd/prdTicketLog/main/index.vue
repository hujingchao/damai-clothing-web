<template>
  <div>
    <vxe-table v-if="!tableLoading" class="mytable-style" height="auto" ref="xTable" id="id" size="mini"
      :data="tableData" border resizable show-overflow highlight-current-row v-loading="tableLoading" show-footer
      :footer-method="footerMethod">
      <vxe-table-column title="序号" type="seq" width="60" align="center" header-align="center"
        fixed="left"></vxe-table-column>
      <vxe-table-column field="createTime" title="操作时间" align="center" />
      <vxe-table-column field="creator" title="操作人" align="center" />
      <vxe-table-column field="remark" title="内容" align="center" />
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