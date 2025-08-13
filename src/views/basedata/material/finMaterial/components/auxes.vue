<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar>
          <template #buttons>
            <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventAux" v-if="dialogStatus != 'view'">新增行</el-button>
            <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventAux" v-if="dialogStatus != 'view'">删除行</el-button>
          </template>
        </vxe-toolbar>
        <vxe-table border show-overflow ref="auxTable" :max-height="auxHeight" size="mini" keep-source :data="auxData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }" :edit-rules="validRulesAux">
          <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
          <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
          <vxe-table-column field="mainPic" title="主图" align="center" key="20">
            <template slot-scope="scope">
              <el-image style="width: 60px; height: 60px" :src="scope.row.auxMaterial.mainPic.url" fit="cover" v-if="!!scope.row.auxMaterial && !!scope.row.auxMaterial.mainPic" @click="handlePictureCardPreview(scope.row.auxMaterial.mainPic)"></el-image>
              <span v-else></span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterialId" title="辅料编码" width="260" align="center" key="30">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemAuxMtrlNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.auxMaterial.number" :fetch-suggestions="((queryString, cb) => { queryAuxMaterial(queryString, cb, scope.row) })" @select="handleSelAuxMaterial(scope.row, $event)" style="width: 220px;" :disabled="dialogStatus == 'view'" placeholder="请选择 辅料">
                <i slot="suffix" v-if="!!scope.row.auxMaterialId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowAuxMaterial(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowAuxMaterial(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.name" title="辅料名称" align="center" key="40" />
          <vxe-table-column field="color" title="颜色/色号" width="200" align="center" key="50">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.colorId" style="width: 160px;" :disabled="dialogStatus == 'view'" placeholder="请选择 颜色/色号" clearable @change="colorChg(scope.row)">
                <el-option v-for="item in scope.row.colorOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.specification" title="规格" width="200" align="center" key="60">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.specificationId" style="width: 160px;" :disabled="dialogStatus == 'view'" placeholder="请选择 规格" clearable @change="specChg(scope.row)">
                <el-option v-for="item in scope.row.specificationOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="auxMaterial.unitName" title="单位" align="center" key="70" />
          <vxe-table-column field="numerator" title="用量(分子)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true }" key="80" />
          <vxe-table-column field="denominator" title="用量(分母)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true }" key="90" />
          <vxe-table-column field="operation" title="操作" fixed="right" width="80" align="center" v-if="dialogStatus != 'view'" key="999">
            <template slot-scope="scope">
              <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventAux(scope.row)"></i>
            </template>
          </vxe-table-column>
        </vxe-table>
      </el-col>
    </el-row>

    <auxMaterialSelDialog ref="auxMaterialSelDialog" :selMode="true" :selMultiple="selAuxMaterialMultiple" :selStatus="'2'" :excludeIds="excludeAuxMaterialIds" @chooseData="handleRetAuxMaterial"></auxMaterialSelDialog>

  </div>
</template>

<script>
import { list, listColor, listSpecification } from "@/api/basedata/material";
import { guid } from "@/api/guid";

import auxMaterialSelDialog from "@/views/basedata/material/auxMaterial/listDialog.vue";

