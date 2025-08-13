<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <div>
          <vxe-table ref="costsTable" border size="mini" align="center" :data="costsData" :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }">
            <vxe-column field="price" title="其他成本" width="160" :resizable="false">
            </vxe-column>
            <vxe-column v-for="(config, index) in costsColumn" :key="config.key" :field="config.field" :title="config.title" :width="200" :edit-render="{ autofocus: '.vxe-input--inner' }">
              <template #header>
                <vxe-input v-model="config.title" placeholder="请输入成本名称" class="my-suffix-input" @focus="handleFocusVxeInput($event)" :disabled="dialogStatus == 'view'">
                  <template #suffix>
                    <div style="display: flex;flex-direction: row;">
                      <vxe-button type="text" icon="vxe-icon-add" @click="addColumn(config.key)"></vxe-button>
                      <vxe-button type="text" icon="vxe-icon-minus" @click="removeColumn(config.key)"></vxe-button>
                    </div>
                  </template>
                </vxe-input>
              </template>
              <template #edit="{ row }">
                <vxe-input v-model="row[config.field]" type="float" placeholder="请输入金额" @focus="handleFocusVxeInput($event)" :disabled="dialogStatus == 'view'">
                </vxe-input>
              </template>
            </vxe-column>
            <vxe-column width="100" title="操作" show-overflow field="operate" v-if="dialogStatus != 'view'">
              <template #default="{ row }">
                <vxe-button @click="addColumnLast()">新增成本</vxe-button>
              </template>

            </vxe-column>

          </vxe-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: "otherCosts",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
    tableHeight: {
      type: Number,
      default: 200,
    },
  },
  components: {},
  data() {
    return {
      costsColumn: [],
      costsData: [
        {
          price: "金额",
        },
      ],
    };
  },
  created() {},
  methods: {
    handleFocusVxeInput(event) {
      event.$event.currentTarget.select();
    },
    async addRow() {
      await this.$refs.costsTable.insertAt({}, -1);
      this.costsData = this.$refs.costsTable.getTableData().fullData;
    },
    removeRow(row) {
      this.$confirm("确认删除当前行数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.costsTable.remove(row);
        this.costsData = this.$refs.costsTable.getTableData().fullData;
      });
    },
    removeColumn(key) {
      this.$confirm("确认删除当前列数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        let index = this.costsColumn.length;

        if (key) {
          index = this.costsColumn.findIndex((item) => item.key == key);
        }

        this.costsColumn.splice(index, 1);

        this.$refs.costsTable.refreshColumn();
      });
    },
    addColumn(key) {
      let index = this.costsColumn.length;

      if (key) {
        index = this.costsColumn.findIndex((item) => item.key == key);
      }

      const uniqueId = Date.now();

      this.costsColumn.splice(index, 0, {
        key: uniqueId,
        field: `customcosts_` + uniqueId,
        title: `自定义_` + uniqueId,
      });

      this.$refs.costsTable.refreshColumn();
    },
    addColumnLast() {
      const uniqueId = Date.now();

      this.costsColumn.splice(this.costsColumn.length, 0, {
        key: uniqueId,
        field: `customcosts_` + uniqueId,
        title: `自定义_` + uniqueId,
      });

      this.$refs.costsTable.refreshColumn();
    },
  },
};
</script>


<style scoped>
.first-col {
  position: relative;
  height: 20px;
}

.first-col:before {
  content: "";
  position: absolute;
  left: -15px;
  top: 10px;
  width: 170px;
  height: 1px;
  transform: rotate(18deg);
  background-color: #e8eaec;
}

.first-col .first-col-top {
  position: absolute;
  right: 4px;
  top: -10px;
}

.first-col .first-col-bottom {
  position: absolute;
  left: 4px;
  bottom: -10px;
}

::v-deep .vxe-table--render-default .vxe-cell {
  white-space: pre-line;
  word-break: break-all;
  padding-left: 10px;
  padding-right: 10px;
  width: 96%;
  margin: 0 auto;
}

::v-deep .my-suffix-input.vxe-input .vxe-input--suffix {
  box-sizing: border-box;
  width: 60px;
  height: 26px;
  top: 1px;
  text-align: center;
  border-left: 1px solid #dcdfe6;
  background-color: #f5f7fa;
  cursor: pointer;
}

::v-deep .my-suffix-input.vxe-input .vxe-input--inner {
  padding-right: 72px;
  border: 1px solid #dcdfe6;
}

::v-deep .vxe-input--inner[disabled] {
  color: #75777a;
}
</style>