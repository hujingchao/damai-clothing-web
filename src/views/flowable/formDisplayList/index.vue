<template>
  <div class="app-container"
       :style="heightStr">
    <vxe-form :data="queryData"
              @submit="init">
      <vxe-form-item title="表单名称"
                     :item-render="{}"
                     field="title">
        <template v-slot>
          <vxe-input v-model="queryData.title"
                     placeholder="请输入表单名称"
                     clearable></vxe-input>
        </template>
      </vxe-form-item>
      <vxe-form-item title="表单状态"
                     field="status"
                     :item-render="{}"
                     :title-prefix="{ message: '不选默认全部表单' }">
        <template v-slot>
          <vxe-select v-model="queryData.status"
                      placeholder="请选择表单状态"
                      clearable>
            <vxe-option value=""
                        label="全部"></vxe-option>
            <vxe-option :value="true"
                        label="启用"></vxe-option>
            <vxe-option :value="false"
                        label="停用"></vxe-option>
          </vxe-select>
        </template>
      </vxe-form-item>
      <vxe-form-item>
        <template v-slot>
          <vxe-button type="submit"
                      status="primary">查询</vxe-button>
          <vxe-button type="reset">重置</vxe-button>
        </template>
      </vxe-form-item>
    </vxe-form>
    <vxe-table border
               highlight-hover-row
               show-overflow
               :height="heightNum"
               :loading="loading"
               :data="tableData">
      <vxe-table-column type="seq"
                        title="序号"
                        width="120"
                        align="center"></vxe-table-column>
      <vxe-table-column field="title"
                        title="表单名称"
                        align="center"></vxe-table-column>
      <vxe-table-column field="icon"
                        title="Icon"
                        align="center">
        <template v-slot="{ row }">
          <div>
            <img :src="row.icon"
                 alt=""
                 style="height: 30px" />
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="description"
                        title="描述"
                        align="center"></vxe-table-column>
      <vxe-table-column field="content"
                        title="内容"
                        align="center"></vxe-table-column>
      <vxe-table-column field="status"
                        title="是否启用"
                        align="center">
        <template v-slot="{ row }">
          <!-- <el-tag size="small" type="success" v-if="row.status">是</el-tag>
          <el-tag size="small" type="danger" v-if="!row.status">否</el-tag> -->
          <el-switch v-model="row.status"
                     @change="chanageStatus(row)"
                     active-text="是"
                     inactive-text="否">
          </el-switch>
        </template>
      </vxe-table-column>
      <vxe-table-column title="操作"
                        align="center"
                        width="300">
        <template v-slot="{ row }">
          <div>
            <el-edit-button @click="toEdit(row)"
                            style="margin-right: 10px"></el-edit-button>
            <el-popover :ref="row.id"
                        placement="top"
                        width="180">
              <p>此操作将删除该条信息，确认执行吗？</p>
              <div style="text-align: right; margin: 0">
                <el-cancel-button title="取消"
                                  @click="$refs[row.id].doClose()"></el-cancel-button>
                <el-save-button title="确定"
                                :loading="delLoading"
                                @click="subDelete(row.id)"></el-save-button>
              </div>
              <el-delete-button slot="reference"></el-delete-button>
            </el-popover>
          </div>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager perfect
               :current-page.sync="tablePage.current"
               :page-size.sync="tablePage.size"
               :total="tablePage.total"
               :layouts="[
        'PrevJump',
        'PrevPage',
        'JumpNumber',
        'NextPage',
        'NextJump',
        'Sizes',
        'FullJump',
        'Total'
      ]"
               @page-change="handlePageChange">
    </vxe-pager>
    <tform ref="tform"
           :sup_this="sup_this"></tform>
  </div>
</template>
<script>
import {
  customFormPage,
  deleteCustomForm,
  editCustomForm,
} from "@/api/workflow/customForm";
import tform from "./module/form";
export default {
  name: "flowableFormDisplayList",
  data() {
    return {
      heightStr: "",
      tablePage: {
        total: 0,
        size: 20,
        current: 1,
      },
      queryData: {
        title: null,
        status: null,
      },
      loading: false,
      tableData: [],
      heightNum: 400,
      delLoading: false,
      sup_this: this,
    };
  },
  components: {
    tform,
  },
  watch: {},
  mounted() { },
  created() {
    this.heightStr =
      "height: " +
      (document.body.clientHeight - 120) +
      "px;" +
      "overflow-y: auto;";
    this.heightNum = document.body.clientHeight - 220;
    this.init();
    localStorage.setItem("loadDraggable", "true");
  },
  methods: {
    chanageStatus(row) {
      editCustomForm(row)
        .then((res) => {
          this.$notify({
            title: "成功",
            message: "操作成功！",
            type: "success",
          });
          this.init();
        })
        .catch((err) => { });
    },
    toEdit(row) {
      this.$refs.tform.init(row);
    },
    init() {
      let params = {
        size: this.tablePage.size,
        current: this.tablePage.current,
        title: this.queryData.title,
        status: this.queryData.status,
      };
      this.loading = true;
      customFormPage(params)
        .then((res) => {
          this.tableData = res.data.records;
          this.tablePage.total = res.data.total;
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.init();
    },
    subDelete(id) {
      this.delLoading = true;
      deleteCustomForm(id)
        .then((res) => {
          this.delLoading = false;
          this.$refs[id].doClose();
          this.init();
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
