<template>
  <container :is-back-to-top="true">
    <div ref="header" slot="header">
      <el-form ref="queryForm" :inline="true" :model="queryParams" label-width="68px" size="small">
        <div style="display:flex;justify-content:space-between">
          <div style="display: flex; justify-content: center; align-items: center;">
            <el-new-button @click="handleAdd" v-has-permission="['system:user:add']">
            </el-new-button>
            <!-- <el-edit-button :disabled="single" style="margin-left: 15px; margin-right: 0px;" @click="handleUpdate"
              v-has-permission="['system:user:edit']">
            </el-edit-button> -->
            <el-delete-button :disabled="multiple" style="margin-left: 15px; margin-right: 0px;" v-has-permission="['system:user:delete']" @click="handleDelete">删除
            </el-delete-button>

            <el-input v-model="queryParams.nickname" clearable placeholder="用户昵称" size="small" style="width: 240px; margin-left: 15px; margin-right: 0px;" @keyup.enter.native="handleQuery(true)" />
            <el-input v-model="queryParams.mobile" clearable placeholder="手机号码" size="small" style="width: 240px; margin-left: 15px; margin-right: 0px;" @keyup.enter.native="handleQuery(true)" />
            <el-select v-model="queryParams.status" clearable size="small" style="width: 150px; margin-left: 15px; margin-right: 0px;" placeholder="全部">
              <el-option label="正常" value="1" />
              <el-option label="停用" value="0" />
            </el-select>
            <el-search-button icon="el-icon-search" @click="handleQuery(true)" style="margin-left: 15px; margin-right: 0px;" />
            <el-reset-button icon="el-icon-refresh" @click="handleReset" style="margin-left: 15px; margin-right: 0px;" />
          </div>

          <div>
          </div>
        </div>
      </el-form>
    </div>

    <div ref="main">
      <!-- @selection-change="handleSelectionChange" -->
      <el-table ref="xTable" height="100%" v-loading="loading" element-loading-text="数据载入中" element-loading-spinner="el-icon-loading" border :data="pageList" row-key="getRowKeys" @select="handleCheckBox" @select-all="handleSelectAll">
        <el-table-column align="center" type="selection" width="50" :selectable="checkSelectable" />
        <el-table-column align="center" label="用户编号" prop="id" width="100" />
        <el-table-column align="center" label="用户名" prop="username" width="150" />
        <el-table-column align="center" label="用户昵称" prop="nickname" width="150" />
        <el-table-column align="center" label="性别" prop="gender" width="150">
          <template slot-scope="scope">
            <span v-if="scope.row.gender === 1">男</span>
            <span v-if="scope.row.gender === 2">女</span>
            <span v-if="scope.row.gender === 0">未知</span>
          </template>
        </el-table-column>
        <el-table-column width="180" align="center" label="角色名称" prop="roleNames" />
        <el-table-column align="center" label="手机号码" prop="mobile" width="150" />
        <el-table-column align="center" label="状态" width="150">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" @change="handleStatusChange(scope.row)" :disabled="scope.row.id == 1" />
          </template>
        </el-table-column>

        <el-table-column align="center" label="操作" width="200">
          <template slot-scope="scope">
            <el-button type="primary" icon="el-icon-edit" size="mini" circle plain @click.stop="handleUpdate(scope.row)" v-has-permission="['system:user:edit']" />
            <el-button type="danger" icon="el-icon-delete" size="mini" circle plain @click.stop="handleDelete(scope.row)" v-has-permission="['system:user:delete']" v-if="scope.row.id != 1" />
            <el-button type="info" icon="el-icon-key" size="mini" circle plain @click.stop="handleResetPassword(scope.row)" v-has-permission="['system:user:reset_password']" />
            <!-- <el-button type="info" icon="fa fa-info" size="mini" circle plain @click.stop="handleAuthorize(scope.row)" v-has-permission="['system:user:edit']" style="width: 28px;" /> -->
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div slot="footer">
        <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>
    </div>

    <!-- 新增或修改参数配置对话框 -->
    <el-dialog :title="dialog.title" :visible.sync="dialog.visible" width="800px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户名">
              <el-input v-model="form.username" disabled placeholder="请输入用户名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item v-if="dialog.flag === 0" label="用户密码" prop="password">
              <el-input v-model="form.password" type="text" placeholder="请输入用户密码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="用户昵称" prop="nickname">
              <el-input v-model="form.nickname" placeholder="请输入用户昵称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-select style="width:280px;" v-model="form.gender" placeholder="请选择">
                <el-option label="未知" :value="0" />
                <el-option label="男" :value="1" />
                <el-option label="女" :value="2" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="手机号码" prop="mobile">
              <el-input v-model="form.mobile" maxlength="11" placeholder="请输入手机号码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" maxlength="50" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status" :disabled="form.id == 1">
                <el-radio :label="1">正常</el-radio>
                <el-radio :label="0">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="角色" prop="roleIds">
              <el-select v-model="form.roleIds" multiple placeholder="请选择角色" style="width: 280px" :disabled="form.id == 1">
                <el-option v-for="item in roleOptions" :label="item.name" :value="item.id.toString()" :key="item.id.toString()" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门">
              <el-select v-model="form.deptId" placeholder="搜索部门" clearable filterable  style="width: 280px;">
                <el-option v-for="item in deptOptions" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="头像">
              <upload-img v-model="form.avatar" style="width: 250px" accept=".png,.jpg,.jpeg"></upload-img>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" placeholder="请输入内容" type="textarea" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-save-button @click="handleSubmit">确 定</el-save-button>
        <el-cancel-button @click="dialog.visible = false">取 消</el-cancel-button>
      </div>
    </el-dialog>

    <authorize ref="authorize" :userId="userId" />
  </container>
