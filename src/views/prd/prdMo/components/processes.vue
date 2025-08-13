<template>
  <div>
    <vxe-table border show-overflow ref="xTable" :max-height="tableHeight" size="mini" keep-source :edit-rules="validRules" :data="tableData" :edit-config="{ trigger: 'click', mode: 'cell', showStatus: true }">
      <!--      <vxe-table-column type="checkbox" width="60" align="center" v-if="dialogStatus != 'view'"/>-->
      <!-- <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" /> -->
      <vxe-table-column field="no" title="工序号" align="center" :edit-render="{ name: '$input', props: { type: 'integer', min: '1', step: 1 }, enabled: dialogStatus != 'view' }" key="15" />
      <vxe-table-column field="procedureId" title="工序编码" width="260" align="center" key="20">
        <template slot-scope="scope">
          <el-autocomplete :ref="'itemProcedureNumElac' + scope.rowIndex" size="mini" class="inline-input" popper-class="el-autocomplete-suggestion" v-model="scope.row.procedureNumber" :fetch-suggestions="((queryString,cb)=>{queryProcedure(queryString, cb, scope.row)})" @select="handleSelProcedure(scope.row, $event)" style="width: 220px;" :disabled="dialogStatus == 'view'" placeholder="请选择 工序">
            <i slot="suffix" v-if="!!scope.row.procedureId && dialogStatus != 'view'" class="el-icon-circle-close el-input__icon" @click="clearRowProcedure(scope.row)" />
            <i slot="suffix" class="el-icon-search el-input__icon" @click="chooseRowProcedure(scope)" v-if="dialogStatus != 'view'" />
          </el-autocomplete>
        </template>
      </vxe-table-column>
      <vxe-table-column field="procedureName" title="工序名称" align="center" key="30" />
      <vxe-table-column field="procedureRemark" title="工序说明" align="center" key="40" />
      <vxe-table-column field="price" title="工价(元)" :edit-render="{ name: '$input', props: { type: 'number', min: 0 }, enabled: dialogStatus != 'view', autoselect: true }" align="center" key="50" />
      <!-- <vxe-table-column field="quantity" title="数量" :edit-render="{ name: '$input', props: { type: 'number', min: 0 }, enabled: dialogStatus != 'view' }" align="center" key="60" /> -->
      <vxe-table-column field="departmentId" title="负责部门" width="260" align="center" key="70">
        <template #default="{ row }">
          <tree-select v-model="row.departmentId" appendToBody :options="deptOptions" placeholder="选择上级部门" :disabled="dialogStatus == 'view'" />
        </template>
      </vxe-table-column>
      <vxe-table-column field="remark" title="备注" :edit-render="{ name: '$input', enabled: dialogStatus != 'view' }" align="center" key="80" />
      <vxe-table-column field="operation" title="操作" fixed="right" width="200" align="center" v-if="dialogStatus != 'view'" key="999">
        <template #header>
          <vxe-button @click="addRow()" status="success">新增行</vxe-button>
          <vxe-button @click="chooseProcess()" status="primary">选择工序</vxe-button>
        </template>
        <template #default="{ row }">
          <vxe-button status="danger" @click="removeRowEvent(row)">删除</vxe-button>
        </template>
      </vxe-table-column>
    </vxe-table>
  </div>
</template>

<script>
import { list as procedureList } from "@/api/basedata/procedure";
import { guid } from "@/api/guid";
import TreeSelect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css"; //引入插件样式
import { list } from "@/api/system/dept";

export default {
  name: "processes",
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
  components: { TreeSelect },
  data() {
    return {
      thindex: null,
      excludeProcedureIds: [],
      selProcedureMultiple: false,
      deptOptions: [],
      tableData: [],
      validRules: {
        no: [
          {
            required: true,
            message: "工序号 必填",
          },
        ],
        procedureId: [
          {
            required: true,
            message: "工序 必选",
          },
        ],
        price: [
          {
            required: true,
            message: "单价(元) 必须填写",
          },
          {
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "单价(元) 格式不正确",
          },
        ],
      },
    };
  },
  created() {
    this.loadDeptOptions();
  },
  methods: {
    async addRow() {
      await this.$refs.xTable.insertAt(
        {
          index: guid(),
          no: (this.tableData.length + 1) * 10,
          procedureId: null,
          procedureNumber: null,
          procedureName: null,
          procedureRemark: null,
          price: 0,
          remark: null,
        },
        -1
      );
      this.tableData = this.$refs.xTable.getTableData().fullData;
    },
    chooseProcess() {},
    removeRowEvent(row) {
      this.$confirm("确定删除该行?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$refs.xTable.remove(row);
        this.$refs.xTable.$forceUpdate();
        this.tableData = this.$refs.xTable.getTableData().tableData;
      });
    },
    handleSelProcedure(row, item) {
      let rows = this.$refs.xTable.getTableData().tableData;
      let tf = rows.some((r) => {
        if (r.index != row.index && r.procedureId == item.id) {
          return true;
        }
      });
      if (!tf) {
        row.procedureId = item.id;
        row.procedureNumber = item.number;
        row.procedureName = item.name;
        row.procedureRemark = item.remark;
      } else {
        row.procedureId = null;
        row.procedureNumber = null;
        row.procedureName = null;
        row.procedureRemark = null;
      }
    },
    loadDeptOptions() {
      let queryParams = { queryMode: "tree" };
      this.deptOptions = [];
      list(queryParams).then((response) => {
        const deptOption = { id: 0, label: "公司" };
        if (response.data) {
          deptOption.children = response.data;
        }
        this.deptOptions.push(deptOption);
      });
    },
    chooseRowProcedure(scope) {
      this.$refs["itemProcedureNumElac" + scope.rowIndex].activated = false;

      this.thindex = scope.row.index;

      this.excludeProcedureIds = [];
      this.$refs.xTable.getTableData().tableData.map((r) => {
        if (!!r.procedureId && r.procedureId != "") {
          this.excludeProcedureIds.push(r.procedureId);
        }
      });

      this.selProcedureMultiple = true;
      this.$refs.procedureSelDialog.dialog = true;
    },
    clearRowProcedure(row) {
      row.procedureId = null;
      row.procedureNumber = null;
      row.procedureName = null;
      row.procedureRemark = null;
    },
    queryProcedure(queryString, cb, row) {
      row.procedureId = null;
      row.procedureName = null;
      row.procedureRemark = null;

      this.excludeProcedureIds = [];
      this.$refs.xTable.getTableData().tableData.map((r) => {
        if (!!r.procedureId && r.procedureId != "" && r.index != row.index) {
          this.excludeProcedureIds.push(r.procedureId);
        }
      });

      let params = {
        commFilter: queryString,
        excludeIds: this.excludeProcedureIds.join(","),
      };
      procedureList(params)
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
          console.log("🚀 ~ file: dialog.vue:263 ~ procedureList ~ err:", err);
          cb([]);
        });
    },
  },
};
</script>

<style scoped>
::v-deep .vue-treeselect__control {
  height: 28px !important;
  line-height: 28px !important;
  font-size: 14px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect__placeholder {
  height: 28px !important;
  line-height: 28px !important;
  font-size: 14px !important;
  text-indent: 4px !important;
}

::v-deep .vue-treeselect .vue-treeselect__single-value {
  height: 28px !important;
  line-height: 28px !important;
  font-size: 14px !important;
  text-indent: 4px !important;
}
</style>
