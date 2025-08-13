<template>
  <div>

    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar>
          <template #buttons>
            <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventRaw" v-if="dialogStatus != 'view'">新增行</el-button>
            <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventRaw" v-if="dialogStatus != 'view'">删除行</el-button>
          </template>
        </vxe-toolbar>
        <vxe-table border show-overflow ref="rawTable" :max-height="rawHeight" size="mini" keep-source :data="rawData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }" :edit-rules="validRulesRaw" resizable>
          <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
          <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
          <vxe-table-column field="mainPic" title="主图" align="center" key="20">
            <template slot-scope="scope">
              <el-image style="width: 60px; height: 60px" :src="scope.row.rawMaterial.mainPic.url" fit="cover" v-if="!!scope.row.rawMaterial && !!scope.row.rawMaterial.mainPic" @click="handlePictureCardPreview(scope.row.rawMaterial.mainPic)"></el-image>
              <span v-else></span>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterialId" title="原材料编码" width="260" align="center" key="30">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemRawMtrlNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.rawMaterial.number" :fetch-suggestions="((queryString, cb) => { queryRawMaterial(queryString, cb, scope.row) })" @select="handleSelRawMaterial(scope.row, $event)" style="width: 220px;" :disabled="dialogStatus == 'view'" placeholder="请选择 原材料">
                <i slot="suffix" v-if="!!scope.row.rawMaterialId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowRawMaterial(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowRawMaterial(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.name" title="原材料名称" align="center" key="40" />
          <vxe-table-column field="color" title="颜色/色号" width="200" align="center" key="50">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.colorId" style="width: 160px;" :disabled="dialogStatus == 'view'" placeholder="请选择 颜色/色号" clearable @change="colorChg(scope.row)">
                <el-option v-for="item in scope.row.colorOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.specification" title="规格" width="200" align="center" key="60">
            <template slot-scope="scope">
              <el-select size="mini" v-model="scope.row.specificationId" style="width: 160px;" :disabled="dialogStatus == 'view'" placeholder="请选择 规格" clearable @change="specChg(scope.row)">
                <el-option v-for="item in scope.row.specificationOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </vxe-table-column>
          <vxe-table-column field="rawMaterial.unitName" title="单位" align="center" key="70" />
          <vxe-table-column field="numerator" title="用量(分子)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true }" key="80" />
          <vxe-table-column field="denominator" title="用量(分母)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0', step: 1, precision: 0 }, enabled: dialogStatus != 'view', autoselect: true }" key="90" />
          <vxe-table-column field="operation" title="操作" fixed="right" width="80" align="center" v-if="dialogStatus != 'view'" key="999">
            <template slot-scope="scope">
              <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventRaw(scope.row)"></i>
            </template>
          </vxe-table-column>
        </vxe-table>
      </el-col>
    </el-row>

    <rawMaterialSelDialog ref="rawMaterialSelDialog" :selMode="true" :selMultiple="selRawMaterialMultiple" :selStatus="'2'" :excludeIds="excludeRawMaterialIds" @chooseData="handleRetRawMaterial"></rawMaterialSelDialog>

  </div>
</template>

<script>
import { list, listColor, listSpecification } from "@/api/basedata/material";
import { guid } from "@/api/guid";

import rawMaterialSelDialog from "@/views/basedata/material/rawMaterial/listDialog.vue";

export default {
  name: "raws",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    rawMaterialSelDialog,
  },
  data() {
    return {
      rawHeight: 400,
      selRawMaterialMultiple: false,
      rawIndex: null,
      excludeRawMaterialIds: [],
      rawData: [],
      validRulesRaw: {
        rawMaterialId: [
          {
            required: true,
            message: "原材料 必选",
          },
        ],
        numerator: [
          {
            required: true,
            message: "原材料--用量(分子) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "原材料--用量(分子) 格式不正确",
          },
        ],
        denominator: [
          {
            required: true,
            message: "原材料--用量(分母) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "原材料--用量(分母) 格式不正确",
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
    queryRawMaterial(queryString, cb, row) {
      row.rawMaterialId = null;
      row.rawMaterial.id = null;
      row.rawMaterial.name = null;
      row.rawMaterial.color = null;
      row.rawMaterial.specification = null;
      row.rawMaterial.unitId = null;
      row.rawMaterial.unitName = null;
      row.rawMaterial.mainPicId = null;
      row.rawMaterial.mainPic = null;

      // this.excludeRawMaterialIds = [];
      // this.$refs.rawTable.getTableData().fullData.map((r) => {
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
      row.rawMaterialId = item.id;
      row.rawMaterial = {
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
    handleRetRawMaterial(data) {
      if (!!this.selRawMaterialMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // // 获取现有数据
          // let rawMaterialArr = [];
          // let rows = this.$refs.rawTable.getTableData().fullData;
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
            let tf = this.$refs.rawTable.getTableData().fullData.some((r) => {
              if (r.index == this.rawIndex) {
                r.rawMaterialId = retData[0].id;
                r.rawMaterial = {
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

                this.$refs.rawTable.insertAt(newItem, -1);
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.rawTable.getTableData().fullData.some((r) => {
              if (r.index == this.rawIndex) {
                r.rawMaterialId = null;
                r.rawMaterial = {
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

          this.$refs.rawTable.$forceUpdate();
          this.rawData = this.$refs.rawTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          // if (
          //   !!rows[rows.length - 1].rawMaterialId &&
          //   rows[rows.length - 1].rawMaterialId != ""
          // ) {
          //   this.addItemRaw();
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
    chooseRowRawMaterial(scope) {
      this.$refs["itemRawMtrlNumElac" + scope.rowIndex].activated = false;

      this.rawIndex = scope.row.index;

      // this.excludeRawMaterialIds = [];
      // this.$refs.rawTable.getTableData().fullData.map((r) => {
      //   if (!!r.rawMaterialId && r.rawMaterialId != "") {
      //     this.excludeRawMaterialIds.push(r.rawMaterialId);
      //   }
      // });

      this.selRawMaterialMultiple = true;
      this.$refs.rawMaterialSelDialog.dialog = true;
    },
    removeEventRaw() {
      let selRows = this.$refs.rawTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.rawTable.removeCheckboxRow();
          this.$refs.rawTable.$forceUpdate();
          this.rawData = this.$refs.rawTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventRaw() {
      this.addItemRaw();
    },
    addItemRaw() {
      this.rawData.push({
        index: guid(),
        rawMaterialId: null,
        rawMaterial: {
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
      });
    },
    removeRowEventRaw(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.rawTable.remove(row);
        this.$refs.rawTable.$forceUpdate();
        this.rawData = this.$refs.rawTable.getTableData().fullData;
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