<template>
  <el-dialog :title="title" :visible.sync="dialogVisible" append-to-body fullscreen :before-close="handleClose">
    <vxe-form :data="formData" @submit="findList">
      <span v-for="(item, index) in jsonData" :key="index">
        <vxe-form-item :title="item.label" :item-render="{}" :field="item.column" v-if="item.id !== 'generalButton' && item.id !== 'accessories' && item.id !== 'picture'">
          <template v-slot>
            <vxe-input v-model="queryDataForCustomFormData[item.column]" :placeholder="item.placeholder" v-if="item.id === 'singleLineInputBox' || item.id === 'multilineInputBox'" clearable></vxe-input>
            <vxe-select v-model="queryDataForCustomFormData[item.column]" :placeholder="item.placeholder" v-if="item.id === 'singleSelectBox'" clearable>
              <vxe-option v-for="(option, index1) in item.options" :key="index1" :value="option.value" :label="option.label"></vxe-option>
            </vxe-select>
            <vxe-radio-group v-model="queryDataForCustomFormData[item.column]" v-if="item.id === 'singleBox'">
              <vxe-radio v-for="(option, index1) in item.options" :label="option.value" :content="option.label" :key="index1"></vxe-radio>
            </vxe-radio-group>
            <vxe-checkbox-group v-model="queryDataForCustomFormData[item.column]" v-if="item.id === 'checkbox'">
              <vxe-checkbox v-for="(option, index1) in item.options" :label="option.value" :content="option.label" :key="index1"></vxe-checkbox>
            </vxe-checkbox-group>
            <vxe-input v-model="queryDataForCustomFormData[item.column]" :placeholder="item.placeholder" type="number" v-if="item.id === 'digitalInputBox'" clearable></vxe-input>
            <el-input v-model="queryDataForCustomFormData[item.column]" v-if="item.id == 'amountOfMoney'" size="small" onkeyup="value=value.replace(/[^\d{1,}\.\d{1,}|\d{1,}]/g,'').replace('.','$#$').replace(/\./g,'').replace('$#$','.').replace(/\.{2,}/g,'.').replace(/^(\-)*(\d+)\.(\d\d).*$/,'$1$2.$3')"></el-input>
          </template>
        </vxe-form-item>
      </span>
      <vxe-form-item>
        <template v-slot>
          <vxe-button type="submit" status="primary">查询</vxe-button>
          <vxe-button type="reset">重置</vxe-button>
          <vxe-button status="primary" @click="addData">新增</vxe-button>
        </template>
      </vxe-form-item>
    </vxe-form>
    <vxe-table v-if="isShow" show-overflow :height="heightNum" border :loading="loading" :data="tableData">
      <vxe-table-column type="seq" title="序号" width="60" align="center"></vxe-table-column>
      <vxe-table-column :title="item.label" v-for="(item, index) in jsonData" :key="index" align="center">
        <template v-slot="{row}">
          <div>
            <span v-if="item.id == 'singleLineInputBox' || item.id == 'multilineInputBox' || item.id == 'digitalInputBox'">
              {{row[item.column]}}
            </span>
            <span v-if="item.id == 'singleSelectBox' || item.id == 'singleBox'">
              <span v-for="(option) in item.options" :key="option.value">
                <span v-if="option.value == row[item.column]">
                  {{option.label}}
                </span>
              </span>
            </span>
            <span v-if="item.id == 'checkbox'">
              <span v-for="(option) in item.options" :key="option.value">
                <span v-for="(ch, index) in row[item.column]" :key="index">
                  <span v-if="option.value == ch">
                    {{option.label + ','}}
                  </span>
                </span>
              </span>
            </span>
            <span v-if="item.id == 'dateInput'">
              {{row[item.column]}}
            </span>
            <span v-if="item.id == 'dateRange'">
              {{row[item.column]}}
            </span>
            <span v-if="item.id == 'picture'">
              <el-image style="width: 100px; height: 100px" :src="row[item.column]" :fit="fit"></el-image>
            </span>
            <span v-if="item.id == 'switch'">
              <span v-if="row[item.column]">是</span>
              <span v-else>否</span>
            </span>
            <span v-if="item.id == 'amountOfMoney'">
              {{row[item.column]}}
            </span>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column title="流程状态" width="120" align="center" v-if="workFlow">
        <template v-slot="{row}">
          <div>
            <span v-if="row.workFlowInstantiateStatus == null">
              未提交流程
            </span>
            <span v-if="row.workFlowInstantiateStatus == 0">
              启用中
            </span>
            <span v-if="row.workFlowInstantiateStatus == 1">
              已完结
            </span>
            <span v-if="row.workFlowInstantiateStatus == 2">
              已作废
            </span>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column title="操作" width="300" align="center">
        <template v-slot="{row}">
          <div>
            <el-button type="primary" plain size="mini" @click="openStartWorkFlow(row)" v-if="row.isShowStartFlowButton">提交流程</el-button>
            <el-button type="primary" plain size="mini" @click="doApprove(row)" v-if="row.isShowDoNextFlowButton">审批</el-button>
            <el-button type="primary" size="mini" @click="seeDetails(row)">查看详情</el-button>
            <el-popover :ref="row.id" placement="top" width="180" style="margin-left: 10px;">
              <p>此操作将删除该条信息，确认执行吗？</p>
              <div style="text-align: right; margin: 0">
                <el-text-button title="取消" @click="$refs[row.id].doClose()"></el-text-button>
                <el-text-button title="确定" :loading="delLoading" @click="subDelete(row.id)"></el-text-button>
              </div>
              <el-delete-button slot="reference"></el-delete-button>
            </el-popover>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <el-dialog title="发起流程" :visible.sync="initiationProcessDialogVisible" append-to-body :close-on-click-modal="false" :close-on-press-escape="false" width="30%" :before-close="handleClose1">
      <h4 style="margin-left: 30px;">是否确认发起流程？</h4>
      <el-form ref="form" label-width="120px">
        <el-form-item :label="'抄送人' + (index + 1)" v-for="(childNode, index) in childNodes" :key="index">
          <span v-if="childNode.ccSelfSelectFlag == 0">
            <span v-for="(nodeUser, index) in nextChildNode.nodeUserList" :key="index">
              {{nodeUser.name}}
            </span>
          </span>
          <span v-if="childNode.ccSelfSelectFlag == 1">
            <el-select v-model="childNode.nodeUserIds" multiple placeholder="请选择" size="mini">
              <el-option v-for="item in employees" :key="item.id" :label="item.employeeName" :value="item.id">
              </el-option>
            </el-select>
          </span>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-cancel-button @click="initiationProcessDialogVisible = false">取 消</el-cancel-button>
        <el-save-button @click="doStartWorkFlow" :loading="startFlowLoading">确 定</el-save-button>
      </span>
    </el-dialog>
    <vxe-pager perfect :current-page.sync="tablePage.current" :page-size.sync="tablePage.size" :total="tablePage.total" :layouts="['PrevJump', 'PrevPage', 'JumpNumber', 'NextPage', 'NextJump', 'Sizes', 'FullJump', 'Total']" @page-change="handlePageChange">
    </vxe-pager>
    <addForm v-if="obj" ref="addForm" :title="obj.title" :toSize="obj.toSize" :customFormId="obj.id" :sub_this="sub_this" :obj="obj"></addForm>
    <formDetails ref="formDetails"></formDetails>
    <formApprove ref="formApprove" :sub_this="sub_this" v-if="isShowFormApprove" :key="formApproveKey"></formApprove>
  </el-dialog>
