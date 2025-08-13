<template>
  <div>
    <el-dialog v-dialogDrag :append-to-body="true" title="员工列表" :visible.sync="dialogVisible" top="50px" width="80%" :close-on-click-modal="false" :fullscreen="false" @open="handleOpen">
      <vxe-toolbar :refresh="{ query: handleSearch }" custom>
        <template v-slot:buttons>
          <div style="display: inline-flex; align-items: center;">
            <el-button size="mini" type="primary" plain :loading="loading" @click="handleReturnData" style="margin-right: 10px;">返回数据</el-button>

            <span style="font-weight: 600;">手机号码：</span>
            <el-input v-model="queryParams.mobile" clearable size="mini" style="width:190px"></el-input>

            <span style="font-weight: 600; margin-left: 10px;">用户名：</span>
            <el-input v-model="queryParams.username" clearable size="mini" style="width:190px"></el-input>

            <span style="font-weight: 600; margin-left: 10px;">用户昵称：</span>
            <el-input v-model="queryParams.nickname" clearable size="mini" style="width:190px"></el-input>

            <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询
            </el-button>
            <el-button @click="handleCancel" type="primary" size="mini" :loading="loading" style="margin-left: 10px;">重置</el-button>
          </div>
        </template>
      </vxe-toolbar>
      <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
        <vxe-table-column type="checkbox" align="center" width="55" v-if="!!selMultiple" />
        <vxe-table-column type="seq" align="center" width="100" />
        <vxe-table-column field="username" title="用户名称" align="center" />
        <vxe-table-column field="nickname" title="用户昵称" align="center" />
        <vxe-table-column field="email" title="邮箱" align="center" />
        <vxe-table-column field="mobile" title="手机号" align="center" />
        <vxe-table-column field="gender" title="性别" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.gender === 1">男</span>
            <span v-else-if="scope.row.gender === 2">女</span>
            <span v-else></span>
          </template>
        </vxe-table-column>
        <vxe-table-column field="status" title="状态" align="center">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 1" type="success">正常</el-tag>
            <el-tag v-else type="danger">停用</el-tag>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>
    </el-dialog>
  </div>
</template>

<script>
import { myPage } from "@/api/system/user";

export default {
  name: "chooseUser",
  props: {
    selStatus: {
      type: String,
      default: "",
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
  },
  components: {},
  data() {
    return {
      loading: false,
      dialogVisible: false,
      queryParams: {
        mobile: "",
        username: "",
        nickname: "",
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
      selectionRows: [],
    };
  },
  computed: {},
  watch: {},
  mounted() {},
  created() {
    this.heightNum = document.body.clientHeight - 230;
  },
  provide() {
    return {};
  },
  methods: {
    handleOpen() {
      this.handleSearch(true);
    },
    dbClick(item) {
      if (!!item.row) {
        if (!this.selMultiple) {
          this.$emit("chooseData", item.row);
        } else {
          let selRows = this.selectionRows;
          selRows.push(item.row);
          this.$emit("chooseData", selRows);
        }

        this.dialogVisible = false;
      }
    },
    handleReturnData() {
      if (this.selMultiple) {
        let selRows = this.selectionRows;
        console.log("selRows", selRows);
        if (!!selRows && selRows.length > 0) {
          this.$emit("chooseData", selRows);
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      } else {
        let selRow = this.$refs.xTable.getCurrentRecord();
        if (!!selRow) {
          this.$emit("chooseData", selRow);
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      }
    },
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      if (
        (!this.queryParams.status || this.queryParams.status != "") &&
        !!this.selStatus &&
        this.selStatus != ""
      ) {
        this.queryParams.status = this.selStatus;
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;
      myPage(this.queryParams)
        .then((res) => {
          console.log(res);
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;
          this.loading = false;

          if (!!isReset) {
            if (!!this.$refs.xTable) {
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
    handleCancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.queryParams = {
        mobile: "",
        username: "",
        nickname: "",
        current: 1,
        size: 50,
      };
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    // 复选框事件(保留翻页选中的数据)
    checkboxChange({ checked, records, reserves, row }) {
      // console.log(checked ? '勾选事件' : '取消事件')
      // console.log('当前选中的数据：' + records)
      // console.log('翻页时其他页的数据：' + reserves)
      // console.log('当前选中的数据行：' + row )
      //勾选选中时
      if (checked) {
        //第一次选数据，还未进行翻页时
        if (reserves.length == 0) {
          this.selectionRows = records;
        } else {
          //数据集合，翻页存在已选中的数据时,拼接新选中的数据
          this.selectionRows = [...reserves, ...records];
        }
      } else {
        //取消选中时
        this.selectionRows = this.selectionRows.filter(
          (item) => item.id !== row.id
        );
      }
    },
    //vxe复选框当前页全选中方法(保留翻页选中的数据)：
    selectAllCheckboxChange({ checked, records, reserves }) {
      // console.log(checked ? '勾选事件' : '取消事件')
      // console.log('当前选中的数据：' + records)
      // console.log('翻页时其他页的数据：' + reserves)
      //全选中时
      if (checked) {
        //第一次选数据，还未进行翻页时
        if (reserves.length == 0) {
          this.selectionRows = records;
        } else {
          //数据集合，翻页存在已选中的数据时,拼接新选中的数据
          this.selectionRows = [...reserves, ...records];
        }
      } else {
        //取消全选时,直接将翻页数据赋值，当前页数据不用加上
        this.selectionRows = reserves;
      }
    },
  },
};
</script>

<style scoped>
.text {
  font-size: 14px;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}

::v-deep .el-card__header {
  padding: 5px 20px !important;
  border-bottom: 1px solid #ebeef5;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  color: #464646 !important;
  background: #f5f5f5;
  font-size: 14px;
}

.clearfix:after {
  clear: both;
}

.box-card {
  width: 480px;
}
</style>
