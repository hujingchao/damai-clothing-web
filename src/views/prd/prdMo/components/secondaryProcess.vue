<template>
  <div>
    <vxe-table border show-overflow ref="xTable" :max-height="tableHeight" size="mini" keep-source
               :data="tableData"
               :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
<!--      <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'"/>-->
      <vxe-table-column field="technique" title="工艺名称"
                        :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" align="center" key="10"/>
      <vxe-table-column field="quantity" title="数量" :edit-render="{ name: '$input', props: { type: 'number', min: '0' }, enabled: dialogStatus != 'view' }"
                        align="center" key="20"/>
      <vxe-table-column field="unitPrice" title="单价"
                        :edit-render="{ name: '$input', props: { type: 'number', min: '0' }, enabled: dialogStatus != 'view' }" align="center" key="30"/>
      <vxe-table-column field="usedPart" title="使用部位"
                        :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" align="center" key="40"/>
      <vxe-table-column field="supplierId" title="供应商编码" width="260" align="center" key="50">
        <template slot-scope="scope">
          <el-autocomplete :ref="'itemSuppNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion"
                           v-model="scope.row.bdSupplier.number"
                           :fetch-suggestions="((queryString, cb) => { querySupplier(queryString, cb, scope.row) })"
                           @select="handleSelSupplier(scope.row, $event)" style="width: 220px;"
                           :disabled="dialogStatus == 'view'" placeholder="请选择 供应商">
            <i slot="suffix" v-if="!!scope.row.supplierId && dialogStatus != 'view'"
               class="el-icon-circle-close el-input__icon" @click="clearRowSupplier(scope.row)"/>
            <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowSupplier(scope)"
               v-if="dialogStatus != 'view'"/>
          </el-autocomplete>
        </template>
      </vxe-table-column>
      <vxe-table-column field="bdSupplier.name" title="供应商名称" align="center" key="60"/>
      <vxe-table-column field="bdSupplier.contactNumber" title="供应商电话" align="center" key="70"/>
      <vxe-table-column field="bdSupplier.address" title="供应商地址" align="center" key="80"/>
      <vxe-table-column field="remark" title="备注" :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }"
                        align="center" key="90"/>

      <vxe-table-column field="operation" title="操作" fixed="right" width="200" align="center"
                        v-if="dialogStatus != 'view'" key="999">
        <template #header>
          <vxe-button @click="addRow()" status="success">新增行</vxe-button>
        </template>
        <template #default="{ row }">
          <vxe-button status="danger" @click="removeRowEvent(row)">删除</vxe-button>
        </template>
      </vxe-table-column>
    </vxe-table>

    <supplierSelDialog ref="supplierSelDialog" :selMode="true" :selMultiple="selSupplierMultiple"
                       :excludeIds="excludeSupplierIds" @chooseData="handleRetSupplier"></supplierSelDialog>
  </div>
</template>

<script>

import {guid} from "@/api/guid";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import {list as supplierList} from "@/api/basedata/supplier";
//引入插件样式

export default {
  name: "secondaryProcess",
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
  components: {
    'supplierSelDialog': () => import('@/views/basedata/supplier/listDialog.vue'),

  },
  data() {
    return {
      tableData: [],
      excludeSupplierIds: [],
      supplierIndex: null,
      selSupplierMultiple: false,
    }
  },
  created() {
  },
  methods: {
    querySupplier(queryString, cb, row) {
      row.supplierId = null;
      row.bdSupplier.id = null;
      row.bdSupplier.name = null;
      row.bdSupplier.contact = null;
      row.bdSupplier.contactNumber = null;
      row.bdSupplier.address = null;

      this.excludeSupplierIds = [];
      this.$refs.xTable.getTableData().fullData.map((r) => {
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
          cb([]);
        });
    },
    handleSelSupplier(row, item) {
      let rows = this.$refs.xTable.getTableData().fullData;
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
      this.$refs.xTable.getTableData().fullData.map((r) => {
        if (!!r.supplierId && r.supplierId != "") {
          this.excludeSupplierIds.push(r.supplierId);
        }
      });

      this.selSupplierMultiple = true;
      this.$refs.supplierSelDialog.dialog = true;
    },
    handleRetSupplier(data) {
      if (!!this.selSupplierMultiple) {
        // 多选
        if (!!data && data.length > 0) {
          // 获取现有数据
          let supplierArr = [];
          let rows = this.$refs.xTable.getTableData().fullData;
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
            let tf = this.$refs.xTable.getTableData().fullData.some((r) => {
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
                this.$refs.xTable.insertAt(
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
            this.$refs.xTable.getTableData().fullData.some((r) => {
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

          this.$refs.xTable.$forceUpdate();
          this.tableData = this.$refs.xTable.getTableData().fullData;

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
    async addRow() {
      await this.$refs.xTable.insertAt({}, -1)
      this.tableData = this.$refs.xTable.getTableData().fullData
    },
    removeRowEvent(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.xTable.remove(row);
        this.$refs.xTable.$forceUpdate();
        this.tableData = this.$refs.xTable.getTableData().fullData;
      });
    },
  },
};
</script>

<style scoped>
</style>