</template>

<script>
import {
  customFormDataPage,
  deleteCustomFormData,
} from "@/api/workflow/customFormData";
import addForm from "./addForm";
import formDetails from "./formDetails";
import formApprove from "./formApprove";
import {
  startWorkFlow,
  getWorkFlowByTableId,
  getCurrentNodes,
  getCCNode,
  getEmployees,
} from "@/api/workflow/flowable";
export default {
  data() {
    return {
      dialogVisible: false,
      loading: false,
      tableData: [],
      formData: {},
      title: "",
      obj: null,
      tablePage: {
        total: 0,
        size: 20,
        current: 1,
      },
      delLoading: false,
      heightNum: 400,
      jsonData: [],
      queryDataForCustomFormData: {},
      workFlow: null,
      initiationProcessDialogVisible: false,
      thisRow: null,
      childNodes: [],
      employees: [],
      startFlowLoading: false,
      sub_this: this,
      isShow: false,
      isShowFormApprove: true,
      formApproveKey: 1,
    };
  },
  components: {
    addForm,
    formDetails,
    formApprove,
  },
  created() {
    this.heightNum = document.body.clientHeight - 220;
    getEmployees().then((employees) => {
      this.employees = employees;
    });
  },
  methods: {
    openStartWorkFlow(row) {
      this.thisRow = row;
      let formData = JSON.parse(JSON.stringify(this.thisRow));
      delete formData._XID;
      let queryData = { workFlowId: this.workFlow.id, formData };
      this.childNodes = [];
      getCCNode(queryData).then((res) => {
        this.childNodes = res;
        this.childNodes.map((c) => {
          if (c.ccSelfSelectFlag === "1") {
            c.nodeUserIds = [];
            if (c.nodeUserList.length > 0) {
              c.nodeUserList.map((n) => {
                c.nodeUserIds.push(n.targetId);
              });
            }
          }
        });
      });
      this.initiationProcessDialogVisible = true;
    },
    handleClose1(done) {
      done();
    },
    doStartWorkFlow(row) {
      let formData = JSON.parse(JSON.stringify(this.thisRow));
      delete formData._XID;
      this.startFlowLoading = true;
      startWorkFlow({
        workFlowId: this.workFlow.id,
        userId: this.$store.getters.userObj.id,
        formData: formData,
        childNodes: this.childNodes,
      })
        .then((res) => {
          this.$notify({
            title: "成功",
            message: "流程发起成功",
            type: "success",
          });
          this.startFlowLoading = false;
          this.initiationProcessDialogVisible = false;
          this.findList();
        })
        .catch((err) => {
          this.startFlowLoading = false;
          this.$notify.error({
            title: "错误",
            message: "流程发起失败",
          });
        });
    },
    doApprove(row) {
      this.formApproveKey++;
      this.isShowFormApprove = false;
      this.isShowFormApprove = true;
      setTimeout(() => {
        this.$refs.formApprove.init(this.jsonData, row, this.title);
      }, 20);
    },
    seeDetails(row) {
      this.$refs.formDetails.init(this.jsonData, row, this.title);
    },
    handleClose(done) {
      done();
    },
    findList() {
      this.loading = true;
      this.formData.current = this.tablePage.current;
      this.formData.size = this.tablePage.size;
      this.formData.customFormId = this.obj.id;
      this.formData.queryDataForCustomFormDataStr = JSON.stringify(
        this.queryDataForCustomFormData
      );
      this.tableData = [];
      customFormDataPage(this.formData)
        .then((res) => {
          this.tablePage.total = res.total;
          if (res.records.length > 0) {
            let formIds = [];
            res.records.map((r) => {
              let rowData = JSON.parse(r.jsonData);
              rowData.id = r.id;
              rowData.isShowStartFlowButton = false;
              rowData.isShowDoNextFlowButton = false;
              rowData.workFlowInstantiateStatus = null;
              rowData.workFlowInstantiateId = null;
              rowData.currentNodeId = null;
              this.tableData.push(rowData);
              formIds.push(r.id);
            });
            if (this.workFlow) {
              let userObj = this.$store.getters.user;
              if (formIds.length > 0) {
                getCurrentNodes({
                  formIds: formIds,
                  flowUser: {
                    employeeName: userObj.name,
                    id: userObj.id,
                  },
                  workFlowId: this.workFlow.id,
                })
                  .then((res) => {
                    this.tableData.map((t) => {
                      if (res.length > 0) {
                        res.map((re) => {
                          if (t.id === re.fromId) {
                            if (re.workFlowInstantiateStatus === 0) {
                              t.isShowDoNextFlowButton = true;
                            } else {
                              t.isShowDoNextFlowButton = false;
                            }
                            t.workFlowInstantiateStatus =
                              re.workFlowInstantiateStatus;
                            t.workFlowInstantiateId = re.workFlowInstantiateId;
                            t.currentNodeId = re.id;
                          }
                        });
                      }
                    });
                    this.tableData.map((t) => {
                      if (
                        t.workFlowInstantiateStatus == null &&
                        !t.isShowDoNextFlowButton
                      ) {
                        t.isShowStartFlowButton = true;
                      }
                    });
                    this.loading = false;
                  })
                  .catch((error) => {
                    this.loading = false;
                  });
              }
            } else {
              this.loading = false;
            }
          } else {
            this.loading = false;
          }
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    addData() {
      this.$refs.addForm.init(JSON.parse(this.obj.content));
    },
    init(item) {
      this.isShow = false;
      setTimeout(() => {
        this.queryDataForCustomFormData = {};
        this.obj = item;
        this.jsonData = JSON.parse(this.obj.content);
        this.jsonData.map((v, index) => {
          if (v.id === "generalButton") {
            this.jsonData.splice(index, 1);
          }
          if (
            v.id !== "generalButton" &&
            v.id !== "accessories" &&
            v.id !== "picture" &&
            v.id !== "instructions" &&
            v.id !== "detail"
          ) {
            this.queryDataForCustomFormData[v.column] = null;
          }
        });
        this.isShow = true;
        this.queryDataForCustomFormData = JSON.parse(
          JSON.stringify(this.queryDataForCustomFormData)
        );
        this.title = item.title;
        getWorkFlowByTableId(item.id, "内部表单").then((res) => {
          this.workFlow = res;
          this.findList();
        });
        this.$forceUpdate();
        this.dialogVisible = true;
      }, 200);
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.init(this.obj);
    },
    subDelete(id) {
      this.delLoading = true;
      deleteCustomFormData(id)
        .then((res) => {
          this.delLoading = false;
          this.$refs[id].doClose();
          this.init(this.obj);
          this.$notify({
            title: "删除成功",
            type: "success",
            duration: 2500,
          });
        })
        .catch((err) => {
          this.delLoading = false;
          this.$refs[id].doClose();
        });
    },
  },
};
</script>

<style scoped>
.box-card {
  width: 98%;
  margin-top: 10px;
}
</style>
