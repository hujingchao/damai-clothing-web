<template>
  <div :style="{ border: border, padding: padding, margin: margin }">
    <div class="tag-group">
      <span class="tag-group-title">我的方案：</span>
      <el-tag v-for="item in schemes"
              :key="item.label"
              :type="item.type"
              effect="plain"
              class="tag-group-item">
        {{ item.label }}
      </el-tag>
    </div>

    <div :key="index"
         v-for="(item, index) in quickFilterData"
         style="display: flex">
      <span v-if="index === 0"
            class="tag-group-title"
            style="v">快捷过滤：</span>
      <span v-else
            class="tag-group-title"></span>
      <el-row v-if="quickFilterAllVisiable || index === 0"
              class="tag-group-item"
              style="display: flex; align-items: center">
        <el-button class="el-icon-plus tag-group-item"
                   type="text"
                   @click="addQuickFilter(index)"></el-button>

        <el-select v-model="item.quickFilterCurField.value"
                   clearable
                   size="small"
                   filterable
                   placeholder="请选择"
                   class="tag-group-item"
                   @change="
            (val) => {
              quickFilterFieldChanged(val, index)
            }
          ">
          <el-option v-for="item in quickFilterFields"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>

        <el-select v-model="item.quickFilterCurOperator"
                   clearable
                   size="small"
                   filterable
                   placeholder="请选择"
                   style="width: 100px"
                   class="tag-group-item"
                   @change="
            (val) => {
              quickFilterCurOperatorChanged(val, index)
            }
          ">
          <el-option v-for="item in quickFilterOperators"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value">
          </el-option>
        </el-select>

        <el-input v-if="item.quickFilterCurField.value === ''"
                  :disabled="true"
                  placeholder="请先选择过滤条件"
                  size="small"
                  style="width: 200px"
                  class="tag-group-item"></el-input>
        <el-select v-else-if="item.quickFilterCurField.displayType === 'enumerate'"
                   v-model="item.quickFilterValue"
                   clearable
                   size="small"
                   filterable
                   placeholder="请选择"
                   style="width: 200px"
                   class="tag-group-item"
                   @change="
            (val) => {
              quickFilterValueChanged(val, index)
            }
          ">
          <el-option v-for="item in item.quickFilterValueEnum"
                     :key="item.value"
                     :label="item.label"
                     :value="{ value: item.value, label: item.label }">
          </el-option>
        </el-select>
        <el-input v-else-if="item.quickFilterCurField.displayType === 'string'"
                  clearable
                  v-model="item.quickFilterValue.value"
                  style="width: 200px"
                  class="tag-group-item"
                  size="small"></el-input>
        <el-input v-else-if="item.quickFilterCurField.displayType === 'baseData'"
                  clearable
                  style="width: 200px"
                  class="tag-group-item"
                  size="small"><i slot="suffix"
             class="el-input__icon el-icon-search"
             @click="getBaseDataPage(item, index)"
             style="cursor: pointer"></i></el-input>
        <el-input v-else-if="item.quickFilterCurField.displayType === 'number'"
                  clearable
                  v-model="item.quickFilterValue.value"
                  type="number"
                  style="width: 200px"
                  class="tag-group-item"
                  size="small"></el-input>
        <el-date-picker v-else-if="item.quickFilterCurField.displayType === 'dateTime'"
                        v-model="item.quickFilterValue.value"
                        align="right"
                        type="date"
                        size="small"
                        style="width: 200px"
                        class="tag-group-item"
                        placeholder="选择日期"
                        :picker-options="pickerOptions">
        </el-date-picker>

        <el-button v-if="index !== 0"
                   class="el-icon-minus"
                   type="text"
                   @click="deleteQuickFilter(index)"></el-button>
        <el-button v-else
                   class="tag-group-item"
                   type="text"
                   :icon="quickFilterAllVisiableIcon"
                   @click="allQuickFilterVisiable"></el-button>

        <el-search-button v-if="index === 0"
                          @click="doFilter" />
      </el-row>
    </div>

    <!-- <base-data-list ref="baseDataList"
                    :baseDataListTitle="baseDataListTitle"
                    :row="row"
                    :index="index"
                    :componentUrl="componentUrl"
                    @handlePaginationChange="baseDataListPaginationChange"></base-data-list> -->
  </div>
