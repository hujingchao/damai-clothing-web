<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialogVisible" :title="titleMap[dialogStatus]" top="50px" width="600px" @open="handleOpen" :before-close="beforeClose">
    <el-form ref="form" :model="form" :rules="rules" size="small" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card class="box-card">
            <div slot="header" class="clearfix" style="position: relative;">
              <span>基础信息</span>
              <el-button :loading="loading" type="text" @click="handleCreate" style="padding: 0; position: absolute; right: 0;">新增</el-button>
            </div>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="客户编码" prop="number">
                  <el-input v-model="form.number" clearable :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="名称" prop="name">
                  <el-input v-model="form.name" clearable :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="简称" prop="simpleName">
                  <el-input v-model="form.simpleName" clearable :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="分类" prop="customerCateId">
                  <el-select v-model="form.customerCateId" clearable filterable :disabled="dialogStatus == 'view'" style="width: 92%;">
                    <el-option v-for="item in customerCateOptions" :key="item.id" :label="item.name" :value="item.id">
                    </el-option>
                  </el-select>
                  <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateCate" :loading="loading" style="margin-left: 3px;"></el-button>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="联系电话" prop="contactNumber">
                  <el-input v-model="form.contactNumber" clearable :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="传真" prop="fax">
                  <el-input v-model="form.fax" clearable :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="10">
              <el-col :span="24">
                <el-form-item label="地址" prop="address">
                  <el-input type="textarea" v-model="form.address" :disabled="dialogStatus == 'view'" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>
        </el-col>
      </el-row>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="cancel">取消</el-button>
      <el-button :loading="loading" type="primary" @click="doSubmit" v-if="dialogStatus != 'view'">确认</el-button>
      <el-button :loading="loading" type="primary" @click="dialogStatus = 'update'" v-if="dialogStatus == 'view'" style="margin-left: 10px;">编辑</el-button>
    </div>

    <cate-dialog ref="cateDialog" @refreshTree="refreshTree"></cate-dialog>
  </el-dialog>
</template>

<script>
import { add, update, detail } from "@/api/basedata/customer";
import { list as listCustomerCate } from "@/api/basedata/customerCate";
import { getNumStr } from "@/api/guid";

import cateDialog from "./cateDialog";

export default {
  props: {
    sup_this: {
      type: Object,
      default: null,
    },
  },
  components: {
    cateDialog,
  },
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
        // number: getNumStr("KH"),
        number: null,
        name: null,
        simpleName: null,
        customerCateId: null,
        contactNumber: null,
        fax: null,
        address: null,
      },
      rules: {
        // number: [
        //   { required: true, message: "请输入客户编码", trigger: "blur" },
        // ],
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
      },
      customerCateOptions: [],
    };
  },
  computed: {},
  methods: {
    handleOpen() {
      if (this.dialogStatus == "create") {
        this.form = {
          id: null,
          // number: getNumStr("KH"),
          number: null,
          name: null,
          simpleName: null,
          customerCateId: null,
          contactNumber: null,
          fax: null,
          address: null,
        };
      }

      this.handleGetCustomerCate();
    },
    handleGetCustomerCate() {
      this.customerCateOptions = [];
      listCustomerCate({}).then((res) => {
        if (!!res && !!res.data) {
          this.customerCateOptions = res.data;
        }
      });
    },
    handleCreate() {
      this.handleOpen();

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
      this.form = {
        id: null,
        number: null,
        name: null,
        simpleName: null,
        customerCateId: null,
        contactNumber: null,
        fax: null,
        address: null,
      };
    },
    doSubmit() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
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
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
          console.log(err);
        });
    },
    handleCreateCate() {
      this.$refs.cateDialog.form.id = null;
      this.$refs.cateDialog.dialog = {
        visible: true,
      };
    },
    refreshTree() {
      this.handleGetCustomerCate();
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

.addBtnCls {
  padding-top: 0px;
  padding-bottom: 0px;
  font-size: 20px;
}
</style>