<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialogVisible" :title="titleMap[dialogStatus]" top="50px" width="60%" :before-close="beforeClose">
    <el-form ref="form" :model="form" :rules="rules" size="small" label-width="60px">
      <el-row :gutter="10">
        <el-col :span="24">
          <el-card class="box-card">
            <div slot="header" class="clearfix" style="position: relative;">
              <span>基础信息</span>
              <el-button :loading="loading" type="text" @click="handleCreate" style="padding: 0; position: absolute; right: 0;">新增</el-button>
            </div>
            <el-row :gutter="10">
              <el-col :span="12">
                <el-form-item label="名称" prop="name">
                  <el-input v-model="form.name" clearable :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="备注" prop="remark">
                  <el-input type="textarea" v-model="form.remark" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card style="margin-top: 10px;">
            <div slot="header" class="clearfix" style="position: relative;">
              <span style="font-size: 16px; font-weight: 600;">货位维度</span>
              <span style="font-size: 13px;" v-if="dialogStatus != 'view'">(维度不存在可不填写)</span>
              <el-button size="mini" type="primary" @click="quickGeneration" style="margin-left: 10px;" v-if="dialogStatus != 'view'">快捷生成</el-button>

              <i class="el-icon-arrow-down" @click="dimensionVisible = false" v-show="dimensionVisible == true" style="padding: 0; position: absolute; right: 0; font-size: 20px; line-height: 30px;"></i>
              <i class="el-icon-arrow-right" @click="dimensionVisible = true" v-show="dimensionVisible == false" style="padding: 0; position: absolute; right: 0; font-size: 20px; line-height: 30px;"></i>
            </div>

            <el-row :gutter="10" v-show="dimensionVisible">
              <el-col :span="24">
                <el-form-item label="货架：" prop="shelf">
                  <div style="width: 100%; height: auto;">
                    <el-tag :key="shelf.name" v-for="shelf in shelfData" :closable="dialogStatus != 'view'" :disable-transitions="false" @close="handleTagClose(shelf)">
                      {{ shelf.name }}
                    </el-tag>
                    <el-input class="input-new-tag" v-if="tagInputVisible" v-model="tagInputValue" ref="saveTagInput" size="small" @keyup.enter.native="handleInputConfirm" @blur="handleInputConfirm">
                    </el-input>
                    <el-button v-else-if="dialogStatus != 'view'" class="button-new-tag" size="mini" @click="showTagInput">+ 添加</el-button>
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="行：" prop="row">
                  <div style="width: 100%; height: auto;">
                    <el-tag type="success" :key="row.name" v-for="row in rowData" :closable="dialogStatus != 'view'" :disable-transitions="false" @close="handleTagClose2(row)">
                      {{ row.name }}
                    </el-tag>
                    <el-input class="input-new-tag" v-if="tagInputVisible2" v-model="tagInputValue2" ref="saveTagInput2" size="small" @keyup.enter.native="handleInputConfirm2" @blur="handleInputConfirm2">
                    </el-input>
                    <el-button v-else-if="dialogStatus != 'view'" class="button-new-tag" size="mini" @click="showTagInput2">+ 添加</el-button>
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="列：" prop="column">
                  <div style="width: 100%; height: auto;">
                    <el-tag type="warning" :key="column.name" v-for="column in columnData" :closable="dialogStatus != 'view'" :disable-transitions="false" @close="handleTagClose3(column)">
                      {{ column.name }}
                    </el-tag>
                    <el-input class="input-new-tag" v-if="tagInputVisible3" v-model="tagInputValue3" ref="saveTagInput3" size="small" @keyup.enter.native="handleInputConfirm3" @blur="handleInputConfirm3">
                    </el-input>
                    <el-button v-else-if="dialogStatus != 'view'" class="button-new-tag" size="mini" @click="showTagInput3">+ 添加</el-button>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <el-card style="margin-top: 10px;">
            <div slot="header" class="clearfix">
              <span style="font-size: 16px; font-weight: 600;">货位信息</span>
            </div>

            <vxe-toolbar ref="xToolbar" v-if="dialogStatus != 'view'">
              <template #buttons>
                <el-button size="mini" type="success" :loading="loading" @click="handleCreatePosition">新增货位</el-button>
                <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px">删除货位</el-button>
              </template>
            </vxe-toolbar>
            <vxe-table border show-overflow ref="xTable" :max-height="400" size="mini" keep-source :data="tableData">
              <vxe-table-column type="checkbox" align="center" width="55" v-if="dialogStatus != 'view'" />
              <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
              <vxe-table-column field="name" title="货位名称" align="center" key="20" />
              <vxe-table-column field="remark" title="备注" align="center" key="30" />
              <vxe-table-column field="options" title="操作" align="center" key="40" v-if="dialogStatus != 'view'">
                <template slot-scope="scope">
                  <el-button type="text" size="mini" @click="handleEdit(scope.row)">编辑</el-button>
                  <el-popover style="margin-left: 10px;" :ref="scope.row.index" placement="top" width="180">
                    <p>确定删除吗？</p>
                    <div style="text-align: right; margin: 0">
                      <el-button size="mini" type="text" @click="$refs[scope.row.index].doClose()">取消</el-button>
                      <el-button :loading="loading" type="primary" size="mini" @click="subDelete(scope.row)">确定
                      </el-button>
                    </div>
                    <el-button slot="reference" type="text" size="mini">删除</el-button>
                  </el-popover>
                </template>
              </vxe-table-column>
            </vxe-table>
          </el-card>
        </el-col>
      </el-row>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="cancel">取消</el-button>
      <el-button :loading="loading" type="primary" @click="doSubmit" v-if="dialogStatus != 'view'">确认</el-button>
      <el-button :loading="loading" type="primary" @click="dialogStatus = 'update'" v-if="dialogStatus == 'view'" style="margin-left: 10px;">编辑</el-button>
    </div>

    <el-dialog ref="positionDialog" :append-to-body="true" :visible.sync="positionVisible" :title="posiTitleMap[posiDialogStatus]" width="360px" :close-on-click-modal="false">
      <el-form ref="positionForm" :model="positionRow" :rules="positionRules" size="small" label-width="60px">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="名称" prop="name">
              <el-input v-model="positionRow.name" clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" v-model="positionRow.remark" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="text" @click="positionVisible = false">取消</el-button>
        <el-button :loading="loading" type="primary" @click="doSubmitPosition">确认</el-button>
      </div>
    </el-dialog>

  </el-dialog>
