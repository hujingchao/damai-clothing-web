<template>
  <div>
    <vxe-table height="100%" ref="xTable" v-loading="loading" :data="currentTableData" border resizable show-overflow size="small" highlight-hover-row @checkbox-change="changeFun" @checkbox-all="changeFun">
      <vxe-table-column type="checkbox" align="center" width="60" />
      <vxe-table-column type="expand" width="60" align="center">
        <template v-slot:content="{ row }">
          <el-row>
            <el-col :span="20">
              <vxe-table :data="row.tableInfoItems" border resizable show-overflow size="mini" highlight-current-row tooltip-effect="dark" style="margin: 10px;">
                <vxe-table-column title="字段代码" align="center" field="fieldCode">
                </vxe-table-column>
                <vxe-table-column title="字段名称" align="center" field="fieldName">
                </vxe-table-column>
                <vxe-table-column title="字段类型" align="center" field="fieldType">
                </vxe-table-column>
              </vxe-table>
            </el-col>
          </el-row>
        </template>
      </vxe-table-column>
      <vxe-table-column title="序号" align="center" type="seq" width="100" />
      <vxe-table-column field="tableName" align="center" title="单据名称">
        <template v-slot="{ row }">
          <el-button type="text" @click.prevent="handleUpdate(row)">{{
            row.tableName
          }}</el-button>
        </template>
      </vxe-table-column>
      <vxe-table-column field="id" align="center" title="单据id">
      </vxe-table-column>
      <vxe-table-column field="tableCode" align="center" title="单据代码">
      </vxe-table-column>
      <vxe-table-column field="formName" align="center" title="单据名称代码">
      </vxe-table-column>
      <vxe-table-column field="fullName" align="center" title="单据全名称">
      </vxe-table-column>
    </vxe-table>

    <main-form ref="mainForm" :isEdit="isEdit" @submit="handleResetRefresh"></main-form>
  </div>
</template>

<script>
export default {
  components: {
    MainForm: () => import("./components/index"),
  },
  props: {
    loading: {
      default: false,
    },
    tableData: {
      default: () => [],
    },
  },
  data() {
    return {
      currentTableData: [],
      isEdit: null,
    };
  },
  watch: {
    tableData: {
      handler(val) {
        this.currentTableData = val;
      },
    },
  },

  methods: {
    changeFun() {
      this.$emit("changeMainRow", this.$refs.xTable.getCheckboxRecords());
    },
    // 弹出新建对话框
    handleCreate() {
      this.isEdit = false;
      this.$refs.mainForm.dialogStatus = "create";
      this.$refs.mainForm.dialogLoading = false;
      this.$refs.mainForm.dialogFormVisible = true;
    },
    // 弹出编辑对话框
    handleUpdate(row) {
      this.isEdit = true;
      this.$refs.mainForm.form = row;
      this.$refs.mainForm.tableData = row.tableInfoItems;
      this.$refs.mainForm.dialogStatus = "update";
      this.$refs.mainForm.dialogLoading = false;
      this.$refs.mainForm.dialogFormVisible = true;
    },
    handleResetRefresh() {
      this.$emit("resetRefresh");
    },
  },
};
</script>
