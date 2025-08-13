<template>
  <div class="app-container">
    <el-form ref="queryFormRef" :model="queryParams" inline>
      <el-row justify="space-between" type="flex">
        <el-col :span="20">
          <el-form-item label="编号" prop="no">
            <el-input v-model="queryParams.no" clearable size="mini" style="width: 190px;"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
          <el-button @click="resetEvent" type="primary" size="mini" style="margin-left: 10px;">重置</el-button>
        </el-col>
      </el-row>
    </el-form>

    <vxe-toolbar ref="xToolbar" v-if="!isDialog">
      <template #buttons>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSearch">刷新</el-button>
        <el-button size="mini" type="primary" :loading="loading" @click="handleAdd">新增</el-button>
        <el-button size="mini" type="danger" :loading="loading" @click="handleBatchDel" style="margin-left: 10px" v-if="!selMode">删除</el-button>
        <el-button size="mini" type="success" plain :loading="loading" @click="handleExport">导出</el-button>

      </template>
    </vxe-toolbar>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id" :row-config="{ height: 100 }" :checkbox-config="{ range: true, trigger: 'row' }">
      <vxe-table-column type="checkbox" align="center" width="55" />
      <vxe-table-column type="seq" title="序号" align="center" width="55" />
      <vxe-table-column field="packNo" title="编号" align="center" min-width="110">
        <template #default="{ row }">
          <div style="display: flex; flex-direction: column;">
            <span @click="toListEvent(row)" style="color: #1890ff; cursor: pointer;">{{ row.packNo }}</span>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="packer" title="包装人" align="center" min-width="110">
      </vxe-table-column>
      <vxe-table-column field="packTime" title="打包日期" align="center" min-width="110">
        <template #default="{ row }">
          <span>{{row.packTime | dateFilter}}</span>
        </template>
      </vxe-table-column>

      <vxe-table-column title="名称"  align="center" field="productName" min-width="100"></vxe-table-column>
      <vxe-table-column title="颜色"  align="center" field="color" min-width="60"></vxe-table-column>
      <vxe-table-column title="尺码"  align="center" field="specification" min-width="60"></vxe-table-column>
      <vxe-table-column title="单位"  align="center" field="unitName" min-width="60"></vxe-table-column>
      <vxe-table-column title="库存数"  align="center" field="allQty" min-width="60"></vxe-table-column>
      <vxe-table-column title="打包数量"  align="center" field="usedQty" min-width="100">
      </vxe-table-column>
      <vxe-table-column title="每包数"  align="center" field="perQty" min-width="100">
      </vxe-table-column>
      <vxe-table-column title="包数"  align="center" field="count" min-width="60"></vxe-table-column>
      <vxe-table-column title="仓库"  align="center" field="repositoryName" min-width="60"></vxe-table-column>
      <vxe-table-column title="货位"  align="center" field="positionName" min-width="60"></vxe-table-column>

      <vxe-table-column field="options" title="操作" align="center" width="300">
        <template #default="{ row }">
          <div class="optionsCellClass">
            <el-button type="text" size="mini" v-if="row.billStatus != 1 && row.billStatus != 2" @click="submitData(row)">提交</el-button>
            <el-button @click.stop="toEditEvent(row)" :disabled="loading" type="text">修改</el-button>
            <el-button type="text" size="mini" v-if="row.billStatus == 2" @click="unAuditData(row)">反审核</el-button>
            <el-button v-if="row.billStatus == 2" @click="printPackageNoEvent(row)" :disabled="loading" type="text">打印包号</el-button>

            <el-button @click.stop="handleDel(row)" :disabled="loading" type="text" v-if="row.billStatus != 1 && row.billStatus != 2">删除</el-button>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

    <submitProcess ref="submitProcess" :workFlow="workFlow" @resetList="resetList" @showView="showView"></submitProcess>

    <mainDialog ref="mainDialog"></mainDialog>

    <printPackageNo ref="printPackageNoRef" :packages="packages" />
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import {
  itemPage,
  removeById,
  removeByIds,
  submit,
  batchSubmitByIds,
  unAudit,
  batchUnAuditByIds,
  doAction,
  batchDoAction,
  listPackageNoById,
  itemExport
} from "@/api/inv/invPackage";
import {
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
} from "@/api/workflow/flowable";

import submitProcess from "@/components/Flowable/submitProcess";
import mainDialog from "./mainDialog.vue";
import printPackageNo from "@/views/inv/package/components/printPackageNo";

