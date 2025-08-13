<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <vxe-toolbar>
          <template #buttons>
            <el-button size="mini" type="primary" plain icon="el-icon-circle-plus-outline" @click="insertEventSupplier" v-if="dialogStatus != 'view'">新增行</el-button>
            <el-button size="mini" type="danger" plain icon="el-icon-remove-outline" @click="removeEventSupplier" v-if="dialogStatus != 'view'">删除行</el-button>
          </template>
        </vxe-toolbar>
        <vxe-table border show-overflow ref="supplierTable" :max-height="supplierHeight" size="mini" keep-source :data="supplierData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }" :edit-rules="validRulesSupp">
          <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'" />
          <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
          <vxe-table-column field="supplierId" title="供应商编码" width="260" align="center" key="20">
            <template slot-scope="scope">
              <el-autocomplete :ref="'itemSuppNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.bdSupplier.number" :fetch-suggestions="((queryString, cb) => { querySupplier(queryString, cb, scope.row) })" @select="handleSelSupplier(scope.row, $event)" style="width: 220px;" :disabled="dialogStatus == 'view'" placeholder="请选择 供应商">
                <i slot="suffix" v-if="!!scope.row.supplierId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowSupplier(scope.row)" />
                <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowSupplier(scope)" v-if="dialogStatus != 'view'" />
              </el-autocomplete>
            </template>
          </vxe-table-column>
          <vxe-table-column field="bdSupplier.name" title="供应商名称" align="center" key="30" />
          <vxe-table-column field="bdSupplier.contact" title="联系人" align="center" key="40" />
          <vxe-table-column field="bdSupplier.address" title="联系地址" align="center" key="50" />
          <vxe-table-column field="isDefault" title="默认供应商" align="center" key="60">
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.isDefault" size="mini" @change="val => rowIsDefaultChg(val, scope.row)" :disabled="dialogStatus == 'view'" />
            </template>
          </vxe-table-column>
          <vxe-table-column field="price" title="单价(元)" align="center" :edit-render="{ name: '$input', props: { type: 'number', min: '0' }, enabled: dialogStatus != 'view' }" key="70" />
          <vxe-table-column field="operation" title="操作" fixed="right" width="150" align="center" v-if="dialogStatus != 'view'" key="999">
            <template slot-scope="scope">
              <i class="el-icon-delete" style="cursor: pointer;" @click="removeRowEventSupplier(scope.row)"></i>
            </template>
          </vxe-table-column>
        </vxe-table>
      </el-col>
    </el-row>

    <supplierSelDialog ref="supplierSelDialog" :selMode="true" :selMultiple="selSupplierMultiple" :excludeIds="excludeSupplierIds" @chooseData="handleRetSupplier"></supplierSelDialog>

  </div>
</template>

<script>
import { list as supplierList } from "@/api/basedata/supplier";
import { guid } from "@/api/guid";

import supplierSelDialog from "@/views/basedata/supplier/listDialog.vue";

