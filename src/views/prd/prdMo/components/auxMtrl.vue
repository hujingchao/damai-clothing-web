<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar style="padding-top: 0px;">
          <template #buttons>
            <!-- <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="addMaterial()" v-if="dialogStatus != 'view'">添加物料
            </el-button> -->
            <el-button size="mini" type="primary" plain icon="el-icon-folder-opened" @click="filesSelection()" v-if="dialogStatus != 'view'">档案选择
            </el-button>
            <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeMaterial()" v-if="dialogStatus != 'view'">删除行
            </el-button>
          </template>
        </vxe-toolbar>
        <vxe-table border show-overflow ref="materialTable" size="mini" keep-source :data="materialData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }" resizable tooltip-effect="dark">
          <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
          <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
          <vxe-table-column field="auxMaterial.mainPic" title="产品图片" align="center" key="20">
            <template slot-scope="scope">
              <el-image style="width: 60px; height: 60px" :src="scope.row.auxMaterial.mainPic.url" fit="cover" v-if="!!scope.row.auxMaterial && !!scope.row.auxMaterial.mainPic" :preview-src-list="[scope.row.auxMaterial.mainPic.url]"></el-image>
              <span v-else></span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.number" title="产品编码" align="center" width="210" key="30">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemAuxMaterialNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.auxMaterial.number" :fetch-suggestions="((queryString, cb) => { queryAuxMaterial(queryString, cb, scope.row) })" @select="handleSelAuxMaterial(scope.row, $event)" :disabled="dialogStatus == 'view'" placeholder="请选择 原材料">
                <i slot="suffix" v-if="!!scope.row.auxMaterialId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowAuxMaterial(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowAuxMaterial(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.name" title="产品名称" align="center" key="40" />
          <vxe-table-column field="colorId" title="颜色/色号" align="center" key="50">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.colorId" placeholder="请选择 颜色/色号" clearable :disabled="dialogStatus == 'view'" @change="colorChg(scope.row)">
                <el-option v-for="item in scope.row.colorOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="specificationId" title="规格" align="center" key="60">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.specificationId" placeholder="请选择 规格" clearable :disabled="dialogStatus == 'view'" @change="specChg(scope.row)">
                <el-option v-for="item in scope.row.specificationOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.unitName" title="单位" align="center" key="70" />

          <vxe-table-column field="numerator" title="用量(分子)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true, events: {blur: handleBlur} }" key="80" />
          <vxe-table-column field="denominator" title="用量(分母)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true, events: {blur: handleBlur} }" key="90" />

          <vxe-table-column field="theoryQty" title="理论用量" align="center" key="100" />
          <vxe-table-column field="surplusTheoryQty" title="剩余理论用量" align="center" key="101" v-if="dialogStatus == 'view' && billStatus == 2" />

          <!-- <vxe-table-column field="supplierId" title="默认供应商" align="center" key="80">
            <template slot-scope="{row}">
              <el-select size="mini" v-model="row.supplierId" placeholder="请选择 供应商" clearable>
                <el-option v-for="item in supplierOptions" :key="item.id" :label="item.value" :value="item.id">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.creator" title="创建人" align="center" key="90" />
          <vxe-table-column field="auxMaterial.createTime" title="创建日期" align="center" key="100" /> -->
          <vxe-table-column field="reserveQty" title="库存" align="center" key="110" />
          <vxe-table-column field="otherBillQty" title="其他单据用量" align="center" key="111" v-if="dialogStatus == 'view' && billStatus == 2" />
        </vxe-table>
      </el-col>
    </el-row>

    <auxMaterialSelDialog ref="auxMaterialSelDialog" :selMode="true" :selMultiple="selAuxMaterialMultiple" :selStatus="'2'" :excludeIds="excludeAuxMaterialIds" @chooseData="handleRetAuxMaterial"></auxMaterialSelDialog>

    <auxMaterialAddDialog ref="auxMaterialAddDialog"></auxMaterialAddDialog>
  </div>
</template>

<script>
import { list as supplierList } from "@/api/basedata/supplier";
import { list, listColor, listSpecification } from "@/api/basedata/material";
import { list as listInv } from "@/api/inv/invInventory";
import { guid } from "@/api/guid";