</template>

<script>
import { add, update, detail } from "@/api/basedata/repository";
import { guid, trimString } from "@/api/guid";

export default {
  props: {
    sup_this: {
      type: Object,
      default: null,
    },
  },
  components: {},
  data() {
    return {
      loading: false,
      dialogVisible: false,
      dialogStatus: "create",
      titleMap: {
        create: `新增`,
        update: `编辑`,
        view: `详情`,
      },
      form: {
        id: null,
        name: null,
        remark: null,
        shelfList: [],
        rowList: [],
        columnList: [],
        positions: [],
      },
      shelfData: [],
      rowData: [],
      columnData: [],
      rules: {
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
      },
      dimensionVisible: false,
      tagInputVisible: false,
      tagInputValue: "",
      tagInputVisible2: false,
      tagInputValue2: "",
      tagInputVisible3: false,
      tagInputValue3: "",
      tableData: [],
      positionVisible: false,
      posiTitleMap: {
        create: `货位新增`,
        update: `货位编辑`,
      },
      posiDialogStatus: "create",
      positionRow: {
        index: null,
        name: null,
        remark: null,
      },
      positionRules: {
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
      },
    };
  },
  computed: {},
  methods: {
    handleBatchDel() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let indexs = [];
        selRows.map((r) => {
          indexs.push(r.index);
        });
        console.log("🚀 ~ selRows.map ~ indexs:", indexs);

        this.$confirm("是否确认删除", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.tableData = this.tableData.filter((r) => {
              return indexs.indexOf(r.index) < 0;
            });

            this.loading = false;
          })
          .catch(() => {
            this.loading = false;
          });
      } else {
        this.loading = false;

        this.$notify({
          title: "请选择要删除数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    handleCreatePosition() {
      this.positionRow = {
        index: null,
        name: null,
        remark: null,
      };
      this.posiDialogStatus = "create";
      this.positionVisible = true;
    },
    doSubmitPosition() {
      this.loading = true;

      this.$refs["positionForm"].validate((valid) => {
        if (valid) {
          if (this.posiDialogStatus == "create") {
            let tf = this.tableData.some((r) => {
              if (r.name == this.positionRow.name) {
                return true;
              }
            });
            if (!!tf) {
              this.$message.warning("相同名称的货位已存在，无法追加");
            } else {
              let datas = [];
              datas.push({
                index: guid(),
                name: this.positionRow.name,
                remark: this.positionRow.remark,
              });
              this.tableData.map((r) => {
                datas.push({
                  index: r.index,
                  name: r.name,
                  remark: r.remark,
                });
              });

              this.tableData = datas;

              this.positionVisible = false;
            }
          } else if (this.posiDialogStatus == "update") {
            let tf = this.tableData.some((r) => {
              if (
                r.index != this.positionRow.index &&
                r.name == this.positionRow.name
              ) {
                return true;
              }
            });
            if (!!tf) {
              this.$message.warning("相同名称的货位已存在，无法追加");
            } else {
              this.tableData.some((r) => {
                if (r.index == this.positionRow.index) {
                  r.name = this.positionRow.name;
                  r.remark = this.positionRow.remark;

                  return true;
                }
              });

              this.positionVisible = false;
            }
          }
        } else {
          return false;
        }
      });

      this.loading = false;
    },
    handleEdit(row) {
      this.positionRow = {
        index: row.index,
        name: row.name,
        remark: row.remark,
      };
      this.posiDialogStatus = "update";
      this.positionVisible = true;
    },
    subDelete(row) {
      this.loading = true;

      this.tableData = this.tableData.filter((r) => {
        return r.index != row.index;
      });

      this.loading = false;
    },
    quickGeneration() {
      this.loading = true;

      if (
        (!this.shelfData || this.shelfData.length <= 0) &&
        (!this.rowData || this.rowData.length <= 0) &&
        (!this.columnData || this.columnData.length <= 0)
      ) {
        this.$confirm(
          "未检测到 货架/行/列 数据，当前操作将清空货位信息",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(() => {
            this.tableData = [];

            this.loading = false;
          })
          .catch(() => {
            // this.$message({
            //   type: 'info',
            //   message: '已取消操作'
            // });

            this.loading = false;
          });
      } else {
        this.$confirm(
          "是否覆盖当前货位信息，覆盖将会清空现有货位信息",
          "提示",
          {
            distinguishCancelAndClose: true,
            confirmButtonText: "覆盖",
            cancelButtonText: "追加",
            type: "warning",
          }
        )
          .then(() => {
            // 覆盖

            let positions = this.doPositions();
            this.tableData = [];
            positions.map((r) => {
              this.tableData.push({
                index: guid(),
                name: r,
                remark: null,
              });
            });

            this.loading = false;

            this.$message({
              type: "success",
              message: "覆盖完成!",
            });
          })
          .catch((action) => {
            if (action === "cancel") {
              // 追加

              let positions = this.doPositions();
              let datas = [];
              positions.map((r) => {
                datas.push({
                  index: guid(),
                  name: r,
                  remark: null,
                });
              });
              this.tableData.map((r) => {
                datas.push({
                  index: r.index,
                  name: r.name,
                  remark: r.remark,
                });
              });
              this.tableData = datas;

              this.loading = false;

              this.$message({
                type: "info",
                message: "追加完成!",
              });
            } else {
              this.loading = false;
            }
          });
      }
    },
    doPositions() {
      let positions = [];

      if (!!this.shelfData && this.shelfData.length > 0) {
        // 货架有数据

        this.shelfData.map((r) => {
          if (!!this.rowData && this.rowData.length > 0) {
            // 货架有数据，行有数据

            this.rowData.map((t) => {
              if (!!this.columnData && this.columnData.length > 0) {
                // 货架有数据，行有数据，列有数据

                this.columnData.map((p) => {
                  positions.push(r.name + "-" + t.name + "-" + p.name);
                });
              } else {
                // 货架有数据，行有数据，列无数据
                positions.push(r.name + "-" + t.name);
              }
            });
          } else if (!!this.columnData && this.columnData.length > 0) {
            // 货架有数据，行无数据，列有数据
            this.columnData.map((p) => {
              positions.push(r.name + "-" + p.name);
            });
          }
        });
      } else if (!!this.rowData && this.rowData.length > 0) {
        // 货架无数据，行有数据

        this.rowData.map((t) => {
          if (!!this.columnData && this.columnData.length > 0) {
            // 货架无数据，行有数据，列有数据

            this.columnData.map((p) => {
              positions.push(t.name + "-" + p.name);
            });
          } else {
            // 货架无数据，行有数据，列无数据
            positions.push(t.name);
          }
        });
      } else if (!!this.columnData && this.columnData.length > 0) {
        // 货架无数据，行无数据，列有数据
        this.columnData.map((p) => {
          positions.push(p.name);
        });
      }

      return positions;
    },
    handleTagClose(shelf) {
      for (var i = 0; i < this.shelfData.length; i++) {
        if (this.shelfData[i].name == shelf.name) {
          this.shelfData.splice(i, 1);
          return;
        }
      }
    },
    handleInputConfirm() {
      let tagInputValue = this.tagInputValue;
      if (tagInputValue && trimString(tagInputValue)) {
        let tf = this.shelfData.some((r) => {
          if (r.name == tagInputValue) {
            return true;
          }
        });
        if (!tf) {
          this.shelfData.push({
            index: guid(),
            name: tagInputValue,
          });
        } else {
          this.$message.warning("填写的 货架 已存在");
        }
      }
      this.tagInputVisible = false;
      this.tagInputValue = "";
    },
    showTagInput() {
      this.tagInputVisible = true;
      this.$nextTick((_) => {
        this.$refs.saveTagInput.$refs.input.focus();
      });
    },
    handleTagClose2(row) {
      for (var i = 0; i < this.rowData.length; i++) {
        if (this.rowData[i].name == row.name) {
          this.rowData.splice(i, 1);
          return;
        }
      }
    },
    handleInputConfirm2() {
      let tagInputValue2 = this.tagInputValue2;
      if (tagInputValue2 && trimString(tagInputValue2)) {
        let tf = this.rowData.some((r) => {
          if (r.name == tagInputValue2) {
            return true;
          }
        });
        if (!tf) {
          this.rowData.push({
            index: guid(),
            name: tagInputValue2,
          });
        } else {
          this.$message.warning("填写的 行 已存在");
        }
      }
      this.tagInputVisible2 = false;
      this.tagInputValue2 = "";
    },
    showTagInput2() {
      this.tagInputVisible2 = true;
      this.$nextTick((_) => {
        this.$refs.saveTagInput2.$refs.input.focus();
      });
    },
    handleTagClose3(column) {
      for (var i = 0; i < this.columnData.length; i++) {
        if (this.columnData[i].name == column.name) {
          this.columnData.splice(i, 1);
          return;
        }
      }
    },
    handleInputConfirm3() {
      let tagInputValue3 = this.tagInputValue3;
      if (tagInputValue3 && trimString(tagInputValue3)) {
        let tf = this.columnData.some((r) => {
          if (r.name == tagInputValue3) {
            return true;
          }
        });
        if (!tf) {
          this.columnData.push({
            index: guid(),
            name: tagInputValue3,
          });
        } else {
          this.$message.warning("填写的 列 已存在");
        }
      }
      this.tagInputVisible3 = false;
      this.tagInputValue3 = "";
    },
    showTagInput3() {
      this.tagInputVisible3 = true;
      this.$nextTick((_) => {
        this.$refs.saveTagInput3.$refs.input.focus();
      });
    },
    handleCreate() {
      this.form = {
        id: null,
        name: null,
        remark: null,
        shelfList: [],
        rowList: [],
        columnList: [],
        positions: [],
      };
      this.shelfData = [];
      this.rowData = [];
      this.columnData = [];
      this.tableData = [];
      this.dialogStatus = "create";
    },
    beforeClose(done) {
      this.resetForm();
      done();
    },
    cancel() {
      this.resetForm();
    },
    resetForm() {
      this.dialogVisible = false;
      this.$refs["form"].resetFields();
      this.form = {
        id: null,
        name: null,
        remark: null,
        shelfList: [],
        rowList: [],
        columnList: [],
        positions: [],
      };
      this.shelfData = [];
      this.rowData = [];
      this.columnData = [];
      this.tableData = [];
    },
    doSubmit() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.form.shelfList = this.shelfData;
          this.form.rowList = this.rowData;
          this.form.columnList = this.columnData;

          this.form.positions = this.tableData;

          if (this.dialogStatus == "create") {
            this.loading = true;
            this.doAdd();
          } else if (this.dialogStatus == "update") {
            this.loading = true;
            this.doEdit();
          }
        } else {
          return false;
        }
      });
    },
    doAdd() {
      add(this.form)
        .then((res) => {
          this.form = res.data;
          this.dialogStatus = "view";

          this.$message.success("添加成功");
          this.loading = false;

          if (!!this.sup_this) {
            this.sup_this.handleSearch();
          }
        })
        .catch((err) => {
          this.loading = false;
          console.log(err);
        });
    },
    doEdit() {
      update(this.form)
        .then((res) => {
          this.form = res.data;
          this.dialogStatus = "view";

          this.$message.success("修改成功");
          this.loading = false;

          if (!!this.sup_this) {
            this.sup_this.handleSearch();
          }
        })
        .catch((err) => {
          this.loading = false;
          console.log(err);
        });
    },
    getInfo() {
      this.loading = true;
      detail(this.form.id)
        .then((res) => {
          this.form = res.data;

          // 货架
          this.shelfData = [];
          if (!!this.form.shelfList && this.form.shelfList.length > 0) {
            this.form.shelfList.map((r) => {
              var item = {
                index: guid(),
                ...r,
              };
              item.id = null;
              this.shelfData.push(item);
            });
          }

          // 行
          this.rowData = [];
          if (!!this.form.rowList && this.form.rowList.length > 0) {
            this.form.rowList.map((r) => {
              var item = {
                index: guid(),
                ...r,
              };
              item.id = null;
              this.rowData.push(item);
            });
          }

          // 列
          this.columnData = [];
          if (!!this.form.columnList && this.form.columnList.length > 0) {
            this.form.columnList.map((r) => {
              var item = {
                index: guid(),
                ...r,
              };
              item.id = null;
              this.columnData.push(item);
            });
          }

          // 货位
          this.tableData = [];
          if (!!this.form.positions && this.form.positions.length > 0) {
            this.form.positions.map((r) => {
              var item = {
                index: guid(),
                ...r,
              };
              item.id = null;
              this.tableData.push(item);
            });
          }

          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
          console.log(err);
        });
    },
  },
};
</script>

<style scoped>
::v-deep .el-input.is-disabled .el-input__inner {
  color: #75777a;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  color: #75777a;
}

::v-deep .el-dialog__body {
  padding: 0px 20px;
}

::v-deep .el-card__header {
  padding: 10px 20px;
}

::v-deep .el-card__body {
  padding: 10px 20px;
}

.el-tag + .el-tag {
  margin-left: 10px;
}

.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}

.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}
</style>