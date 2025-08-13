<template>
  <el-dialog top="5vh"
             :title="textMap[dialogStatus]"
             :visible.sync="dialogFormVisible"
             :append-to-body="true"
             :close-on-click-modal="false"
             width="80%"
             :before-close="handleClose">
    <el-form :model="form"
             :rules="rules"
             ref="form"
             label-width="150px">
      <div>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="单据名称">
              <el-input v-model="form.tableName"
                        style="width: 190px"
                        placeholder="请输入单据名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据代码">
              <el-input v-model="form.tableCode"
                        style="width: 190px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据名称代码">
              <el-input v-model="form.formName"
                        style="width: 190px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单据全名称">
              <el-input v-model="form.fullName"
                        style="width: 190px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10"
                justify="center"
                type="flex"
                style="margin-top: 10px">
          <el-col :span="23">
            <span style="
                margin-left: 10px;
                font-size: 14px;
                color: #606266;
                font-weight: 700;
              ">字段明细&nbsp;&nbsp;</span>
            <el-new-button @click="insertEvent(-1)"
                           title="新增一行"></el-new-button>
            <el-delete-button @click="$refs.xTable.removeSelecteds()"></el-delete-button>
          </el-col>
        </el-row>
        <el-row :gutter="10"
                justify="center"
                type="flex"
                style="margin-top: 10px">
          <el-col :span="23">
            <vxe-table border
                       show-overflow
                       ref="xTable"
                       max-height="400"
                       size="mini"
                       :data="tableData"
                       keep-source
                       :edit-config="{
                trigger: 'click',
                mode: 'cell',
                showStatus: true
              }">
              <vxe-table-column type="checkbox"
                                width="60"
                                align="center"></vxe-table-column>
              <vxe-table-column type="seq"
                                width="60"
                                title="序号"
                                align="center"></vxe-table-column>
              <vxe-table-column field="fieldCode"
                                title="字段代码"
                                :edit-render="{ name: 'input' }"
                                align="center"></vxe-table-column>
              <vxe-table-column field="fieldName"
                                title="字段名称"
                                sortable
                                :edit-render="{ name: 'input' }"
                                align="center"></vxe-table-column>
              <vxe-table-column field="fieldType"
                                title="字段类型"
                                :edit-render="{ name: 'input' }"
                                align="center"></vxe-table-column>
              <vxe-table-column field="isItAnApprovalCondition"
                                title="是否是审批条件"
                                align="center">
                <template v-slot="{ row }">
                  <el-switch v-model="row.isItAnApprovalCondition"
                             active-text="是"
                             inactive-text="否">
                  </el-switch>
                </template>
              </vxe-table-column>
            </vxe-table>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <div slot="footer"
         class="dialog-footer">
      <el-cancel-button @click="dialogFormVisible = false" />
      <el-new-button v-if="dialogStatus === 'create'"
                     :loading="dialogLoading"
                     @click="save"
                     style="float: right" />
      <el-edit-button v-else
                      :loading="dialogLoading"
                      @click="update"
                      style="float: right" />
    </div>
  </el-dialog>
</template>

<script>
import { add, edit } from "@/api/workflow/tableInfo";
const defaultTableInfo = {
  tableName: "",
  tableCode: "",
  fullName: "",
  formName: "",
  tableInfoItems: [],
};
export default {
  props: {
    isEdit: {
      type: Boolean,
      default: null,
    },
  },
  data() {
    return {
      dialogStatus: "",
      dialogLoading: false,
      dialogFormVisible: false,
      textMap: {
        create: `新增`,
        update: `修改`,
      },
      form: Object.assign({}, defaultTableInfo),
      rules: {},
      tableData: [],
    };
  },
  methods: {
    insertEvent(row) {
      let record = [
        {
          index: new Date().getTime().toString() + this.tableData.length,
          fieldCode: null,
          fieldName: null,
          fieldType: null,
          isItAnApprovalCondition: false,
        },
      ];
      this.$refs.xTable.insertAt(record, row);
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          const ddd = this.$refs.xTable.getTableData().fullData.filter((s) => {
            if (s.fieldCode !== null && s.fieldCode !== "") {
              return true;
            }
            return false;
          });
          this.form.tableInfoItems = ddd;
          this.dialogLoading = true;
          add(this.form)
            .then((res) => {
              this.$message({
                message: "新增成功",
                type: "success",
                duration: 1000,
              });
              this.handleResetRefresh();
              this.resetForm();
              this.dialogFormVisible = false;
            })
            .catch((err) => {
              this.dialogLoading = false;
            });
        }
      });
    },
    update() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          const ddd = this.$refs.xTable.getTableData().fullData.filter((s) => {
            if (s.fieldCode !== null && s.fieldCode !== "") {
              return true;
            }
            return false;
          });
          this.form.tableInfoItems = ddd;
          this.dialogLoading = true;
          edit(this.form)
            .then((res) => {
              this.$message({
                message: "修改成功",
                type: "success",
                duration: 1000,
              });
              this.handleResetRefresh();
              this.resetForm();
            })
            .catch((err) => {
              this.dialogLoading = false;
            });
        }
      });
    },
    handleResetRefresh() {
      this.$emit("submit");
    },

    resetForm() {
      this.$refs.form.resetFields();
      this.form = Object.assign({}, defaultTableInfo);
      this.dialogFormVisible = false;
    },
    handleClose() {
      this.resetForm();
    },
  },
};
</script>

<style lang="scss">
.wd .area-select .area-selected-trigger {
  padding: 0px 10px 0px 8px;
}
</style>
