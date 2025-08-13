<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar>
          <template #buttons>
            <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEvent" v-if="dialogStatus != 'view'">新增行</el-button>
            <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEvent" v-if="dialogStatus != 'view'">删除行</el-button>
          </template>
        </vxe-toolbar>
        <vxe-table border show-overflow ref="specsTable" :max-height="tableHeight" size="mini" keep-source :edit-rules="validRules" :data="specsData" show-footer :footer-method="footerMethod" :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }">
          <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
          <vxe-table-column field="mainPic" title="主图" align="center" key="9">
            <template slot-scope="scope">
              <el-image style="width: 60px; height: 60px" :src="scope.row.mainPicUrl" fit="cover" v-if="!!scope.row.mainPicUrl && scope.row.mainPicUrl != ''" :preview-src-list="scope.row.attachUrls"></el-image>
              <span v-else></span>
            </template>
          </vxe-table-column>
          <!-- 这里的productId指的是成品的detailId，即skuID -->
          <vxe-column field="productId" title="成品编码" width="260" align="center" key="10">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemProductElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.productNum" :fetch-suggestions="((queryString,cb)=>{queryProduct(queryString, cb, scope)})" @select="handleSelProduct(scope.row, $event)" style="width: 220px;" :disabled="dialogStatus == 'view'" placeholder="请选择 成品">
                <i slot="suffix" v-if="!!scope.row.productId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowProduct(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowProduct(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
          </vxe-column>
          <vxe-column field="productName" title="成品名称" width="160" align="center" key="11" />
          <vxe-column field="unitName" title="单位" width="100" align="center" key="12" />

          <vxe-column field="color" title="颜色/色号" width="120" align="center" key="16" />
          <vxe-column field="specification" title="规格" width="120" align="center" key="17" />

          <vxe-table-column field="qty" title="数量" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0' }, enabled: dialogStatus != 'view', autoselect: true, events: {blur: handleBlur} }" key="20" />

          <vxe-table-column field="price" title="单价(元)" width="200" align="center" key="30">
            <template slot-scope="scope">
              <div style="display: flex;">
                <vxe-input v-model="scope.row.price" type="float" min="0" placeholder="请输入 单价(元)" @focus="handleFocusVxeInput($event)" :disabled="dialogStatus == 'view'" style="width: 170px;">
                </vxe-input>
                <el-button icon="el-icon-bottom" type="text" size="mini" @click="setRowsPrice(scope)" style="margin-left: 4px;" v-if="dialogStatus != 'view'"></el-button>
              </div>
            </template>
          </vxe-table-column>

          <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
            <template slot-scope="scope">
              <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEvent(scope.row)"></i>
            </template>
          </vxe-table-column>
        </vxe-table>
      </el-col>
    </el-row>

    <finMaterialSelDialog ref="finMaterialSelDialog" :selMode="true" :selMultiple="true" :selStatus="'2'" :excludeIds="excludeIds" @chooseData="handleRetFinMaterial"></finMaterialSelDialog>

  </div>
</template>

