<template>
  <div>
    <el-upload class="avatar-uploader" :multiple="false" :action="useOss ? ossUploadUrl : minioUploadUrl" :show-file-list="false" :data="useOss ? dataObj : null" :headers="myHeaders" :on-success="handleUploadSuccess" :on-remove="handleRemove" :file-list="fileList" :before-upload="beforeAvatarUpload">
      <img v-if="imageUrl" :src="imageUrl" class="avatar">
      <i v-else class="el-icon-plus avatar-uploader-icon"></i>
    </el-upload>
  </div>
</template>
<script>
import { getToken } from "@/utils/auth";
export default {
  name: "unploadImg",
  props: {
    value: String,
    useOss: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler: function (newVal, oldVal) {
        this.imageUrl = newVal;
      },
    },
  },
  data() {
    return {
      dataObj: {
        policy: "",
        signature: "",
        key: "",
        ossaccessKeyId: "",
        dir: "",
        host: "",
      },
      ossUploadUrl: "http://macro-oss.oss-cn-shenzhen.aliyuncs.com",
      minioUploadUrl: "",
      myHeaders: {},
      imageUrl: "",
      fileList: [],
    };
  },
  created() {
    this.aa();
  },
  methods: {
    aa() {
      let pre = process.env.VUE_APP_BASE_API;
      this.minioUploadUrl = pre + "/api.admin/v1/picture/tools/pictures";
      this.myHeaders.Authorization = getToken();
    },
    emitInput(val) {
      this.$emit("input", val);
    },
    handleUploadSuccess(res, file) {
      let url = this.dataObj.host + "/" + this.dataObj.dir + "/" + file.name;
      if (!this.useOss) {
        //不使用oss直接获取图片路径
        url = res.data.url;
      }
      this.fileList = [{ name: file.name, url: url }];
      this.imageUrl = url;
      this.emitInput(url);
    },
    beforeAvatarUpload(file) {
      const isJPG = file.type === "image/jpeg";
      const isLt2M = file.size / 1024 / 1024 < 2;

      // if (!isJPG) {
      //   this.$message.error('上传头像图片只能是 JPG 格式!');
      // }
      if (!isLt2M) {
        this.$message.error("上传头像图片大小不能超过 2MB!");
      }
      return isLt2M;
    },
    handleRemove(file, fileList) {
      this.imageUrl = "";
      this.fileList = fileList;
      this.emitInput("");
    },
  },
};
</script>
<style>
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}
.avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>


