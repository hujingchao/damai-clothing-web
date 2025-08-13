<template>
  <div class="app-container">
    <vxe-toolbar :refresh="{ query: handleSearch }" custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <span style="font-weight: 600;">单据名称：</span>
          <el-select v-model="queryParams.tableInfoId" clearable size="mini" style="width:190px">
            <el-option v-for="item in formOptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>

          <span style="font-weight: 600; margin-left: 10px;">编码/单据编号：</span>
          <el-input v-model="queryParams.number" clearable size="mini" style="width:190px"></el-input>

          <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
          <el-button @click="cancel" type="primary" size="mini" :loading="loading" style="margin-left: 10px;">重置</el-button>
        </div>
      </template>
    </vxe-toolbar>
    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row>
      <vxe-table-column type="seq" align="center" width="55" title="序号" />
      <vxe-table-column field="name" title="流程名称" align="center" />
      <vxe-table-column field="formName" title="表单名称" align="center" />
      <vxe-table-column field="number" title="编码/单据编号" align="center">
        <template #default="{ row }">
          <span @click="toDetail(row)" style="color: #1890ff; cursor: pointer;">{{ row.number }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="applicationTime" title="申请时间" align="center" />
      <vxe-table-column field="applicant" title="申请人" align="center" />
      <vxe-table-column field="status" title="数据状态" align="center">
        <template slot-scope="scope">
          <span style="color: #1890ff;" v-if="scope.row.status === 0">未提交</span>
          <span style="color: #E6A23C;" v-if="scope.row.status === 1">流转中</span>
          <span style="color: #67C23A;" v-if="scope.row.status === 2">已完成</span>
          <span style="color: #1890ff;" v-if="scope.row.status === 3">重新提交</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="nodeUser" title="当前节点" align="center" />
      <vxe-table-column title="操作" align="center" width="160">
        <template slot-scope="scope">
          <el-button type="text" size="mini" @click="toDetail(scope.row)">详情</el-button>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>
  </div>
</template>

<script>
import checkPermission from "@/utils/permission"; // 权限判断函数
import { page } from "@/api/system/approving";
import { list as tableInfoList } from "@/api/workflow/tableInfo";

export default {
  name: "approvingList",
  props: {},
  components: {},
  data() {
    return {
      loading: false,
      formOptions: [],
      queryParams: {
        tableInfoId: null,
        number: null,
        current: 1,
        size: 50,
      },
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
    };
  },
  provide() {
    return {};
  },
  created() {
    this.handleSearch(true);

    this.formOptions = [];
    tableInfoList({}).then((res) => {
      if (!!res && !!res.data) {
        res.data.map((r) => {
          this.formOptions.push({
            label: r.tableName,
            value: r.id,
          });
        });
      }
    });

    this.heightNumber = document.body.clientHeight - 280;
  },
  mounted() {
    this.$store.dispatch("setApprovingCount", 0);
  },
  methods: {
    checkPermission,
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      if (!!this.$route && !!this.$route.query) {
        if (!!this.$route.query.current) {
          this.tablePage.current = this.$route.query.current;
        }
        if (!!this.$route.query.size) {
          this.tablePage.size = this.$route.query.size;
        }
      }
      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;
      page(this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;
          this.loading = false;
        })
        .catch((err) => {
          console.log(err);
          this.loading = false;
        });
    },
    toDetail(row) {
      if (row.formName == "工价模板") {
        this.$router.push({
          path: "/basedata/wages/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
            isTemp: true,
          },
        });
      }
      if (row.formName == "成品档案") {
        this.$router.push({
          path: "/basedata/finMaterial/detail",
          query: {
            dialogStatus: "view",
            mtrlDetailId: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "辅料档案") {
        this.$router.push({
          path: "/basedata/auxMaterial/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "原材料档案") {
        this.$router.push({
          path: "/basedata/rawMaterial/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "生产订单") {
        this.$router.push({
          path: "/prd/prdMo/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "裁床单") {
        this.$router.push({
          path: "/prd/prdCutting/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "采购订单") {
        this.$router.push({
          path: "/pur/purPurchaseOrder/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "采购入库单") {
        this.$router.push({
          path: "/pur/purPurchaseInstock/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "成品出库单") {
        this.$router.push({
          path: "/oms/omsSaleOutStock/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "其他入库单") {
        this.$router.push({
          path: "/inv/otherInStock/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }
      if (row.formName == "其他出库单") {
        this.$router.push({
          path: "/inv/otherOutStock/detail",
          query: {
            dialogStatus: "view",
            id: row.id,
            isApprove: true,
          },
        });
      }

    },
    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.queryParams = {
        tableInfoId: null,
        number: null,
        current: 1,
        size: 50,
      };
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
  },
};
</script>

<style scoped></style>