</template>

<script>
import { list as dictList } from "@/api/system/dict_item";
export default {
  name: "pageHeader",
  // components: {
  //   BaseDataList: () => import('./components/BaseDataList')
  // },
  props: {
    border: {
      type: String,
      default: "1px solid #D5D5D5",
    },
    padding: {
      type: String,
      default: "2px 4px",
    },
    margin: {
      type: String,
      default: "0 0 6px 0",
    },
    //快捷过滤的类别集合
    quickFilterFields: {
      type: Array,
      require: true,
    },
  },
  data() {
    return {
      pickerOptions: {
        shortcuts: [
          {
            text: "今天",
            onClick(picker) {
              picker.$emit("pick", new Date());
            },
          },
          {
            text: "昨天",
            onClick(picker) {
              const date = new Date();
              date.setTime(date.getTime() - 3600 * 1000 * 24);
              picker.$emit("pick", date);
            },
          },
          {
            text: "一周前",
            onClick(picker) {
              const date = new Date();
              date.setTime(date.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", date);
            },
          },
        ],
      },
      //方案
      schemes: [
        { type: "", label: "默认方案" },
        { type: "", label: "今天" },
        { type: "", label: "本周" },
        { type: "", label: "本月" },
        { type: "", label: "已完成" },
        { type: "", label: "未完成" },
      ],
      //快捷过滤操作符集合
      quickFilterOperators: [
        { value: "=", label: "等于" },
        { value: "<>", label: "不等于" },
        { value: ">", label: "大于" },
        { value: ">=", label: "大于等于" },
        { value: "<", label: "小于" },
        { value: "<=", label: "小于等于" },
        { value: "isNull", label: "为空" },
        { value: "isNotNull", label: "不为空" },
        { value: "contains", label: "包含" },
        { value: "leftContains", label: "左包含" },
        { value: "rightContains", label: "又包含" },
      ],
      //快捷过滤条件集合
      quickFilterData: [
        {
          quickFilterCurField: {
            value: "",
            label: "",
            displayType: "",
            url: "",
            category: "",
          }, // 快捷过滤的字段
          quickFilterCurOperator: "=", // 快捷过滤操作符
          quickFilterValue: { value: "", label: "" }, //快捷过滤的值
          quickFilterValueEnum: [], //快捷过滤字段为枚举时，对应的枚举值集合
          quickFilterValueBaseData: {}, // 快捷过滤字段为基础资料时，对应的基础资料集合
          quickFilterValueField: [], // 快捷过滤字段为基础资料时，对应的基础资料的字段集合
        },
      ],
      //是否显示全部快捷过滤条件
      quickFilterAllVisiable: false,
      //显示全部快捷过滤条件按钮的icon
      quickFilterAllVisiableIcon: "el-icon-arrow-right",
      page: {
        current: 1,
        size: 5,
        total: 0,
      },
      baseDataListTitle: "", // 基础资料选择列表标题
      row: {}, // 当前快捷过滤的行数据源
      index: 0, // 当前快捷过滤的行的索引
      componentUrl: "", // 基础资料dialog组件的路径
    };
  },
  methods: {
    // 快捷过滤的字段值更新事件
    quickFilterFieldChanged(val, index) {
      this.quickFilterFields.some((item) => {
        if (val === item.value) {
          this.quickFilterData[index].quickFilterCurField = { ...item };
          this.quickFilterData[index].quickFilterValue = {
            value: "",
            label: "",
          }; // 清空快捷过滤的值
          this.quickFilterData[index].quickFilterValueEnum = []; // 清空快捷过滤的枚举值集合
          this.quickFilterData[index].quickFilterValueBaseData = {}; // 清空快捷过滤的基础资料集合
          this.quickFilterData[index].quickFilterValueField = []; // 清空快捷过滤的基础资料的字段集合

          if (
            this.quickFilterData[index].quickFilterCurField.displayType ===
            "enumerate"
          ) {
            this.getEnumerateByCategory(
              this.quickFilterData[index].quickFilterCurField.category,
              index
            );
          }
          return true;
        }
      });
    },
    // 快捷过滤的操作符值更新事件
    quickFilterCurOperatorChanged(val, index) {
      this.quickFilterData[index].quickFilterCurOperator = val;
    },
    // 快捷过滤的需要过滤的值的值更新事件
    quickFilterValueChanged(params, index) {
      this.quickFilterData[index].quickFilterValue = { ...params };
    },
    // 添加快捷过滤条件
    addQuickFilter(index) {
      this.quickFilterAllVisiable = true;
      let newFilter = this.newQuickFilterDataItem();
      if (index === 0) {
        this.quickFilterData.push(newFilter);
      } else {
        this.quickFilterData.splice(index, 0, newFilter);
      }
    },
    // 删除快捷过滤条件
    deleteQuickFilter(index) {
      this.quickFilterData.splice(index, 1);
      if (this.quickFilterData.length === 1) {
        this.quickFilterAllVisiable = false;
      }
    },
    // 是否显示全部快捷过滤条件
    allQuickFilterVisiable() {
      if (this.quickFilterData.length === 1) {
        this.addQuickFilter(0);
      } else {
        this.quickFilterAllVisiable = !this.quickFilterAllVisiable;
      }
    },
    // 根据枚举类别获取枚举值集合
    getEnumerateByCategory(category, index) {
      let hasCache = false;
      this.quickFilterData.some((item, i) => {
        if (index !== i && item.quickFilterCurField.category === category) {
          this.quickFilterData[index].quickFilterValueEnum = [
            ...item.quickFilterValueEnum,
          ];
          hasCache = true;
          return true;
        }
      });
      if (!hasCache) {
        dictList({
          dictCode: category,
          queryMode: "list",
        }).then((res) => {
          this.quickFilterData[index].quickFilterValueEnum = res;
        });
      }
    },
    // 查找基础资料的集合
    getBaseDataPage(
      row,
      index,
      a = { current: this.page.current, size: this.page.size }
    ) {
      this.baseDataListTitle =
        this.quickFilterData[index].quickFilterCurField.label;
      this.row = row;
      this.index = index;
      this.componentUrl = row.quickFilterCurField.url;
      // this.$refs.baseDataList.baseDataListDialogVisiable = true
    },
    // 构造快捷过滤的项
    newQuickFilterDataItem() {
      return {
        quickFilterCurField: {
          value: "",
          label: "",
          displayType: "",
          url: "",
          category: "",
        }, // 快捷过滤的字段
        quickFilterCurOperator: "=", // 快捷过滤操作符
        quickFilterValue: { value: "", label: "" }, // 快捷过滤的值
        quickFilterValueEnum: [], // 快捷过滤字段为枚举时，对应的枚举值集合
        quickFilterValueBaseData: {}, // 快捷过滤字段为基础资料时，对应的基础资料集合
        quickFilterValueField: [], // 快捷过滤字段为基础资料时，对应的基础资料的字段集合
      };
    },
    changeTuofeng(value, char = "_") {
      var arr = value.split("");
      var index = arr.indexOf(char);
      var newValue = value,
        flag = false;
      if (index != -1) {
        arr.splice(index, 2, arr[index + 1].toUpperCase());
        newValue = arr.join("");
        flag = true;
      }
      return {
        flag,
        newValue,
      };
    },
    replaceUnderLine(obj, char = "_") {
      var arr = Object.keys(obj);
      arr.forEach((item, key) => {
        var before =
          Object.prototype.toString.call(obj[item]) === "[object Object]"
            ? this.replaceUnderLine(obj[item], char)
            : obj[item];
        var key = this.changeTuofeng(item, char);
        obj[key.newValue] = before;
        if (key.flag) {
          delete obj[item];
        }
      });
      return obj;
    },
    baseDataListPaginationChange(page, row, index) {
      this.getBaseDataPage(row, index, page);
    },
    doFilter() { },
  },
  watch: {
    quickFilterAllVisiable: {
      handler(val) {
        if (val) {
          this.quickFilterAllVisiableIcon = "el-icon-arrow-down";
        } else {
          this.quickFilterAllVisiableIcon = "el-icon-arrow-right";
        }
      },
      immediate: true,
    },
  },
};
</script>

<style scoped>
.tag-group {
  margin-bottom: 5px;
}
.tag-group-title {
  text-align: center;
  font-size: small;
  width: 70px;
  line-height: 40px;
}
.tag-group-item {
  margin-right: 10px;
}
i {
  cursor: pointer;
}
</style>