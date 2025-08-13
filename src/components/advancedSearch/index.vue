<template>
  <el-drawer :title="title" :visible.sync="visible" append-to-body size="40%" direction="rtl">
    <el-form inline label-position="right" :label-width="labelWidth" @submit.native.prevent>
      <el-form-item v-for="(field, index) in filterParams" :label="field.label" :key="index">
        <el-input v-if="field.type === 'String' || !field.type" style="width: 270px" size="medium" v-model="field.value" :placeholder="field.placeholder" clearable />
        <el-date-picker v-else-if="field.type === 'date' || field.type === 'datetime'" v-model="field.value" style="width: 270px" size="medium" clearable :type="field.type" :placeholder="field.placeholder" />
        <el-date-picker v-else-if="
            field.type === 'daterange' || field.type === 'datetimerange'
          " v-model="field.value" style="width: 270px" size="medium" clearable :value-format="
            field.type === 'daterange' ? 'yyyy-MM-dd' : 'yyyy-MM-dd HH:mm:ss'
          " :type="field.type" :placeholder="field.placeholder" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
        <el-select v-else-if="field.type === 'List'" v-model="field.value" style="width: 270px" size="medium" :placeholder="field.placeholder" clearable filterable>
          <el-option v-for="item in field.options" :key="field.format ? item[field.format.value] : item.value" :label="field.format ? item[field.format.label] : item.label" :value="field.format ? item[field.format.value] : item.value">
          </el-option>
        </el-select>

        <TreeSelect v-else-if="field.type === 'TreeList'" v-model="field.value" :options="field.options" :normalizer="normalizer" style="width: 270px" size="medium" :placeholder="field.placeholder">
        </TreeSelect>

        <div v-else-if="field.type === 'amountRange'" style="display: flex; flex-direction: row; width: 270px">
          <el-input v-model="field.value[0]" style="width: 130px" size="medium" type="number" oninput="value=((value.replace(/[^0-9.]/g,'')).replace(/([0-9]+\.[0-9]{2})[0-9]*/,'$1'))" />
          <div style="width: 10px; text-align: center">-</div>
          <el-input v-model="field.value[1]" style="width: 130px" size="medium" type="number" oninput="value=((value.replace(/[^0-9.]/g,'')).replace(/([0-9]+\.[0-9]{2})[0-9]*/,'$1'))" />
        </div>
      </el-form-item>
    </el-form>

    <div class="footer">
      <div>
        <el-button type="text" @click="resetFilter">清除所有筛选条件</el-button>
      </div>

      <div>
        <el-cancel-button size="medium" @click="visible = false"></el-cancel-button>
        <el-search-button size="medium" @click="doSearch"></el-search-button>
      </div>
    </div>
  </el-drawer>
</template>

<script>
import TreeSelect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { isArray } from "@/utils/validate";
export default {
  name: "advancedSearch",
  components: {
    TreeSelect,
  },
  props: {
    filterParams: {
      type: Array,
      required: true,
    },
    labelWidth:{
      type:String,
      default:'80px'
    }
  },
  data() {
    return {
      visible: false,
      title: "高级过滤",
      normalizer(node) {
        if (node.children == null || node.children == "null") {
          delete node.children;
        }
        return {
          id: node.id,
          label: node.label,
          children: node.children,
        };
      },
    };
  },
  methods: {
    resetFilter() {
      this.filterParams.forEach((t) => {
        if (isArray(t.value)) {
          t.value.splice(0, t.value.length);
        } else {
          t.value = null;
        }
      });
    },
    doSearch() {
      let result = {};
      this.filterParams.map((t) => {
        let key = t.key;
        let value = t.value;
        result[key] = value;
      });
      this.$emit("advancedSearch", result);
      this.visible = false;
    },
  },
};
</script>

<style scoped>
.footer {
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  padding: 10px;
}
::v-deep .el-drawer__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

::v-deep input::-webkit-outer-spin-button,
::v-deep input::-webkit-inner-spin-button {
  -webkit-appearance: none !important;
}
::v-deep input[type="number"] {
  -moz-appearance: textfield !important;
}

::v-deep .vue-treeselect__control {
  height: 26px !important;
  line-height: 26px !important;
  font-size: 12px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect__placeholder {
  height: 26px !important;
  line-height: 26px !important;
  font-size: 12px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect .vue-treeselect__single-value {
  height: 26px !important;
  line-height: 26px !important;
  font-size: 12px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect--disabled .vue-treeselect__control {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #c0c4cc;
}

::v-deep .vue-treeselect--disabled .vue-treeselect__single-value {
  color: #c0c4cc;

  height: 26px !important;
  line-height: 26px !important;
  font-size: 12px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect__control {
  height: 26px !important;
  line-height: 26px !important;
  font-size: 12px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  height: 26px !important;
  line-height: 26px !important;
  font-size: 12px !important;
  text-indent: 4px !important;
}
</style>