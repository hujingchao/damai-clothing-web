<template>
  <el-form label-width="80px"
           @submit.native.prevent>

    <el-form-item label="头像">
      <singleUpload v-model="user.avatar"
                    style="width: 260px;"></singleUpload>
    </el-form-item>
    <el-form-item label="姓名">
      <el-input v-model.trim="user.username"
                style="width:300px" />
    </el-form-item>
    <el-form-item label="昵称">
      <el-input v-model.trim="user.nickname"
                style="width:300px" />
    </el-form-item>
    <el-form-item label="性别">
      <el-radio-group v-model="user.gender">
        <el-radio :label="1">男</el-radio>
        <el-radio :label="2">女</el-radio>
      </el-radio-group>
      <!-- <el-select v-model="user.gender" placeholder="请选择" style="width: 300px;">
        <el-option label="未知" :value="0" />
        <el-option label="男" :value="1" />
        <el-option label="女" :value="2" />
      </el-select> -->
    </el-form-item>
    <el-form-item label="手机号">
      <el-input v-model.trim="user.mobile"
                style="width:300px" />
    </el-form-item>
    <el-form-item label="邮箱">
      <el-input v-model.trim="user.email"
                style="width:300px" />
    </el-form-item>

    <el-form-item>
      <el-save-button type="primary"
                      @click="submit">更新</el-save-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { update } from "@/api/system/user";

export default {
  components: {
    singleUpload: () => import("@/components/Upload/uploadAvatar"),
  },
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          id: "",
          nickname: "",
          avatar: "",
          username: "",
          mobile: "",
          gender: "",
          email: "",
        };
      },
    },
  },
  methods: {
    setAvatar(url) {
      this.user.avatar = url;
    },
    submit() {
      const loading = this.$loading({
        lock: true,
        text: "更新中，请稍等",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)",
      });
      update(this.user.id, this.user)
        .then((res) => {
          this.$message.success("更新成功！");
        })
        .finally(() => {
          loading.close();
        });
    },
  },
};
</script>


<style scoped>
.upload ::v-deep.el-upload-list {
  width: 100px !important;
}
</style>