export default {
  name: "suppliers",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    supplierSelDialog,
  },
  data() {
    return {
      supplierHeight: 250,
      selSupplierMultiple: false,
      supplierIndex: null,
      excludeSupplierIds: [],
      supplierData: [],
      validRulesSupp: {
        price: [
          {
            required: true,
            message: "单价 必填",
          },
        ],
      }
    };
  },
  methods: {
    rowIsDefaultChg(val, row) {
      if (!!val) {
        let rows = this.$refs.supplierTable.getTableData().fullData;
        rows.map((r) => {
          if (r.index != row.index) {
            r.isDefault = false;
          }
        });
      }
    },
    querySupplier(queryString, cb, row) {
      row.supplierId = null;
      row.bdSupplier.id = null;
      row.bdSupplier.name = null;
      row.bdSupplier.contact = null;
      row.bdSupplier.contactNumber = null;
      row.bdSupplier.address = null;

      this.excludeSupplierIds = [];
      this.$refs.supplierTable.getTableData().fullData.map((r) => {
        if (!!r.supplierId && r.supplierId != "") {
          this.excludeSupplierIds.push(r.supplierId);
        }
      });

      let params = {
        commFilter: queryString,
        excludeIds: this.excludeSupplierIds.join(","),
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
          cb(arr);
        })
        .catch((err) => {
          console.log("🚀 ~ file: dialog.vue:442 ~ querySupplier ~ err:", err);
          cb([]);
        });
    },
    handleSelSupplier(row, item) {
      let rows = this.$refs.supplierTable.getTableData().fullData;
      let tf = rows.some((r) => {
        if (r.index != row.index && r.supplierId == item.id) {
          return true;
        }
      });
      if (!tf) {
        row.supplierId = item.id;
        row.bdSupplier = {
          id: item.id,
          number: item.number,
          name: item.name,
          contact: item.contact,
          contactNumber: item.contactNumber,
          address: item.address,
        };
      } else {
        row.supplierId = null;
        row.bdSupplier = {
          id: null,
          number: null,
          name: null,
          contact: null,
          contactNumber: null,
          address: null,
        };
      }
    },
    handleRetSupplier(data) {
      if (!!this.selSupplierMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // 获取现有数据
          let supplierArr = [];
          let rows = this.$refs.supplierTable.getTableData().fullData;
          if (!!rows && rows.length > 0) {
            rows.map((r) => {
              if (!!r.supplierId && r.supplierId != "") {
                supplierArr.push(r.supplierId);
              }
            });
          }

          // 筛选新增数据
          let retData = [];
          data.map((r) => {
            if (supplierArr.indexOf(r.id) < 0) {
              retData.push(r);
            }
          });
          if (retData.length > 0) {
            // 第一行覆盖
            let tf = this.$refs.supplierTable
              .getTableData()
              .fullData.some((r) => {
                if (r.index == this.supplierIndex) {
                  r.supplierId = retData[0].id;
                  r.bdSupplier = {
                    id: retData[0].id,
                    number: retData[0].number,
                    name: retData[0].name,
                    contact: retData[0].contact,
                    contactNumber: retData[0].contactNumber,
                    address: retData[0].address,
                  };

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
                this.$refs.supplierTable.insertAt(
                  {
                    index: guid(),
                    supplierId: retData[i].id,
                    bdSupplier: {
                      id: retData[i].id,
                      number: retData[i].number,
                      name: retData[i].name,
                      contact: retData[i].contact,
                      contactNumber: retData[i].contactNumber,
                      address: retData[i].address,
                    },
                    isDefault: false,
                    price: null,
                  },
                  -1
                );
              }
            }
          } else {
            // 无数据时清空当前行
            this.$refs.supplierTable.getTableData().fullData.some((r) => {
              if (r.index == this.supplierIndex) {
                r.supplierId = null;
                r.bdSupplier = {
                  id: null,
                  number: null,
                  name: null,
                  contact: null,
                  contactNumber: null,
                  address: null,
                };
              }
            });
          }

          this.$refs.supplierTable.$forceUpdate();
          this.supplierData = this.$refs.supplierTable.getTableData().fullData;

          // 最后一行不为空时，新增行
          if (
            !!rows[rows.length - 1].supplierId &&
            rows[rows.length - 1].supplierId != ""
          ) {
            this.addItemSupplier();
          }
        }
      } else {
        // 单选
      }

      this.$refs.supplierSelDialog.dialog = false;
    },
    clearRowSupplier(row) {
      row.supplierId = null;
      row.bdSupplier = {
        id: null,
        number: null,
        name: null,
        contact: null,
        contactNumber: null,
        address: null,
      };
    },
    chooseRowSupplier(scope) {
      this.$refs["itemSuppNumElac" + scope.rowIndex].activated = false;

      this.supplierIndex = scope.row.index;

      this.excludeSupplierIds = [];
      this.$refs.supplierTable.getTableData().fullData.map((r) => {
        if (!!r.supplierId && r.supplierId != "") {
          this.excludeSupplierIds.push(r.supplierId);
        }
      });

      this.selSupplierMultiple = true;
      this.$refs.supplierSelDialog.dialog = true;
    },
    removeEventSupplier() {
      let selRows = this.$refs.supplierTable.getCheckboxRecords();
      if (!!selRows && selRows.length > 0) {
        this.$confirm("确定删除选中行?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$refs.supplierTable.removeCheckboxRow();
          this.$refs.supplierTable.$forceUpdate();
          this.supplierData = this.$refs.supplierTable.getTableData().fullData;
        });
      } else {
        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    insertEventSupplier() {
      this.addItemSupplier();
    },
    addItemSupplier() {
      this.supplierData.push({
        index: guid(),
        supplierId: null,
        bdSupplier: {
          id: null,
          number: null,
          name: null,
          contact: null,
          contactNumber: null,
          address: null,
        },
        isDefault: false,
        price: null,
      });
    },
    removeRowEventSupplier(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.supplierTable.remove(row);
        this.$refs.supplierTable.$forceUpdate();
        this.supplierData = this.$refs.supplierTable.getTableData().fullData;
      });
    },
  },
};
</script>

<style scoped>
</style>