<script>
import { listFin, getRawsFin } from "@/api/basedata/material";
import { trimString, guid } from "@/api/guid";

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
    sup_this: {
      type: Object,
      default: null,
    },
  },
  components: {
    finMaterialSelDialog: () =>
      import("@/views/basedata/material/finMaterial/listDialog.vue"),
  },
  data() {
    return {
      specsData: [],
      validRules: {
        productId: [
          {
            required: true,
            message: "成品档案 必选",
          },
        ],
        qty: [
          {
            required: true,
            message: "数量 必须填写",
          },
        ],
      },
      thindex: null,
      excludeIds: [],
      isMult: false,
      timer: null,
    };
  },
  created() {},
  methods: {
    handleBlur($event) {
      console.log("Input blur event:", $event);

      this.timer = setTimeout(() => {
        this.getRaws();
        this.getAuxs();
        clearTimeout(this.timer);
      }, 500);
    },
    clearRowProduct(row) {
      let attaches = [];
      if (!!row.attaches && row.attaches.length > 0) {
        row.attaches.map((t) => {
          attaches.push(t);
        });
      }
      this.$emit("delPics", attaches);

      row.mainPicUrl = null;
      row.attachUrls = null;
      row.attaches = null;
      row.id = null;
      row.productId = null;
      row.productNum = null;
      row.productName = null;
      row.unitId = null;
      row.unitName = null;
      row.color = null;
      row.specification = null;
      row.qty = null;
      row.price = null;

      this.getAuxs();
    },
    chooseRowProduct(scope) {
      this.$refs["itemProductElac" + scope.rowIndex].activated = false;

      this.thindex = scope.row.index;

      this.excludeIds = [];
      this.specsData.map((r) => {
        if (r.index != this.thindex) {
          if (!!r.productId && r.productId != "") {
            this.excludeIds.push(r.productId);
          }
        }
      });

      this.$refs.finMaterialSelDialog.dialog = true;
    },
    handleRetFinMaterial(retData) {
      this.isMult = true;

      // 多选
      if (!!retData && retData.length > 0) {
        // 第一行覆盖
        let tf = this.$refs.specsTable.getTableData().fullData.some((r) => {
          if (r.index == this.thindex) {
            this.handleSelProduct(r, retData[0]);

            return true;
          }
        });

        var startIdx = 1;
        if (!tf) {
          startIdx = 0;
        }

        // 后续行新增
        if (retData.length > startIdx) {
          for (var i = startIdx; i < retData.length; i++) {
            let newItem = this.createItem();
            this.handleSelProduct(newItem, retData[i]);

            this.$refs.specsTable.insertAt(newItem, -1);
          }
        }

        this.getRaws();
      }

      this.specsData = this.$refs.specsTable.getTableData().fullData;

      this.$refs.finMaterialSelDialog.dialog = false;

      this.isMult = false;
    },
    getRaws() {
      this.specsData = this.$refs.specsTable.getTableData().fullData;
      let datas = [];
      this.specsData.map((r) => {
        if (!!r.productId && r.productId != "") {
          datas.push({
            id: r.productId,
            qty: r.qty,
          });
        }
      });

      const rawloading = this.$loading({
        lock: true,
        text: "原材料加载中",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)",
      });

      let retDatas = [];
      getRawsFin({
        details: datas,
      })
        .then((res) => {
          if (!!res && !!res.data) {
            retDatas = res.data;
          }
        })
        .finally(() => {
          this.$emit("setRawsFin", retDatas);

          rawloading.close();
        });
    },
    getAuxs() {
      const auxloading = this.$loading({
        lock: true,
        text: "辅料加载中",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)",
      });

      let sumQty = 0;
      this.specsData = this.$refs.specsTable.getTableData().fullData;
      this.specsData.map((r) => {
        if (!!r.productId && r.productId != "") {
          if (!isNaN(Number(r.qty)) && Number(r.qty) > 0) {
            sumQty += Number(r.qty);
          }
        }
      });

      this.$emit("setAuxsFin", sumQty);

      auxloading.close();
    },
    handleSelProduct(row, item) {
      row.mainPicUrl = !!item.mainPic ? item.mainPic.url : "";
      row.productId = item.mtrlDetailId;
      row.productNum = item.sjNumber;
      row.productName = item.name;
      row.unitId = item.unitId;
      row.unitName = item.unitName;
      row.color = item.color;
      row.specification = item.specification;
      row.price = item.price;
      row.attachUrls = item.attachUrls;
      row.attaches = item.attaches;

      this.$emit("addPics", item.attaches);

      if (!this.isMult) {
        this.getRaws();
      }
    },
    queryProduct(queryString, cb, scope) {
      if (!this.sup_this.form.productId || this.sup_this.form.productId == "") {
        this.$message.warning("请先选择大货款号");

        this.$refs["itemProductElac" + scope.rowIndex].activated = false;

        return;
      }

      let excludeIds = [];
      this.specsData.map((r) => {
        if (r.index != scope.row.index) {
          if (!!r.productId && r.productId != "") {
            excludeIds.push(r.productId);
          }
        }
      });

      let params = {
        id: this.sup_this.form.productId,
        inStatus: 2,
        materialGroup: 0,
        commFilter: queryString,
        excludeIds: excludeIds.join(","),
      };
      listFin(params)
        .then((res) => {
          let arr = [];
          if (!!res && !!res.data) {
            res.data.map((r) => {
              arr.push({
                value:
                  "商家编码：" +
                  r.sjNumber +
                  "  名称：" +
                  r.name +
                  "\u00a0\u00a0\u00a0\u00a0颜色/色号：" +
                  (!!r.color && r.color != "" ? r.color : "") +
                  "\u00a0\u00a0\u00a0\u00a0规格：" +
                  (!!r.specification && r.specification != ""
                    ? r.specification
                    : ""),
                ...r,
              });
            });
          }
          cb(arr);
        })
        .catch((err) => {
          console.log("🚀 ~ queryProduct ~ err:", err);
          cb([]);
        });
    },
    removeEvent() {
      let selRows = this.$refs.specsTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.specsTable.removeCheckboxRow();
          this.$refs.specsTable.$forceUpdate();
          this.specsData = this.$refs.specsTable.getTableData().fullData;

          let attaches = [];
          selRows.map((r) => {
            if (!!r.attaches && r.attaches.length > 0) {
              r.attaches.map((t) => {
                attaches.push(t);
              });
            }
          });

          this.getRaws();
          this.getAuxs();

          this.$emit("delPics", attaches);
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    createItem() {
      let item = {
        index: guid(),
        mainPicUrl: null,
        attachUrls: null,
        attaches: null,
        id: null,
        productId: null,
        productNum: null,
        productName: null,
        unitId: null,
        unitName: null,
        color: null,
        specification: null,
        qty: null,
        price: null,
      };

      return item;
    },
    insertEvent() {
      let item = this.createItem();

      this.specsData.push(item);
    },
    setRowsPrice(scope) {
      for (var i = scope.rowIndex + 1; i < this.specsData.length; i++) {
        this.specsData[i].price = scope.row.price;
      }
    },

    handleFocusVxeInput(event) {
      event.$event.currentTarget.select();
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
          if (column.field != "qty") {
            return;
          } else {
            return `${this.sumNum(data, column.field)} `;
          }
        }),
      ];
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

