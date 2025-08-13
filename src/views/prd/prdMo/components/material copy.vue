<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar>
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
          <vxe-table-column field="rawMaterial.mainPic" title="产品图片" align="center" key="20">
            <template slot-scope="scope">
              <el-image style="width: 60px; height: 60px" :src="scope.row.rawMaterial.mainPic.url" fit="cover" v-if="!!scope.row.rawMaterial && !!scope.row.rawMaterial.mainPic" :preview-src-list="[scope.row.rawMaterial.mainPic.url]"></el-image>
              <span v-else></span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.number" title="产品编码" align="center" width="210" key="30">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemRawMaterialNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.rawMaterial.number" :fetch-suggestions="((queryString, cb) => { queryRawMaterial(queryString, cb, scope.row) })" @select="handleSelRawMaterial(scope.row, $event)" :disabled="dialogStatus == 'view'" placeholder="请选择 原材料">
                <i slot="suffix" v-if="!!scope.row.rawMaterialId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowRawMaterial(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowRawMaterial(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.name" title="产品名称" align="center" key="40" />
          <vxe-table-column field="" title="颜色/色号" align="center" key="50">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.colorId" placeholder="请选择 颜色/色号" clearable :disabled="dialogStatus == 'view'">
                <el-option v-for="item in scope.row.colorOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="" title="规格" align="center" key="60">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.specificationId" placeholder="请选择 规格" clearable :disabled="dialogStatus == 'view'">
                <el-option v-for="item in scope.row.specificationOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.unitName" title="单位" align="center" key="70" />

          <vxe-table-column field="numerator" title="用量(分子)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true }" key="80" />
          <vxe-table-column field="denominator" title="用量(分母)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true }" key="90" />

          <!-- <vxe-table-column field="supplierId" title="默认供应商" align="center" key="80">
            <template slot-scope="{row}">
              <el-select size="mini" v-model="row.supplierId" placeholder="请选择 供应商" clearable>
                <el-option v-for="item in supplierOptions" :key="item.id" :label="item.value" :value="item.id">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.creator" title="创建人" align="center" key="90" />
          <vxe-table-column field="rawMaterial.createTime" title="创建日期" align="center" key="100" /> -->
          <vxe-table-column field="reserveQty" title="库存" align="center" key="110" />
        </vxe-table>
      </el-col>
    </el-row>

    <rawMaterialSelDialog ref="rawMaterialSelDialog" :selMode="true" :selMultiple="selRawMaterialMultiple" :selStatus="'2'" :excludeIds="excludeRawMaterialIds" @chooseData="handleRetRawMaterial"></rawMaterialSelDialog>

    <rawMaterialAddDialog ref="rawMaterialAddDialog"></rawMaterialAddDialog>
  </div>
</template>

<script>
import { list as supplierList } from "@/api/basedata/supplier";
import { list, listColor, listSpecification } from "@/api/basedata/material";
import { guid } from "@/api/guid";

