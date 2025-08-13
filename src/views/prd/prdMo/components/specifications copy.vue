<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <div>
          <vxe-table ref="specsTable" border :max-height="tableHeight" size="mini" align="center" :data="specsData" show-footer :footer-method="footerMethod" :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }">
            <vxe-column field="color" width="160" :resizable="false" show-overflow :edit-render="{ autofocus: '.vxe-input--inner' }">
              <template #header>
                <div class="first-col">
                  <div class="first-col-top">规格</div>
                  <div class="first-col-bottom">颜色/色号</div>
                </div>
              </template>
              <template #edit="{ row }">
                <vxe-input v-model="row.color" placeholder="请输入颜色/色号" @blur="handleBlurColor(row)" :disabled="dialogStatus == 'view'" @focus="handleFocusVxeInput($event)">
                </vxe-input>
              </template>

            </vxe-column>
            <vxe-column v-for="(config, index) in specsColumn" :key="config.key" :field="config.field" :title="config.title" :width="200" :edit-render="{ autofocus: '.vxe-input--inner' }">
              <template #header>
                <vxe-input v-model="config.title" placeholder="请输入规格" class="my-suffix-input" @blur="handleBlurSpec(config)" @focus="handleFocusVxeInput($event)" :disabled="dialogStatus == 'view'">
                  <template #suffix v-if="dialogStatus != 'view'">
                    <div style="display: flex;flex-direction: row;">
                      <vxe-button type="text" icon="vxe-icon-add" @click="addColumn(config.key)"></vxe-button>
                      <vxe-button type="text" icon="vxe-icon-minus" @click="removeColumn(config.key)"></vxe-button>
                    </div>
                  </template>
                </vxe-input>
              </template>
              <template #edit="{ row }">
                <vxe-input type="float" min="0" step="1" v-model="row[config.field]" placeholder="请输入数量" :disabled="dialogStatus == 'view'" @focus="handleFocusVxeInput($event)">
                </vxe-input>
              </template>
            </vxe-column>
            <vxe-column title="合计" field="total" width="160" show-overflow>
              <template #default="{ row }">
                <span>{{ rowTotal(row, 'total') }}</span>
              </template>
            </vxe-column>
            <vxe-column width="300" show-overflow field="operate" v-if="dialogStatus != 'view'">
              <template #header>
                <vxe-button @click="addRow()">新增颜色</vxe-button>
                <vxe-button @click="addColumn()">新增规格</vxe-button>
              </template>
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
import { trimString } from "@/api/guid";

export default {
  name: "specifications",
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
      specsColumn: [],
      specsData: [],
    };
  },
  created() {},
  methods: {
    handleFocusVxeInput(event) {
      event.$event.currentTarget.select();
    },
    handleBlurColor(row) {
      let count = 0;
      this.specsData.map((r) => {
        if (trimString(r.color) == trimString(row.color)) {
          count += 1;
        }
      });
      if (count > 1) {
        row.color = "";

        this.$message.warning("已存在相同的颜色/色号，无法重复");
        return;
      }
    },
    handleBlurSpec(event) {
      let count = 0;
      this.specsColumn.map((r) => {
        if (trimString(r.title) == trimString(event.title)) {
          count += 1;
        }
      });
      if (count > 1) {
        event.title = "";

        this.$message.warning("已存在相同的规格，无法重复");
        return;
      }
    },
    rowTotal(row, field) {
      let total = 0;
      if (row) {
        let fieldList = Object.keys(row);
        if (fieldList && fieldList.length > 0) {
          fieldList.forEach((field) => {
            if (field.indexOf("customSpecs_") == 0) {
              let itemNum = isNaN(Number(row[field])) ? 0 : Number(row[field]);

              total = (Number(total) + itemNum).toFixed(2);
            }
          });
        }
      }
      if (field) {
        row[field] = total;
      }
      return total;
    },
    sumNum(list, field) {
      let count = 0;
      list.forEach((item) => {
        let itemNum = isNaN(Number(item[field])) ? 0 : Number(item[field]);
        count = (Number(count) + Number(itemNum)).toFixed(2);
      });
      return count;
    },
    footerMethod({ columns, data }) {
      return [
        columns.map((column, columnIndex) => {
          if (columnIndex === 0) {
            return "合计";
          } else if (column.field == "operate") {
            return;
          } else {
            return `${this.sumNum(data, column.field)} `;
          }
        }),
      ];
    },
    async addRow() {
      await this.$refs.specsTable.insertAt({}, -1);
      this.specsData = this.$refs.specsTable.getTableData().fullData;
    },
    removeRow(row) {
      this.$confirm("确认删除当前行数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.specsTable.remove(row);
        this.specsData = this.$refs.specsTable.getTableData().fullData;
      });
    },
    removeColumn(key) {
      this.$confirm("确认删除当前列数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        let index = this.specsColumn.length;

        if (key) {
          index = this.specsColumn.findIndex((item) => item.key == key);
        }

        this.specsColumn.splice(index, 1);

        this.$refs.specsTable.refreshColumn();
      });
    },
    addColumn(key) {
      let index = this.specsColumn.length;

      if (key) {
        index = this.specsColumn.findIndex((item) => item.key == key);
      }

      const uniqueId = Date.now();

      this.specsColumn.splice(index, 0, {
        key: uniqueId,
        field: `customSpecs_` + uniqueId,
        title: `自定义_` + uniqueId,
      });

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

::v-deep .vxe-input--inner[disabled] {
  color: #75777a;
}
</style>

