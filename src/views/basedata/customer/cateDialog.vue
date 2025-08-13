<template>
  <div>
    <el-dialog title="客户分类" :visible.sync="dialog.visible" v-dialogDrag append-to-body width="400px"
      :close-on-click-modal="false" v-loading="loading" @open="handleOpen">
      <el-form ref="form" :model="form" :rules="rules" size="mini" label-width="100px">
        <el-row :gutter="10">
          <el-col :span="24">
            <el-form-item label="分类名称" prop="name">
              <el-input v-model="form.name" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div>
        <el-button size="mini" type="primary" :loading="loading" @click="handleSave">保存</el-button>
        <el-button size="mini" :loading="loading" @click="dialog.visible = !dialog.visible">取消</el-button>
        <el-button size="mini" type="success" :loading="loading" @click="handleCreate">新增</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  detail,
  update,
  add,
} from "@/api/basedata/customerCate";

export default {
  name: "customerCateDialog",
  components: {},
  data() {
    return {
      loading: false,
      dialog: {
        visible: false,
      },
      form: {
        id: null,
        name: null,
      },
      rules: {
        name: [{ required: true, message: "请填写 分类名称", trigger: "blur" }],
      },
    };
  },
  mounted() { },
  created() { },
  methods: {
    handleOpen() {
      this.form.name = null;
      if (!!this.form.id && this.form.id != "") {
        detail(this.form.id)
          .then((res) => {
            if (!!res && !!res.data) {
              this.form = res.data;
            }
          })
          .catch((err) => {
            console.log(
              "🚀 ~ file: cateDialog.vue:97 ~ getEquipmentCate ~ err:",
              err
            );
          });
      }
    },
    handleSave() {
      this.loading = true;
      this.$refs.form.validate((valid) => {
        if (!!valid) {
          if (!!this.form.id && this.form.id != "") {
            update(this.form)
              .then((res) => {
                this.loading = false;
                this.$message.success("保存成功");

                this.$emit("refreshTree");

                return;
              })
              .catch((err) => {
                this.loading = false;
                // this.$message.error("保存失败：" + err);
                return;
              });
          } else {
            add(this.form)
              .then((res) => {
                this.loading = false;
                this.$message.success("保存成功");

                this.form.id = res.data.id;

                this.$emit("refreshTree");

                return;
              })
              .catch((err) => {
                this.loading = false;
                // this.$message.error("保存失败：" + err);
                return;
              });
          }
        } else {
          this.loading = false;
          this.$message.warning("验证失败");
          return;
        }
      });
    },
    handleCreate() {
      this.form = {
        id: null,
        name: null,
      };
    },
  },
};
</script>

<style scoped>
::v-deep .el-input__inner {
  border-radius: 0px;
  border-top-width: 0px;
  border-left-width: 0px;
  border-right-width: 0px;
  border-bottom-width: 1px;
}

::v-deep .el-input.is-disabled .el-input__inner {
  color: black;
}
</style>