export default {
  name: "material",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    rawMaterialAddDialog: () =>
      import("@/views/basedata/material/rawMaterial/mainDialog.vue"),

    rawMaterialSelDialog: () =>
      import("@/views/basedata/material/rawMaterial/listDialog.vue"),
  },
  data() {
    return {
      rawIndex: null,
      selRawMaterialMultiple: false,
      excludeRawMaterialIds: [],
      supplierOptions: [],
      materialData: [],
    };
  },
  created() {
    this.querySupplier();
  },
  methods: {
    queryRawMaterial(queryString, cb, row) {
      // row.rawMaterialId = null;
      // row.rawMaterial.id = null;
      // row.rawMaterial.name = null;
      // row.rawMaterial.color = null;
      // row.rawMaterial.specification = null;
      // row.rawMaterial.unitId = null;
      // row.rawMaterial.unitName = null;
      // row.rawMaterial.mainPicId = null;
      // row.rawMaterial.mainPic = null;

      this.excludeRawMaterialIds = [];
      // this.$refs.materialTable.getTableData().fullData.map((r) => {
      //   if (
      //     !!r.rawMaterialId &&
      //     r.rawMaterialId != "" &&
      //     r.index != row.index
      //   ) {
      //     this.excludeRawMaterialIds.push(r.rawMaterialId);
      //   }
      // });

      let params = {
        commFilter: queryString,
        materialGroup: 2,
        inStatus: 2,
        excludeIds: this.excludeRawMaterialIds.join(","),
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
            "🚀 ~ file: dialog.vue:588 ~ queryRawMaterial ~ err:",
            err
          );
          cb([]);
        });
    },
    handleSelRawMaterial(row, item) {
      // let rows = this.$refs.materialTable.getTableData().fullData;
      // let tf = rows.some((r) => {
      //   if (r.index != row.index && r.rawMaterialId == item.id) {
      //     return true;
      //   }
      // });
      // if (!tf) {
      row.rawMaterialId = item.id;
      row.rawMaterial = {
        id: item.id,
        number: item.number,
        name: item.name,
        materialGroup: 2,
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
      // } else {
      //   row.rawMaterialId = null;
      //   row.rawMaterial = {
      //     id: null,
      //     number: null,
      //     name: null,
      //     materialGroup: 2,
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
    handleRetRawMaterial(data) {
      if (!!this.selRawMaterialMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // // 获取现有数据
          // let rawMaterialArr = [];
          // let rows = this.$refs.materialTable.getTableData().fullData;
          // if (!!rows && rows.length > 0) {
          //   rows.map((r) => {
          //     if (!!r.rawMaterialId && r.rawMaterialId != "") {
          //       rawMaterialArr.push(r.rawMaterialId);
          //     }
          //   });
          // }

          // 筛选新增数据
          let retData = [];
          data.map((r) => {
            // if (rawMaterialArr.indexOf(r.id) < 0) {
            retData.push(r);
            // }
          });
          if (retData.length > 0) {
            // 第一行覆盖
            let tf = this.$refs.materialTable
              .getTableData()
              .fullData.some((r) => {
                if (r.index == this.rawIndex) {
                  r.rawMaterialId = retData[0].id;
                  r.rawMaterial = {
                    id: retData[0].id,
                    number: retData[0].number,
                    name: retData[0].name,
                    materialGroup: 2,
                    color: retData[0].color,
                    specification: retData[0].specification,
                    unitId: retData[0].unitId,
                    unitName: retData[0].unitName,
                    mainPicId: retData[0].mainPicId,
                    mainPic: retData[0].mainPic,
                  };
                  r.colorId = null;
                  r.color = null;
                  r.specificationId = null;
                  r.specification = null;

                  r.colorOptions = [];
                  listColor({
                    id: r.rawMaterialId,
                  }).then((res) => {
                    if (!!res && !!res.data) {
                      res.data.map((m) => {
                        r.colorOptions.push({
                          label: !!m.color ? m.color : " ",
                          value: m.id,
                        });
                      });
                    }
                  });

                  r.specificationOptions = [];
                  listSpecification({
                    id: r.rawMaterialId,
                  }).then((res) => {
                    if (!!res && !!res.data) {
                      res.data.map((m) => {
                        r.specificationOptions.push({
                          label: !!m.specification ? m.specification : " ",
                          value: m.id,
                        });
                      });
                    }
                  });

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
                let newItem = {
                  index: guid(),
                  rawMaterialId: retData[i].id,
                  rawMaterial: {
                    id: retData[i].id,
                    number: retData[i].number,
                    name: retData[i].name,
                    materialGroup: 2,
                    color: retData[i].color,
                    specification: retData[i].specification,
                    unitId: retData[i].unitId,
                    unitName: retData[i].unitName,
                    mainPicId: retData[i].mainPicId,
                    mainPic: retData[i].mainPic,
                  },
                  numerator: null,
                  denominator: 1,
                  colorId: null,
                  color: null,
                  specificationId: null,
                  specification: null,
                  colorOptions: [],
                  specificationOptions: [],
                };

                newItem.colorOptions = [];
                listColor({
                  id: newItem.rawMaterialId,
                }).then((res) => {
                  if (!!res && !!res.data) {
                    res.data.map((r) => {
                      newItem.colorOptions.push({
                        label: !!r.color ? r.color : " ",
                        value: r.id,
                      });
                    });
                  }
                });

                newItem.specificationOptions = [];
                listSpecification({
                  id: newItem.rawMaterialId,
                }).then((res) => {
                  if (!!res && !!res.data) {
                    res.data.map((r) => {
                      newItem.specificationOptions.push({
                        label: !!r.specification ? r.specification : " ",
                        value: r.id,
                      });
                    });
                  }
                });

                this.$refs.materialTable.insertAt(newItem, -1);
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.materialTable.getTableData().fullData.some((r) => {
              if (r.index == this.rawIndex) {
                r.rawMaterialId = null;
                r.rawMaterial = {
                  id: null,
                  number: null,
                  name: null,
                  materialGroup: 2,
                  color: null,
                  specification: null,
                  unitId: null,
                  unitName: null,
                  mainPicId: null,
                  mainPic: null,
                };
                r.colorId = null;
                r.color = null;
                r.specificationId = null;
                r.specification = null;
                r.colorOptions = [];
                r.specificationOptions = [];
              }
            });
          }

          this.$refs.materialTable.$forceUpdate();
          this.rawData = this.$refs.materialTable.getTableData().fullData;

          // // 最后一行不为空时，新增行
          // if (
          //   this.rawData[this.rawData.length - 1] &&
          //   !!this.rawData[this.rawData.length - 1].rawMaterialId &&
          //   this.rawData[this.rawData.length - 1].rawMaterialId != ""
          // ) {
          //   this.addMaterial();
          // }
        }
      } else {
        // 单选
      }

      this.$refs.rawMaterialSelDialog.dialog = false;
    },
    clearRowRawMaterial(row) {
      row.rawMaterialId = null;
      row.rawMaterial = {
        id: null,
        number: null,
        name: null,
        materialGroup: 2,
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
    },
    chooseRowRawMaterial(scope) {
      this.$refs["itemRawMaterialNumElac" + scope.rowIndex].activated = false;

      this.rawIndex = scope.row.index;

      this.excludeRawMaterialIds = [];
      // this.$refs.materialTable.getTableData().fullData.map((r) => {
      //   if (!!r.rawMaterialId && r.rawMaterialId != "") {
      //     this.excludeRawMaterialIds.push(r.rawMaterialId);
      //   }
      // });

      this.selRawMaterialMultiple = true;
      this.$refs.rawMaterialSelDialog.dialog = true;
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

      this.$refs.rawMaterialAddDialog.dialogStatus = "add";
      this.$refs.rawMaterialAddDialog.isDialog = true;
      this.$refs.rawMaterialAddDialog.dialogVisible = true;
    },
    filesSelection() {
      this.excludeRawMaterialIds = [];

      this.selRawMaterialMultiple = true;
      this.$refs.rawMaterialSelDialog.dialog = true;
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
