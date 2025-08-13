<template>
  <div class="app-container"
       style="padding-bottom: 20px">
    <vxe-form :data="formData"
              @submit="findList">
      <vxe-form-item title="流程名称"
                     :item-render="{}"
                     field="name">
        <template v-slot>
          <vxe-input v-model="formData.flowName"
                     placeholder="请输入名称"
                     clearable></vxe-input>
        </template>
      </vxe-form-item>
      <vxe-form-item title="流程类别"
                     field="sex"
                     :item-render="{}"
                     :title-prefix="{ message: '流程类别！！！' }">
        <template v-slot>
          <vxe-select v-model="formData.flowType"
                      placeholder="请选择流程类别"
                      clearable>
            <vxe-option value="外部表单"
                        label="外部表单"></vxe-option>
            <vxe-option value="内部表单"
                        label="内部表单"></vxe-option>
          </vxe-select>
        </template>
      </vxe-form-item>
      <vxe-form-item>
        <template v-slot>
          <vxe-button type="submit"
                      status="primary">查询</vxe-button>
          <vxe-button type="reset">重置</vxe-button>
          <vxe-button content="新增流程"
                      @click="openSetting"></vxe-button>
        </template>
      </vxe-form-item>
    </vxe-form>
    <vxe-table show-overflow
               border
               :height="heightNum"
               :loading="loading"
               :data="tableData">
      <!-- <vxe-table-column type="checkbox"
                        width="60"
                        align="center"></vxe-table-column> -->
      <vxe-table-column type="seq"
                        title="序号"
                        width="80"
                        align="center"></vxe-table-column>
      <vxe-table-column field="id"
                        title="流程id"
                        align="center"></vxe-table-column>
      <vxe-table-column field="flowName"
                        title="流程名称"
                        align="center"></vxe-table-column>
      <vxe-table-column field="flowType"
                        title="流程类别"
                        align="center"></vxe-table-column>
      <vxe-table-column field="workFlowVersionId"
                        title="工作流版本"
                        align="center"></vxe-table-column>
      <vxe-table-column field="tableName"
                        title="关联表单"
                        align="center"></vxe-table-column>
      <vxe-table-column field="status"
                        title="状态"
                        align="center">
        <template v-slot="{ row }">
          <div>
            <el-switch v-model="row.status"
                       @change="changeStatus(row)"
                       active-text="启用"
                       inactive-text="停用">
            </el-switch>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column title="操作"
                        align="center"
                        width="300">
        <template v-slot="{ row }">
          <div>
            <el-edit-button @click="openEditSetting(row)"
                            style="margin-right: 10px"></el-edit-button>
            <el-popover :ref="row.id"
                        placement="top"
                        width="180">
              <p>此操作将删除该条信息，确认执行吗？</p>
              <div style="text-align: right; margin: 0">
                <el-text-button title="取消"
                                @click="$refs[row.id].doClose()"></el-text-button>
                <el-text-button title="确定"
                                :loading="delLoading"
                                @click="subDelete(row.id)"></el-text-button>
              </div>
              <el-delete-button slot="reference"></el-delete-button>
            </el-popover>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager perfect
               :current-page="tablePage.current"
               :page-size="tablePage.size"
               :total="tablePage.total"
               :layouts="[
        'PrevPage',
        'JumpNumber',
        'NextPage',
        'FullJump',
        'Sizes',
        'Total'
      ]"
               @page-change="handlePageChange">
    </vxe-pager>
    <el-dialog :append-to-body="true"
               :visible.sync="dialog"
               title="新增流程"
               :fullscreen="isFullscreen">
      <setting ref="setting"
               :sub_this="sub_this"
               :tableInfos="tableInfos"></setting>
    </el-dialog>
    <el-dialog :append-to-body="true"
               :visible.sync="editDialog"
               title="修改流程"
               :fullscreen="isFullscreen">
      <editSetting ref="editSetting"
                   :sub_this="sub_this"></editSetting>
    </el-dialog>
  </div>
</template>

<script>
import {
  workFlowPage,
  editWorkFlow,
  deleteWorkFlow,
} from "@/api/workflow/flowable";
import setting from "./setting";
import editSetting from "./editSetting";
import { getTableInfoList } from "@/api/workflow/tableInfo";
export default {
  name: "flowablePprovalList",
  data() {
    return {
      sub_this: this,
      loading: false,
      heightNum: 550,
      dialog: false,
      isFullscreen: true,
      tableData: [],
      tablePage: {
        current: 1,
        size: 20,
        total: 0,
      },
      queryData: {},
      formData: {
        // 流程名称
        flowName: null,
        // 流程类别
        flowType: null,
      },
      delLoading: false,
      editDialog: false,
      tableInfos: [],
    };
  },
  components: {
    setting,
    editSetting,
  },
  computed: {},
  watch: {},
  mounted() { },
  created() {
    this.$nextTick(() => {
      this.heightNum = document.body.clientHeight - 220;
      this.findList();
      getTableInfoList().then((res) => {
        this.tableInfos = res.data;
      });
    });
  },
  methods: {
    openEditSetting(row) {
      this.editDialog = true;
      setTimeout(() => {
        this.$refs.editSetting.init(row);
      }, 20);
    },
    changeStatus(row) {
      let thisData = JSON.parse(JSON.stringify(row));
      delete thisData._XID;
      editWorkFlow(row)
        .then((res) => {
          this.$message({
            message: "修改状态成功",
            type: "success",
          });
        })
        .catch((err) => {
          this.$message.error("修改状态失败");
        });
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.findList();
    },
    findList() {
      this.loading = true;
      this.formData.current = this.tablePage.current;
      this.formData.size = this.tablePage.size;
      workFlowPage(this.formData)
        .then((res) => {
          this.loading = false;
          this.tableData = res.data.records;
          this.tablePage.total = res.data.total;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    openSetting() {
      this.dialog = true;
    },
    subDelete(id) {
      this.delLoading = true;
      deleteWorkFlow(id)
        .then((res) => {
          this.delLoading = false;
          this.$refs[id].doClose();
          this.findList();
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
</style>