</template>

<script>
import { add, del, detail, list, patch, update } from "@/api/system/user";

import { list as deptList } from "@/api/system/dept";
import { list as roleList } from "@/api/system/role";
import TreeSelect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { listByUserId } from "@/api/system/user";

export default {
  name: "sysUserList",
  components: {
    TreeSelect,
    uploadImg: () => import("@/components/Upload/uploadImg"),
    authorize: () => import("./authorize"),
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      selectExportId: [], // 多选表格的id
      queryParams: {
        username: undefined,
        mobile: undefined,
        page: 1,
        limit: 10,
      },
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      pageList: [],
      dialog: {
        title: undefined,
        visible: false,
        flag: 0,
      },
      // 角色选项
      roleOptions: [],
      // 表单参数
      form: {
        roleIds: [],
        avatar: "",
        deptId: null,
      },
      // 表单校验
      rules: {
        username: [
          { required: true, message: "用户名不能为空", trigger: "blur" },
        ],
        password: [
          { required: true, message: "用户密码不能为空", trigger: "blur" },
        ],
        roleIds: [
          { required: true, message: "用户角色不能为空", trigger: "blur" },
        ],
        email: [
          {
            type: "email",
            message: "'请输入正确的邮箱地址",
            trigger: ["blur", "change"],
          },
        ],
        mobile: [
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: "请输入正确的手机号码",
            trigger: "blur",
          },
          { required: true, message: "手机号不能为空", trigger: "blur" },
        ],
      },
      organizationOptions: [],
      cascaderProps: {
        value: "id",
        label: "name",
        children: "children",
        checkStrictly: true,
        multiple: true,
      },
      orgOptions: [],
      userId: "",
      deptOptions: [],
    };
  },
  created() {
    this.listDepts();
    this.loadData();
  },
  methods: {
    /** 查询部门 */
    listDepts() {
      deptList({ queryMode: "list" }).then((res) => {
        this.deptOptions = res.data;
      });
    },
    checkSelectable(row) {
      return row.id != 1;
    },
    async loadData() {
      this.handleQuery(true);
    },
    handleQuery(isRestore = false) {
      if (!!isRestore) {
        this.tablePage.current = 1;
      }

      this.queryParams.page = this.tablePage.current;
      this.queryParams.limit = this.tablePage.size;
      list(this.queryParams).then((response) => {
        const { data, total } = response;
        this.pageList = data;
        this.tablePage.total = total;
        this.loading = false;

        if (!isRestore) {
          this.$nextTick(() => {
            //  选中的表格 多选 回显的方法 根据id进行回显的
            this.pageList.forEach((item, index) => {
              if (this.selectExportId.findIndex((i) => i === item.id) >= 0) {
                this.$refs.xTable.toggleRowSelection(
                  this.$refs.xTable.data[index],
                  true
                );
              }

              //  选中的表格行 单选 回显的方法 两个留一个 看需求
              const index2 = this.pageList.findIndex(
                (i) => i.id === this.selectExportId
              );
              if (index2 >= 0) {
                this.$refs.xTable.toggleRowSelection(
                  this.$refs.xTable.data[index2],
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
        username: undefined,
        mobile: undefined,
      };
      this.handleQuery(true);
    },
    // 用户状态修改
    handleStatusChange(row) {
      const text = row.status === 1 ? "启用" : "停用";
      this.$confirm('确认要"' + text + row.nickname + '"用户吗?', "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(function () {
          return patch(row.id, { status: row.status });
        })
        .then(() => {
          this.$store.dispatch("cacheObj/refreshAllUser");
          this.$store.dispatch("cacheObj/refreshAllStaff");
          this.$message.success(text + "成功");
        })
        .catch(function () {
          row.status = row.status === 0 ? 1 : 0;
        });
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
    // 多选框选中数据
    handleSelectionChange(selection) {
      // this.ids = selection.map((item) => item.id);
      // this.single = selection.length !== 1;
      // this.multiple = !selection.length;

      this.ids = this.selectExportId.map((item) => item);
      this.single = this.selectExportId.length !== 1;
      this.multiple = !this.selectExportId.length;
    },
    async handleAdd() {
      this.resetForm();
      this.dialog = {
        title: "新增用户",
        visible: true,
        flag: 0,
      };
      await this.loadRoleOptions();
    },
    async handleUpdate(row) {
      this.resetForm();
      this.dialog = {
        title: "修改用户",
        visible: true,
        flag: 1,
      };
      await this.loadRoleOptions();
      const id = row.id || this.ids;
      detail(id).then((response) => {
        this.form = response.data;
      });
    },
    handleSubmit: function () {
      this.form.username = this.form.mobile;
      this.$refs["form"].validate((valid) => {
        if (valid) {
          const id = this.form.id;
          if (id !== undefined) {
            update(this.form.id, this.form).then(() => {
              this.$store.dispatch("cacheObj/refreshAllUser");
              this.$store.dispatch("cacheObj/refreshAllStaff");
              this.$message.success("修改成功");
              this.dialog.visible = false;
              this.handleQuery();
            });
          } else {
            add(this.form).then(() => {
              this.$store.dispatch("cacheObj/refreshAllUser");
              this.$store.dispatch("cacheObj/refreshAllStaff");
              this.$message.success("新增成功");
              this.dialog.visible = false;
              this.handleQuery();
            });
          }
        }
      });
    },
    handleDelete(row) {
      const ids = row.id || this.ids.join(",");
      this.$confirm("是否确认删除选中的数据项?", "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(function () {
          return del(ids);
        })
        .then(() => {
          this.$store.dispatch("cacheObj/refreshAllUser");
          this.$store.dispatch("cacheObj/refreshAllStaff");
          this.$message.success("删除成功");
          this.handleQuery();

          if (!row) {
            this.selectExportId = [];
            this.handleSelectionChange(this.selectExportId);
          } else {
            this.selectExportId = this.selectExportId.filter(
              (item) => item != row.id
            );
            this.handleSelectionChange(this.selectExportId);
          }
        })
        .catch(() => this.$message.info("已取消删除"));
    },
    handleResetPassword(row) {
      this.$prompt('请输入"' + row.nickname + '"的新密码', "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputValidator: (value) => {
          if (!value || value.trim().length < 1) {
            return "请填写新密码";
          }
          if (value.trim().length < 6) {
            return "密码不能小于6位";
          }
        },
      })
        .then(({ value }) => {
          patch(row.id, {
            password: value,
          }).then(() => {
            this.$store.dispatch("cacheObj/refreshAllUser");
            this.$store.dispatch("cacheObj/refreshAllStaff");
            this.$message.success("修改成功，新密码是：" + value);
          });
        })
        .catch(() => {});
    },
    async handleAuthorize(row) {
      this.queryParams.queryMode = "list";
      this.queryParams.enabled = "1";
      this.userId = row.id;
      listByUserId(this.userId).then((res) => {
        const data = res.data.orgAuths;
        let authData = {};
        for (let i = 0; i < data.length; i++) {
          authData[data[i].orgId] = [];
          for (let j = 0; j < data[i].roles.length; j++) {
            authData[data[i].orgId].push({ role: data[i].roles[j] });
          }
        }
        this.$refs.authorize.init();
        this.$refs.authorize.authData = authData;
        this.$refs.authorize.visiable = true;
      });
    },
    loadRoleOptions() {
      roleList({ queryMode: "list" }).then((response) => {
        this.roleOptions = response.data;
      });
    },
    // 表单重置
    resetForm() {
      this.form = {
        id: undefined,
        username: undefined,
        nickname: undefined,
        mobile: undefined,
        email: undefined,
        gender: undefined,
        status: 1,
        remark: undefined,
        roleIds: [],
        deptId: null,
      };
      if (this.$refs["form"]) {
        this.$refs["form"].resetFields();
      }
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleQuery();
    },
  },
};
</script>