export default {
  name: "material",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
    billStatus: {
      type: Number,
      default: null,
    },
    sumQty: {
      type: Number,
      default: null,
    },
  },
  components: {
    auxMaterialAddDialog: () =>
      import("@/views/basedata/material/auxMaterial/mainDialog.vue"),

    auxMaterialSelDialog: () =>
      import("@/views/basedata/material/auxMaterial/listDialog.vue"),
  },
  data() {
    return {
      auxIndex: null,
      selAuxMaterialMultiple: false,
      excludeAuxMaterialIds: [],
      supplierOptions: [],
      materialData: [],
      timer: null,
    };
  },
  created() {
    this.querySupplier();
  },
  methods: {
    handleBlur($event) {
      this.timer = setTimeout(() => {
        this.calTheoryQty($event.row);

        clearTimeout(this.timer);
      }, 500);
    },
    calTheoryQty(row) {
      let denominator = !isNaN(Number(row.denominator))
        ? Number(row.denominator)
        : 0;

      if (denominator != 0) {
        let numerator = !isNaN(Number(row.numerator))
          ? Number(row.numerator)
          : 0;
        row.theoryQty = ((this.sumQty * numerator) / denominator).toFixed(3);
      } else {
        row.theoryQty = 0;
      }
    },
    getReserveQty(row) {
      listInv({
        productId: row.auxMaterialId,
        color: !!row.color ? row.color : "",
        specification: !!row.specification ? row.specification : "",
      }).then((res) => {
        if (!!res && !!res.data) {
          let reserveQty = 0;

          res.data.map((r) => {
            if (!isNaN(Number(r.qty))) {
              reserveQty += Number(r.qty);
            }
          });

          this.$set(row, "reserveQty", reserveQty);
        }
      });
    },
    colorChg(row) {
      row.color = "";
      if (!!row.colorId && row.colorId != "") {
        row.colorOptions.some((r) => {
          if (r.value == row.colorId) {
            row.color = r.label;
            return true;
          }
        });
      }

      if (!!row.auxMaterialId && row.auxMaterialId != "") {
        this.getReserveQty(row);
      }
    },
    specChg(row) {
      row.specification = "";
      if (!!row.specificationId && row.specificationId != "") {
        row.specificationOptions.some((r) => {
          if (r.value == row.specificationId) {
            row.specification = r.label;
            return true;
          }
        });
      }

      if (!!row.auxMaterialId && row.auxMaterialId != "") {
        this.getReserveQty(row);
      }
    },
    queryAuxMaterial(queryString, cb, row) {
      // row.auxMaterialId = null;
      // row.auxMaterial.id = null;
      // row.auxMaterial.name = null;
      // row.auxMaterial.color = null;
      // row.auxMaterial.specification = null;
      // row.auxMaterial.unitId = null;
      // row.auxMaterial.unitName = null;
      // row.auxMaterial.mainPicId = null;
      // row.auxMaterial.mainPic = null;

      this.excludeAuxMaterialIds = [];
      // this.$refs.materialTable.getTableData().fullData.map((r) => {
      //   if (
      //     !!r.auxMaterialId &&
      //     r.auxMaterialId != "" &&
      //     r.index != row.index
      //   ) {
      //     this.excludeAuxMaterialIds.push(r.auxMaterialId);
      //   }
      // });

      let params = {
        commFilter: queryString,
        materialGroup: 1,
        inStatus: 2,
        excludeIds: this.excludeAuxMaterialIds.join(","),
      };
      list(params)
        .then((res) => {
          let arr = [];
          res.data.map((r) => {
            arr.push({
              value: r.number + "  " + r.name,
              ...r,
            });
          });
          cb(arr);
        })
        .catch((err) => {
          console.log(
            "🚀 ~ file: dialog.vue:588 ~ queryAuxMaterial ~ err:",
            err
          );
          cb([]);
        });
    },
    handleSelAuxMaterial(row, item) {
      // let rows = this.$refs.materialTable.getTableData().fullData;
      // let tf = rows.some((r) => {
      //   if (r.index != row.index && r.auxMaterialId == item.id) {
      //     return true;
      //   }
      // });
      // if (!tf) {
      row.auxMaterialId = item.id;
      row.auxMaterial = {
        id: item.id,
        number: item.number,
        name: item.name,
        materialGroup: 1,
        color: item.color,
        specification: item.specification,
        unitId: item.unitId,
        unitName: item.unitName,
        mainPicId: item.mainPicId,
        mainPic: item.mainPic,
      };
      row.colorId = null;
      row.color = null;
      row.specificationId = null;
      row.specification = null;
      row.reserveQty = null;
      row.theoryQty = null;
      row.surplusTheoryQty = null;
      row.qty = 0;

      row.colorOptions = [];
      listColor({
        id: item.id,
      }).then((res) => {
        if (!!res && !!res.data) {
          res.data.map((r) => {
            row.colorOptions.push({
              label: !!r.color ? r.color : " ",
              value: r.id,
            });
          });
        }
      });

      row.specificationOptions = [];
      listSpecification({
        id: item.id,
      }).then((res) => {
        if (!!res && !!res.data) {
          res.data.map((r) => {
            row.specificationOptions.push({
              label: !!r.specification ? r.specification : " ",
              value: r.id,
            });
          });
        }
      });

      this.getReserveQty(row);

      // } else {
      //   row.auxMaterialId = null;
      //   row.auxMaterial = {
      //     id: null,
      //     number: null,
      //     name: null,
      //     materialGroup: 1,
      //     color: null,
      //     specification: null,
      //     unitId: null,
      //     unitName: null,
      //     mainPicId: null,
      //     mainPic: null,
      //   };
      //   row.colorId = null;
      //   row.color = null;
      //   row.specificationId = null;
      //   row.specification = null;
      //   row.colorOptions = [];
      //   row.specificationOptions = [];
      // }
    },
    handleRetAuxMaterial(data) {
      if (!!this.selAuxMaterialMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // // 获取现有数据
          // let auxMaterialArr = [];
          // let rows = this.$refs.materialTable.getTableData().fullData;
          // if (!!rows && rows.length > 0) {
          //   rows.map((r) => {
          //     if (!!r.auxMaterialId && r.auxMaterialId != "") {
          //       auxMaterialArr.push(r.auxMaterialId);
          //     }
          //   });
          // }

          // 筛选新增数据
          let retData = [];
          data.map((r) => {
            // if (auxMaterialArr.indexOf(r.id) < 0) {
            retData.push(r);
            // }
          });
          if (retData.length > 0) {
            // 第一行覆盖
            let tf = this.$refs.materialTable
              .getTableData()
              .fullData.some((r) => {
                if (r.index == this.auxIndex) {
                  this.handleSelAuxMaterial(r, retData[0]);
                  s;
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
                this.handleSelAuxMaterial(newItem, retData[i]);

                this.$refs.materialTable.insertAt(newItem, -1);
              }
            }
          }

          this.$refs.materialTable.$forceUpdate();
          this.auxData = this.$refs.materialTable.getTableData().fullData;

          // // 最后一行不为空时，新增行
          // if (
          //   this.auxData[this.auxData.length - 1] &&
          //   !!this.auxData[this.auxData.length - 1].auxMaterialId &&
          //   this.auxData[this.auxData.length - 1].auxMaterialId != ""
          // ) {
          //   this.addMaterial();
          // }
        }
      } else {
        // 单选
      }

      this.$refs.auxMaterialSelDialog.dialog = false;
    },
    createItem() {
      let newItem = {
        index: guid(),
        auxMaterialId: null,
        auxMaterial: {
          id: null,
          number: null,
          name: null,
          materialGroup: 1,
          color: null,
          specification: null,
          unitId: null,
          unitName: null,
          mainPicId: null,
          mainPic: null,
        },
        numerator: null,
        denominator: 1,
        colorId: null,
        color: null,
        specificationId: null,
        specification: null,
        colorOptions: [],
        specificationOptions: [],
        reserveQty: null,
        theoryQty: null,
        surplusTheoryQty: null,
      };

      return newItem;
    },
    clearRowAuxMaterial(row) {
      row.auxMaterialId = null;
      row.auxMaterial = {
        id: null,
        number: null,
        name: null,
        materialGroup: 1,
        color: null,
        specification: null,
        unitId: null,
        unitName: null,
        mainPicId: null,
        mainPic: null,
      };
      row.colorId = null;
      row.color = null;
      row.specificationId = null;
      row.specification = null;
      row.colorOptions = [];
      row.specificationOptions = [];
      row.reserveQty = null;
      row.theoryQty = null;
      row.surplusTheoryQty = null;
    },
    chooseRowAuxMaterial(scope) {
      this.$refs["itemAuxMaterialNumElac" + scope.rowIndex].activated = false;

      this.auxIndex = scope.row.index;

      this.excludeAuxMaterialIds = [];
      // this.$refs.materialTable.getTableData().fullData.map((r) => {
      //   if (!!r.auxMaterialId && r.auxMaterialId != "") {
      //     this.excludeAuxMaterialIds.push(r.auxMaterialId);
      //   }
      // });

      this.selAuxMaterialMultiple = true;
      this.$refs.auxMaterialSelDialog.dialog = true;
    },
    querySupplier() {
      let params = {
        // commFilter: queryString,
      };
      supplierList(params)
        .then((res) => {
          let arr = [];
          res.data.map((r) => {
            arr.push({
              value: r.number + "  " + r.name,
              ...r,
            });
          });
          this.supplierOptions = arr;
        })
        .catch((err) => {
          this.supplierOptions = [];
        });
    },
    async addMaterial() {
      // await this.$refs.materialTable.insertAt({index:guid()}, -1)
      // this.materialData = this.$refs.materialTable.getTableData().fullData

      this.$refs.auxMaterialAddDialog.dialogStatus = "add";
      this.$refs.auxMaterialAddDialog.isDialog = true;
      this.$refs.auxMaterialAddDialog.dialogVisible = true;
    },
    filesSelection() {
      this.excludeAuxMaterialIds = [];

      this.selAuxMaterialMultiple = true;
      this.$refs.auxMaterialSelDialog.dialog = true;
    },
    removeMaterial() {
      this.$confirm("确认删除选中数据?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        await this.$refs.materialTable.removeCheckboxRow();
        this.materialData = this.$refs.materialTable.getTableData().fullData;
      });
    },
  },
};
</script>

<style scoped>
</style>
