<template>
  <div>
    <el-upload class="avatar-uploader" :multiple="false" :action="useOss ? ossUploadUrl : minioUploadUrl" :data="useOss ? dataObj : null" :headers="myHeaders" :on-success="handleUploadSuccess" :on-remove="handleRemove" :show-file-list="false" :before-upload="beforeAvatarUpload" list-type="picture-card" :on-preview="handlePictureCardPreview" :accept="accept">
      <img v-if="value" :src="value" class="avatar">
      <i v-else class="el-icon-plus avatar-uploader-icon"></i>
    </el-upload>

    <el-dialog :visible.sync="dialogVisible" width="600px" append-to-body>
      <div style="align-item: center; width: 100%">
        <img width="100%" :src="dialogImageUrl" alt="" style="width: 500px; height: 500px" />
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { guid } from "@/api/guid";
import { getToken } from "@/utils/auth";
export default {
  name: "unploadImg",
  props: {
    value: String,
    useOss: {
      type: Boolean,
      default: false,
    },
    showFileList: {
      type: Boolean,
      default: true,
    },
    onlyPic: {
      type: Boolean,
      default: false,
    },
    accept: {
      type: String,
      default: "",
    },
  },
  watch: {
    value: {
      immediate: true,
      deep: true,
      handler: function (newVal, oldVal) {
        if (!newVal) {
          this.fileList = [];
        } else {
          this.fileList = [
            {
              name: "",
              fileType: newVal.substr(newVal.lastIndexOf(".")),
              url: newVal,
              fileId: guid(),
            },
          ];
        }
      },
    },
  },
  data() {
    return {
      dialogVisible: false,
      dialogImageUrl: null,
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
      fileList: [],
    };
  },
  created() {
    this.aa();
  },
  methods: {
    handleBeforeUpload(file) {
      const uploadLimit = 10;
      const uploadTypes = ["jpg", "png"];
      const filetype = file.name.replace(/.+\./, "");
      const isRightSize = (file.size || 0) / 1024 / 1024 < uploadLimit;
      if (!isRightSize) {
        this.$message.error("文件大小超过 " + uploadLimit + "MB");
        return false;
      }
      if (uploadTypes.indexOf(filetype.toLowerCase()) === -1) {
        this.$message.warning({
          message: "请上传后缀名为jpg、png的附件",
        });
        return false;
      }
      return true;
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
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
      this.emitInput(url);
    },
    beforeAvatarUpload(file) {
      console.log("11111", file);
      const ispic =
        !this.onlyPic ||
        file.type === "image/jpeg" ||
        file.type === "image/jpg" ||
        file.type === "image/png";
      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!ispic) {
        this.$message.error("上传头像图片只能是 jpg,png 格式!");
      }
      if (!isLt2M) {
        this.$message.error("上传头像图片大小不能超过 2MB!");
      }
      return isLt2M && ispic;
    },
    handleRemove(file, fileList) {
      this.fileList = fileList;
      this.emitInput("");
    },
  },
};
</script>
<style>
.avatar-uploader .el-upload {
  width: 178px;
  height: 178px;
  line-height: 178px;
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