export default {
  name: "auxes",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    auxMaterialSelDialog,
  },
  data() {
    return {
      auxHeight: 400,
      selAuxMaterialMultiple: false,
      auxIndex: null,
      excludeAuxMaterialIds: [],
      auxData: [],
      validRulesAux: {
        auxMaterialId: [
          {
            required: true,
            message: "辅料 必选",
          },
        ],
        numerator: [
          {
            required: true,
            message: "辅料--用量(分子) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "辅料--用量(分子) 格式不正确",
          },
        ],
        denominator: [
          {
            required: true,
            message: "辅料--用量(分母) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "辅料--用量(分母) 格式不正确",
          },
        ],
      },
    };
  },
  methods: {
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
    },
    queryAuxMaterial(queryString, cb, row) {
      row.auxMaterialId = null;
      row.auxMaterial.id = null;
      row.auxMaterial.name = null;
      row.auxMaterial.color = null;
      row.auxMaterial.specification = null;
      row.auxMaterial.unitId = null;
      row.auxMaterial.unitName = null;
      row.auxMaterial.mainPicId = null;
      row.auxMaterial.mainPic = null;

      // this.excludeAuxMaterialIds = [];
      // this.$refs.auxTable.getTableData().fullData.map((r) => {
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
            "🚀 ~ file: dialog.vue:522 ~ queryAuxMaterial ~ err:",
            err
          );
          cb([]);
        });
    },
    handleSelAuxMaterial(row, item) {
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
    },
    handleRetAuxMaterial(data) {
      if (!!this.selAuxMaterialMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // // 获取现有数据
          // let auxMaterialArr = [];
          // let rows = this.$refs.auxTable.getTableData().fullData;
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
            let tf = this.$refs.auxTable.getTableData().fullData.some((r) => {
              if (r.index == this.auxIndex) {
                r.auxMaterialId = retData[0].id;
                r.auxMaterial = {
                  id: retData[0].id,
                  number: retData[0].number,
                  name: retData[0].name,
                  materialGroup: 1,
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
                  id: r.auxMaterialId,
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
                  id: r.auxMaterialId,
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
                  auxMaterialId: retData[i].id,
                  auxMaterial: {
                    id: retData[i].id,
                    number: retData[i].number,
                    name: retData[i].name,
                    materialGroup: 1,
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
                  id: newItem.auxMaterialId,
                }).then((res) => {
                  if (!!res && !!res.data) {
                    res.data.map((m) => {
                      newItem.colorOptions.push({
                        label: !!m.color ? m.color : " ",
                        value: m.id,
                      });
                    });
                  }
                });

                newItem.specificationOptions = [];
                listSpecification({
                  id: newItem.auxMaterialId,
                }).then((res) => {
                  if (!!res && !!res.data) {
                    res.data.map((m) => {
                      newItem.specificationOptions.push({
                        label: !!m.specification ? m.specification : " ",
                        value: m.id,
                      });
                    });
                  }
                });

                this.$refs.auxTable.insertAt(newItem, -1);
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.auxTable.getTableData().fullData.some((r) => {
              if (r.index == this.auxIndex) {
                r.auxMaterialId = null;
                r.auxMaterial = {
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
                r.colorId = null;
                r.color = null;
                r.specificationId = null;
                r.specification = null;
                r.colorOptions = [];
                r.specificationOptions = [];
              }
            });
          }

          this.$refs.auxTable.$forceUpdate();
          this.auxData = this.$refs.auxTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          if (
            !!this.auxData[this.auxData.length - 1].auxMaterialId &&
            this.auxData[this.auxData.length - 1].auxMaterialId != ""
          ) {
            this.addItemAux();
          }
        }
      } else {
        // 单选
      }

      this.$refs.auxMaterialSelDialog.dialog = false;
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
    },
    chooseRowAuxMaterial(scope) {
      this.$refs["itemAuxMtrlNumElac" + scope.rowIndex].activated = false;

      this.auxIndex = scope.row.index;

      // this.excludeAuxMaterialIds = [];
      // this.$refs.auxTable.getTableData().fullData.map((r) => {
      //   if (!!r.auxMaterialId && r.auxMaterialId != "") {
      //     this.excludeAuxMaterialIds.push(r.auxMaterialId);
      //   }
      // });

      this.selAuxMaterialMultiple = true;
      this.$refs.auxMaterialSelDialog.dialog = true;
    },
    removeEventAux() {
      let selRows = this.$refs.auxTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.auxTable.removeCheckboxRow();
          this.$refs.auxTable.$forceUpdate();
          this.auxData = this.$refs.auxTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventAux() {
      this.addItemAux();
    },
    addItemAux() {
      this.auxData.push({
        index: guid(),
        auxMaterialId: null,
        auxMaterial: {
          id: null,
          number: null,
          name: null,
          materialGroup: 1,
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
      });
    },
    removeRowEventAux(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.auxTable.remove(row);
        this.$refs.auxTable.$forceUpdate();
        this.auxData = this.$refs.auxTable.getTableData().fullData;
      });
    },
    handlePictureCardPreview(file) {
      this.$emit("handlePictureCardPreview", file);
    },
  },
};
</script>

<style scoped>
</style>