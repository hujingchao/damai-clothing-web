<template>
  <div>
    <el-upload :action="useOss ? ossUploadUrl : minioUploadUrl" :data="useOss ? dataObj : null" :headers="myHeaders" list-type="picture" :multiple="false" :show-file-list="showFileList" :file-list="fileList" :on-remove="handleRemove" :on-success="handleUploadSuccess" :on-preview="handlePreview" :before-upload="handleBeforeUpload" accept=".jpg,.jpeg,.png">
      <el-import-button v-if="!value">点击上传</el-import-button>
      <div v-if="!value" slot="tip" class="el-upload__tip">
        只能上传jpg/jpeg/png文件，且不超过10MB
      </div>
    </el-upload>
    <el-dialog append-to-body :visible.sync="dialogVisible">
      <img width="100%" :src="fileList[0].url" alt="" />
    </el-dialog>
  </div>
</template>
<script>
import { getToken } from "@/utils/auth";
export default {
  name: "singleUpload",
  props: {
    value: String,
  },
  computed: {
    imageUrl() {
      return this.value;
    },
    imageName() {
      if (this.value != null && this.value !== "") {
        return this.value.substr(this.value.lastIndexOf("/") + 1);
      } else {
        return null;
      }
    },
    fileList() {
      return [
        {
          name: this.imageName,
          url: this.imageUrl,
        },
      ];
    },
    showFileList: {
      get: function () {
        return (
          this.value !== null && this.value !== "" && this.value !== undefined
        );
      },
      set: function (newValue) {},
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
        // callback:'',
      },
      dialogVisible: false,
      useOss: false, //使用oss->true;使用MinIO->false
      ossUploadUrl: "http://macro-oss.oss-cn-shenzhen.aliyuncs.com",
      minioUploadUrl: "",
      myHeaders: {},
    };
  },
  created() {
    this.aa();
  },
  methods: {
    handleBeforeUpload(file) {
      const uploadLimit = 10;
      const uploadTypes = ["jpg", "jpeg", "png"];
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
    aa() {
      let pre = process.env.VUE_APP_BASE_API;
      this.minioUploadUrl = pre + "/api.admin/v1/picture/tools/pictures";
      this.myHeaders.Authorization = getToken();
    },
    emitInput(val) {
      this.$emit("input", val);
    },
    handleRemove(file, fileList) {
      this.emitInput("");
    },
    handlePreview(file) {
      this.dialogVisible = true;
    },
    handleUploadSuccess(res, file) {
      this.showFileList = true;
      this.fileList.pop();
      let url = this.dataObj.host + "/" + this.dataObj.dir + "/" + file.name;
      if (!this.useOss) {
        //不使用oss直接获取图片路径
        url = res.data.url;
      }
      this.fileList.push({ name: file.name, url: url });
      this.emitInput(this.fileList[0].url);
    },
  },
};
</script>
<style>
</style>


