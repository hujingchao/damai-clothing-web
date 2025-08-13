<template>
  <div class="app-container">
    <!-- 搜索表单 -->
    <el-form size="mini" :model="queryParams" ref="queryForm" :inline="true" @submit.native.prevent>
      <el-form-item>
        <el-new-button @click="handleAdd" />
        <el-delete-button :disabled="multiple" @click="handleDelete" />
      </el-form-item>

      <el-form-item prop="name">
        <el-input v-model="queryParams.name" placeholder="字典名称" clearable @keyup.enter.native="handleQuery(true)" />
      </el-form-item>
      <el-form-item>
        <el-search-button icon="el-icon-search" @click="handleQuery(true)" />
        <el-reset-button icon="el-icon-refresh" @click="handleReset" />
      </el-form-item>
    </el-form>

    <!-- 数据表格 -->
    <!-- @selection-change="handleSelectionChange" -->
    <el-table ref="table" :data="pageList" v-loading="loading" @row-click="handleRowClick" row-key="getRowKeys"
      @select="handleCheckBox" @select-all="handleSelectAll" border size="mini">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="字典名称" prop="name" width="120" />
      <el-table-column label="字典编码" prop="code" />
      <el-table-column label="状态" align="center" width="80">
        <template slot-scope="scope">
          <el-switch size="mini" v-model="scope.row.status" :active-value="1" :inactive-value="0"
            @change="handleStatusChange(scope.row)" />
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center" width="150">
        <template slot-scope="scope">
          <el-button type="primary" icon="el-icon-edit" size="mini" circle plain @click.stop="handleUpdate(scope.row)" />
          <el-button type="danger" icon="el-icon-delete" size="mini" circle plain @click.stop="handleDelete(scope.row)" />
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="pagination.total > 0" :total="pagination.total" :page.sync="pagination.page"
      :limit.sync="pagination.limit" @pagination="handleQuery" />

    <!-- 弹窗表单 -->
    <el-dialog :title="dialog.title" append-to-body :visible.sync="dialog.visible" width="500px" @close="closeDialog">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="字典名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入字典名称" />
        </el-form-item>
        <el-form-item label="字典编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入字典编码" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">正常</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-cancel-button @click="closeDialog">取 消</el-cancel-button>
        <el-save-button @click="handleSubmit">确 定</el-save-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { add, del, detail, list, patch, update } from "@/api/system/dict";

export default {
  name: "Dict",
  data() {
    return {
      loading: true,
      ids: [],
      single: true,
      multiple: true,
      selectExportId: [], // 多选表格的id
      queryParams: {
        name: undefined,
        queryMode: "page",
        page: 1,
        limit: 10,
      },
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
      },
      pageList: [],
      dialog: {
        title: undefined,
        visible: false,
      },
      form: {
        status: 1,
      },
      rules: {
        name: [{ required: true, message: "请输入字典名称", trigger: "blur" }],
        code: [{ required: true, message: "请输入字典编码", trigger: "blur" }],
      },
    };
  },

  created() {
    this.handleQuery(true);
  },
  methods: {
    handleQuery(isRestore = false) {
      if (!!isRestore) {
        this.pagination.page = 1;
      }

      this.queryParams.page = this.pagination.page;
      this.queryParams.limit = this.pagination.limit;
      list(this.queryParams).then((response) => {
        this.pageList = response.data;
        this.pagination.total = response.total;
        this.loading = false;
        this.$store.dispatch("cacheObj/clearAllCache");

        if (!isRestore) {
          this.$nextTick(() => {

            //  选中的表格 多选 回显的方法 根据id进行回显的
            this.pageList.forEach((item, index) => {
              if (this.selectExportId.findIndex((i) => i === item.id) >= 0) {
                this.$refs.table.toggleRowSelection(
                  this.$refs.table.data[index],
                  true
                );
              }

              //  选中的表格行 单选 回显的方法 两个留一个 看需求
              const index2 = this.pageList.findIndex(
                (i) => i.id === this.selectExportId
              );
              if (index2 >= 0) {
                this.$refs.table.toggleRowSelection(
                  this.$refs.table.data[index2],
                  true
                );
              }

            });
          });
        } else {
          this.selectExportId = [];
          this.handleSelectionChange(this.selectExportId);
        }
      });
    },
    handleReset() {
      this.queryParams = {
        name: undefined,
        queryMode: "page",
      };
      this.handleQuery(true);
    },
    handleRowClick(row) {
      this.$emit("dictClick", row);
    },
    getRowKeys(row) {
      return row.id;
    },
    // 单个选中 方法 多选单选都是这个 
    handleCheckBox(rows, row) {
      if (this.selectExportId.find((i) => i === row.id)) {
        this.selectExportId = this.selectExportId.filter((i) => i != row.id);
      } else {
        this.selectExportId.push(row.id);
      }

      this.handleSelectionChange(this.selectExportId);
    },
    // 全选方法
    handleSelectAll(rows) {
      if (rows.length) {
        rows.forEach((row) => {
          if (!this.selectExportId.find((item) => item == row.id)) {
            this.selectExportId.push(row.id);
          }
        });
      } else {
        this.pageList.forEach((row) => {
          this.selectExportId = this.selectExportId.filter(
            (item) => item != row.id
          );
        });
      }

      this.handleSelectionChange(this.selectExportId);
    },
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.id);
      this.single = selection.length != 1;
      this.multiple = !selection.length;
    },
    handleStatusChange(row) {
      const text = row.status === 1 ? "启用" : "停用";
      this.$confirm('确认要"' + text + row.name + '"数据项吗?', "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(function () {
          return patch(row.id, 1, { status: row.status });
        })
        .then(() => {
          this.$message.success(text + "成功");
        })
        .catch(function () {
          row.status = row.status === 1 ? 0 : 1;
        });
    },

    handleAdd() {
      this.resetForm();
      this.dialog = {
        title: "新增字典",
        visible: true,
      };
    },

    handleUpdate(row) {
      this.resetForm();
      this.dialog = {
        title: "修改字典",
        visible: true,
      };
      const id = row.id || this.ids;
      detail(id).then((response) => {
        this.form = response.data;
      });
    },

    handleSubmit: function () {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          const id = this.form.id;
          if (id != undefined) {
            update(id, this.form).then(() => {
              this.$message.success("修改成功");
              this.closeDialog();
              this.handleQuery();
            });
          } else {
            add(this.form).then(() => {
              this.$message.success("新增成功");
              this.closeDialog();
              this.handleQuery();
            });
          }
        }
      });
    },

    handleDelete(row) {
      const ids = [row.id || this.ids].join(",");
      this.$confirm("确认删除已选中的数据项？", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          del(ids).then(() => {
            this.$message.success("删除成功");
            this.handleQuery();

            if (!row) {
              this.selectExportId = [];
              this.handleSelectionChange(this.selectExportId);
            } else {
              this.selectExportId = this.selectExportId.filter(item => item != row.id);
              this.handleSelectionChange(this.selectExportId);
            }
          });
        })
        .catch(() => this.$message.info("已取消删除"));
    },
    closeDialog() {
      this.resetForm();
      this.dialog = {
        title: undefined,
        visible: false,
      };
    },
    resetForm() {
      this.form = {
        status: 1,
      };
      if (this.$refs["form"]) {
        this.$refs["form"].resetFields();
      }
    },
  },
};
</script>

<style scoped></style>
