<template>
  <div class="app-container">
    <vxe-toolbar ref="xToolbar">
      <template #buttons>

        <el-button size="mini" type="success" :loading="loading" @click="submit">保存</el-button>
        <el-button size="mini" type="primary" :loading="loading" @click="getSetting">刷新</el-button>
      </template>
    </vxe-toolbar>

    <div style="width:50%;padding:30px">
      <el-form ref="form" :model="form" :rules="rules" label-width="160px">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="计划下浮动（入库）">
              <el-input-number v-model="form.planDown" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划上浮动（入库）">
              <el-input-number v-model="form.planUp" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="订单下浮动（入库）">
              <el-input-number v-model="form.prdDown" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="订单上浮动（入库）">
              <el-input-number v-model="form.prdUp" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="计划下浮动（裁床）">
              <el-input-number v-model="form.planDownCut" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划上浮动（裁床）">
              <el-input-number v-model="form.planUpCut" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="12">
            <el-form-item label="订单下浮动（裁床）">
              <el-input-number v-model="form.prdDownCut" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="订单上浮动（裁床）">
              <el-input-number v-model="form.prdUpCut" :controls="false"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

  </div>
</template>

<script>
import { add, update, getSetting } from "@/api/prd/prdFloatSetting";

export default {
  name: "prdFloatSetting",

  data() {
    return {
      loading: false,
      form:{},
      rules: {},
    };
  },
  created() {
    this.getSetting();
  },
  methods: {
    submit() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          if (this.form.id) {
            this.loading =true;
            update(this.form).then((res)=>{
              this.$message.success("修改成功");
              this.loading =false;
            })
          } else {
            add(this.form).then((res)=>{
              this.$message.success("保存成功");
              this.loading =false;
            })
          }
        }
      });
    },

    getSetting() {
      getSetting().then((res) => {
        this.form = res.data;
      });
    },
  },
};
</script>

<style scoped></style>