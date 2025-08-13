<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <div>
          <vxe-toolbar v-if="dialogStatus != 'view'">
            <template #buttons>
              <vxe-button @click="addRow()">新增行</vxe-button>
              <vxe-button @click="addColumn()">新增列</vxe-button>
            </template>
          </vxe-toolbar>
          <vxe-table ref="specsTable" border :max-height="tableHeight" size="mini" align="center"
                     :data="finishedSizeData"
                     :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }">
            <vxe-column v-for="(config, index) in finishedSizeColumn" :key="config.key" :field="config.field"
                        :width="200" :edit-render="{ autofocus: '.vxe-input--inner' }">
              <template #header>
                <div style="display: flex;flex-direction: row;justify-content: space-between;">
                  <span>{{ getCustomColName(config.key) }}</span>
                  <!--                      <vxe-button type="text" icon="vxe-icon-add" @click="addColumn(config.key)"></vxe-button>-->
                  <vxe-button round status="danger" icon="vxe-icon-minus" @click="removeColumn(config.key)" v-if="dialogStatus != 'view'">删除本列
                  </vxe-button>
                </div>
              </template>
              <template #edit="{ row }">
                <vxe-input v-model="row[config.field]" placeholder="请输入">
                </vxe-input>
              </template>
            </vxe-column>
            <vxe-column width="300" title="操作" show-overflow field="operate" v-if="dialogStatus != 'view'">
              <template #default="{ row }">
                <vxe-button @click="removeRow(row)">删除</vxe-button>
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
  name: "finishedSize",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
    tableHeight: {
      type: Number,
      default: 500,
    },
  },
  components: {},
  data() {
    return {
      finishedSizeColumn: [],
      finishedSizeData: [],
    }
  },
  created() {
  },
  methods: {
    getCustomColName(key) {
      if (!key) {
        return ""
      }

      let index = this.finishedSizeColumn.findIndex(item => item.key == key) + 1

      let columnName = '';
      while (index > 0) {
        let remainder = (index - 1) % 26;
        columnName = String.fromCharCode(65 + remainder) + columnName;
        index = Math.floor((index - 1) / 26);
      }
      return columnName;
    },
    async addRow() {
      await this.$refs.specsTable.insertAt({}, -1)
      this.finishedSizeData = this.$refs.specsTable.getTableData().fullData
    },
    removeRow(row) {
      this.$confirm("确认删除当前行数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.specsTable.remove(row)
        this.finishedSizeData = this.$refs.specsTable.getTableData().fullData
      });
    },
    removeColumn(key) {
      this.$confirm("确认删除当前列数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        let index = this.finishedSizeColumn.length

        if (key) {
          index = this.finishedSizeColumn.findIndex(item => item.key == key)
        }

        this.finishedSizeColumn.splice(index, 1)

        this.$refs.specsTable.refreshColumn();
      });
    },
    addColumn(key) {
      let index = this.finishedSizeColumn.length

      if (key) {
        index = this.finishedSizeColumn.findIndex(item => item.key == key)
      }

      const uniqueId = Date.now()

      this.finishedSizeColumn.splice(index, 0, {
        key: uniqueId,
        field: `customSpecs_` + uniqueId,
        title: `自定义_` + uniqueId,
      })

      this.$refs.specsTable.refreshColumn();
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

</style>