export default {
  name: "prdPackageList",
  props: {
    selMode: {
      type: Boolean,
      default: false,
    },
    selStatus: {
      type: String,
      default: "",
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
    srcId: {
      type: String,
      default: "",
    },
    isDialog: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    submitProcess,
    mainDialog,
    printPackageNo,
  },
  data() {
    return {
      sup_this: this,
      /** 加载中 */
      loading: false,
      /** 审批流信息 */
      workFlow: null,
      /** 分页参数 */
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      showAllQueryParams: false,
      /** 过滤条件 */
      queryParams: {
        no: null,
      },
      /** 时间控件配置参数 */
      pickerOptions: {
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit("pick", [start, end]);
            },
          },
        ],
      },
      /** 列表数据 */
      tableData: [],
      /** 列表高度 */
      heightNumber: 550,
      /** 需要打印的条码 */
      packages: [],
    };
  },
  provide() {
    return {
      api: {
        doAction: doAction,
        batchDoAction: batchDoAction,
      },
    };
  },
  created() {
    this.handleSearch(true);
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    checkPermission,
    /** 翻页 */
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    /** 查询 */
    handleSearch(isReset = false) {
      getWorkFlowByTableId("11111", "外部表单").then((res) => {
        this.workFlow = res.data;
      });

      if (isReset) {
        this.tablePage.current = 1;
      }
      if (!!this.isDialog) {
        this.queryParams.srcId = this.srcId;
      }

      this.loading = true;
      itemPage(this.tablePage, this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          this.loading = false;

          if (isReset) {
            if (this.$refs.xTable) {
              this.$refs.xTable.clearCheckboxReserve();
            }
            this.selectionRows = [];
          }
        })
        .catch((err) => {
          console.log(err);
          this.loading = false;
        });
    },
    /** 重置 */
    resetEvent() {
      this.$refs.queryFormRef.resetFields();
      this.handleSearch(true);
    },
    /** 新增 */
    handleAdd() {
      const addFullPath =
        this.$route.fullPath.substring(
          0,
          this.$route.fullPath.lastIndexOf("/") + 1
        ) + "add";
      this.$router.push({
        path: addFullPath,
        query: {
          dialogStatus: "add",
          srcId: "1",
        },
      });
    },
    /** 提交 */
    handleBatchSubmit() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let ids = [];
        selRows.map((r) => {
          ids.push(r.id);
        });

        if (!this.workFlow) {
          this.loading = true;

          this.$confirm("是否确认提交", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              batchSubmitByIds(ids)
                .then((res) => {
                  this.loading = false;

                  this.selectionRows.map((r) => {
                    if (ids.indexOf(r.id)) {
                      r.billStatus = this.CONSTANTS.billStatus.C;
                    }
                  });

                  if (!!res) {
                    this.$notify({
                      title: res.data,
                      type: "success",
                      duration: 2500,
                    });
                  }
                })
                .catch((err) => {
                  this.loading = false;
                })
                .finally(() => {
                  this.handleSearch();
                });
            })
            .catch(() => {
              this.loading = false;
            });
        } else {
          let verifyResult = this.verifyBillStatusBeforeUpdate(selRows);
          if (verifyResult !== "true") {
            this.$message.error(verifyResult);
          } else {
            this.$confirm("确认提交？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                let queryData = { workFlowId: this.workFlow.id };
                getCCNode(queryData).then((res) => {
                  res.data.map((c) => {
                    if (c.ccSelfSelectFlag === "1") {
                      c.nodeUserIds = [];
                      if (c.nodeUserList.length > 0) {
                        c.nodeUserList.map((n) => {
                          c.nodeUserIds.push(n.targetId);
                        });
                      }
                    }
                  });
                  this.$refs.submitProcess.childNodes = res.data;
                });
                this.$refs.submitProcess.isBatch = true;
                this.$refs.submitProcess.ids = ids;
                this.$refs.submitProcess.billStatus = 1;
                this.$refs.submitProcess.initiationProcessDialogVisible = true;
              })
              .catch(() => {});
          }
        }
      } else {
        this.loading = false;

        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    /** 批量反审核 */
    handleBatchUnAudit() {
      this.loading = true;

      let selRows = this.$refs.xTable.getCheckboxRecords(true);
      if (!!selRows && selRows.length > 0) {
        let ids = [];
        selRows.map((r) => {
          ids.push(r.id);
        });
        this.$confirm("是否确认反审核", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            batchUnAuditByIds(ids)
              .then((res) => {
                this.loading = false;

                this.selectionRows.map((r) => {
                  if (ids.indexOf(r.id) >= 0) {
                    r.billStatus = this.CONSTANTS.billStatus.D;
                  }
                });

                if (!!res) {
                  this.$notify({
                    title: res.data,
                    type: "success",
                    duration: 2500,
                  });
                }
              })
              .catch((err) => {
                this.loading = false;
                // this.$message.warning("反审核异常：" + err);
              })
              .finally(() => {
                this.handleSearch();
              });
          })
          .catch(() => {
            this.loading = false;
          });
      } else {
        this.loading = false;

        this.$notify({
          title: "请选择数据",
          type: "warning",
          duration: 2500,
        });
      }
    },
    /** 导出 */
    handleExport() {
      itemExport(this.queryParams).then((res) => {
        const blob = new Blob([res.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }); // 处理文档流
        const headInfo = res.headers["content-disposition"];
        const fileName = headInfo
          ? decodeURI(headInfo.substring(headInfo.lastIndexOf("=") + 1))
          : "打包列表导出.xlsx";
        const elink = document.createElement("a");
        elink.download = fileName;
        elink.style.display = "none";
        elink.href = URL.createObjectURL(blob);
        document.body.appendChild(elink);
        elink.click();
        URL.revokeObjectURL(elink.href); // 释放URL 对象
        document.body.removeChild(elink);
      });
    },
    /** 批量删除 */
    handleBatchDel() {
      let checkedRow = this.$refs.xTable.getCheckboxRecords(true);
      if (!checkedRow || checkedRow.length == 0) {
        this.$notify.warning("请选择需要删除的行");
        return;
      }
      this.loading = true;
      removeByIds({ ids: checkedRow.map((t) => t.pid) })
        .then((res) => {
          this.$notify.success("删除成功！");
          this.handleSearch(true);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 删除 */
    handleDel(row) {
      this.loading = true;
      removeById(row.pid)
        .then((res) => {
          this.$notify.success("删除成功！");
          this.handleSearch(true);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 单元格双击事件 */
    dbClick(item) {
      if (item.row) {
        if (!this.selMultiple) {
          this.$emit("chooseData", item.row);
        } else {
          let selRows = this.selectionRows;
          selRows.push(item.row);
          this.$emit("chooseData", selRows);
        }
      }
    },
    /** 更多按钮点击事件 */
    handleMore(command, row) {
      if (command == "delete") {
        this.handleDel(row);
      }
    },
    /** 跳转查看界面 */
    toListEvent(row) {
      if (!!this.isDialog) {
        this.$refs.mainDialog.dialogStatus = "view";
        this.$refs.mainDialog.isDialog = true;
        this.$refs.mainDialog.id = row.pid;
        this.$refs.mainDialog.dialogVisible = true;
      } else {
        this.toViewByPath(
          this.$route,
          "detail",
          { dialogStatus: "view", id: row.pid },
          false
        );
      }
    },
    unAuditData(row) {
      this.loading = true;
      unAudit(row.pid)
        .then((res) => {
          this.loading = false;

          this.$notify({
            title: "提交成功",
            type: "success",
            duration: 2500,
          });
        })
        .catch((err) => {
          this.loading = false;
          // this.$message.warning("反审核异常：" + err);
        })
        .finally(() => {
          this.handleSearch();
        });
    },
    submitData(row) {
      if (!this.workFlow) {
        this.loading = true;
        submit(row.pid)
          .then((res) => {
            this.loading = false;

            this.$store.dispatch("setApprovingCount", 0);

            this.$notify({
              title: "提交成功",
              type: "success",
              duration: 2500,
            });
          })
          .catch((err) => {
            this.loading = false;
            // this.$message.warning("提交异常：" + err);
          })
          .finally(() => {
            this.handleSearch();
          });
      } else {
        let form = { ...row };
        form.billStatus = 1;
        let queryData = { workFlowId: this.workFlow.id };
        getCCNode(queryData).then((res) => {
          res.data.map((c) => {
            if (c.ccSelfSelectFlag === "1") {
              c.nodeUserIds = [];
              if (c.nodeUserList.length > 0) {
                c.nodeUserList.map((n) => {
                  c.nodeUserIds.push(n.targetId);
                });
              }
            }
          });
          this.$refs.submitProcess.childNodes = res.data;
        });
        this.$refs.submitProcess.formData = form;
        this.$refs.submitProcess.isBatch = false;
        this.$refs.submitProcess.initiationProcessDialogVisible = true;
      }
    },
    /** 跳转修改界面 */
    toEditEvent(row) {
      this.toViewByPath(
        this.$route,
        "edit",
        { dialogStatus: "edit", id: row.pid },
        false
      );
    },
    resetList() {
      this.loading = false;

      this.handleSearch();

      this.$store.dispatch("setApprovingCount", 0);

      this.selectionRows.map((r) => {
        r.billStatus = this.CONSTANTS.billStatus.B;
      });
    },
    showView(val) {
      this.loading = false;

      this.handleSearch();

      this.$store.dispatch("setApprovingCount", 0);

      let currRow = this.$refs.xTable.getCurrentRecord();
      this.selectionRows.some((r) => {
        if (r.id == currRow.id) {
          r.billStatus = this.CONSTANTS.billStatus.B;

          return true;
        }
      });
    },
    /** 打印票菲事件 */
    printPackageNoEvent(row) {
      this.loading = true;
      listPackageNoById(row.pid)
        .then((res) => {
          this.packages = res.data;
          this.$refs.printPackageNoRef.visible = true;
        })
        .finally((err) => {
          this.loading = false;
        });
    },
  },
};
</script>

<style scoped>
::v-deep .el-form-item {
  margin-bottom: 0;
}
.optionsCellClass {
  white-space: normal;
}

.el-dropdown-link {
  cursor: pointer;
  color: #409eff;
  margin-left: 10px;
}
.el-icon-arrow-down {
  font-size: 12px;
}
</style>