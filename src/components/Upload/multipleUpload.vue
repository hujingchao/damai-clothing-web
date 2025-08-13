<template>
  <div>
    <el-upload ref="upload"
               :action="minioUploadUrl"
               list-type="picture-card"
               :headers="myHeaders"
               :class="{hideUpload:!isShowUpload}"
               :file-list="value"
               :before-upload="beforeUpload"
               :auto-upload="autoUpload"
               :on-success="onSuccess"
               :on-error="onError"
               :on-change="onChange"
               :accept="accept">
      <i slot="default"
         class="el-icon-plus"></i>
      <div slot="file"
           slot-scope="{file}">
        <img v-if="file.name.substring(file.name.lastIndexOf('.')) === '.jpg' || file.name.substring(file.name.lastIndexOf('.')) === '.jpeg' || file.name.substring(file.name.lastIndexOf('.')) === '.png'"
             class="el-upload-list__item-thumbnail"
             :src="file.url"
             alt="">
        <img style="padding:30px;"
             v-else-if="file.name.substring(file.name.lastIndexOf('.')) === '.docx' || file.name.substring(file.name.lastIndexOf('.')) === '.doc'"
             class="el-upload-list__item-thumbnail"
             :src="wordDefaultImage"
             alt="" />
        <img style="padding:30px;"
             v-else-if="file.name.substring(file.name.lastIndexOf('.')) === '.xls' || file.name.substring(file.name.lastIndexOf('.')) === '.xlsx'"
             class="el-upload-list__item-thumbnail"
             :src="excelDefaultImage"
             alt="">
        <img style="padding:30px;"
             v-else-if="file.name.substring(file.name.lastIndexOf('.')) === '.pdf'"
             class="el-upload-list__item-thumbnail"
             :src="pdfDefaultImage"
             alt="">
        <img style="padding:30px;"
             v-else
             class="el-upload-list__item-thumbnail"
             :src="otherDefaultImage"
             alt="">
        <span class="el-upload-list__item-actions">
          <span v-if="isShowPre && (file.name.substring(file.name.lastIndexOf('.')) === '.jpg' || file.name.substring(file.name.lastIndexOf('.')) === '.jpeg' || file.name.substring(file.name.lastIndexOf('.')) === '.png')"
                class="el-upload-list__item-preview"
                @click="handlePictureCardPreview(file)">
            <i class="el-icon-zoom-in"></i>
          </span>
          <span v-if="isShowDownload && file.status === 'success'"
                class="el-upload-list__item-delete"
                @click="handleDownload(file)">
            <i class="el-icon-download"></i>
          </span>
          <span v-if="isShowDel"
                class="el-upload-list__item-delete"
                @click="handleRemove(file)">
            <i class="el-icon-delete"></i>
          </span>
        </span>
      </div>
    </el-upload>
    <el-dialog :visible.sync="dialogVisible"
               top='1vh'
               append-to-body>
      <img width="100%"
           :src="dialogImageUrl"
           alt="">
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import wordDefaultImage from "@/assets/images/word-default.png";
import excelDefaultImage from "@/assets/images/excel-default.png";
import pdfDefaultImage from "@/assets/images/pdf-default.png";
import otherDefaultImage from "@/assets/images/otherDefaultImage.png";
export default {
  name: "multipleUpload",
  model: {
    prop: "value",
  },
  props: {
    // 上传的值
    value: {
      type: Array,
      required: true,
    },
    // 是否显示图片的预览
    isShowPre: {
      type: Boolean,
      default: true,
    },
    // 是否显示下载按钮
    isShowDownload: {
      type: Boolean,
      default: true,
    },
    // 是否显示删除按钮
    isShowDel: {
      type: Boolean,
      default: true,
    },
    // 是否显示上传控件
    isShowUpload: {
      type: Boolean,
      default: true,
    },
    // 是否自动上传
    autoUpload: {
      type: Boolean,
      default: false,
    },
    // 上传类型
    limitType: {
      type: Array,
      default: () => {
        return [];
      },
      // 'image/jpeg', 'image/jpg', 'image/png',
      // application/vnd.ms-excel(xls), application/vnd.openxmlformats-officedocument.spreadsheetml.sheet(xlsx), 'application/x-zip-compressed(zip), application/x-msdownload(exe), text/plain(txt),application/vnd.openxmlformats-officedocument.wordprocessingml.document(docx), application/vnd.ms-excel.sheet.macroEnabled.12(xlsm),
      // 'text/html', 'bkdatabase.sh'
    },
    accept: {
      type: String,
      default: "",//.png,.jpeg,jpg,.xlsx
    },
    // 上传类型不符的提示信息
    limitTypeUnPermisionMsg: {
      type: String,
      default: "附件格式不正确",
    },
  },
  data() {
    return {
      dialogImageUrl: "",
      dialogVisible: false,
      minioUploadUrl: "",
      myHeaders: {},
      wordDefaultImage: wordDefaultImage,
      excelDefaultImage: excelDefaultImage,
      pdfDefaultImage: pdfDefaultImage,
      otherDefaultImage: otherDefaultImage,
    };
  },
  created() {
    this.aa();
  },
  methods: {
    aa() {
      let pre = process.env.VUE_APP_BASE_API;
      this.minioUploadUrl = pre + "/api.admin/v1/picture/tools/picturesUnSave";
      this.myHeaders.Authorization = getToken();
    },
    handleRemove(file) {
      let index = 0;
      this.value.some((item) => {
        if (file.uid === item.uid) {
          this.value.splice(index, 1);
          return true;
        }
        index++;
      });
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    handleDownload(file) {
      this.downloadFile(file);
    },
    onChange(file, fileList) {
      if (file.status === "ready") {
        this.value.push(file);
      } else if (file.status === "fail") {
        let newFile = Object.assign({}, file);
        newFile.status = "ready";
        let index = 0;
        this.value.some((t) => {
          if (t.uid === file.uid) {
            this.value.splice(index, 1, newFile);
            return true;
          }
          index++;
        });
      }
    },
    isNeedUpload() {
      return new Promise((resolve, reject) => {
        const allSuccess = this.value.every((t) => {
          return t.status === "success";
        });
        if (!allSuccess) {
          resolve();
        } else {
          reject();
        }
      });
    },
    submit() {
      this.isNeedUpload()
        .then(() => {
          this.$refs.upload.submit();
        })
        .catch(() => {
          this.$emit("onSuccess", this.value);
        });
    },
    onError(err, file, fileList) {
      if (!this.autoUpload) {
        fileList.forEach((t) => {
          if (t.status === "ready") {
            this.$refs.upload.abort(t);
          }
        });
      }
      this.$emit("onError", err.status);
    },
    onSuccess(response, file, fileList) {
      if (!this.autoUpload) {
        if (response.code === "00000") {
          const allSuccess = this.value.every((t) => {
            return t.status === "success";
          });
          if (allSuccess) {
            this.$emit("onSuccess", fileList);
          }
        } else {
          fileList.forEach((t) => {
            if (t.status === "ready") {
              this.$refs.upload.abort(t);
            }
          });
          this.$emit("onError", "图片上传失败！");
        }
      } else {
        if (response.code === "00000") {
          this.$emit("onSuccess", fileList);
        } else {
          this.$emit("onError", "图片上传失败！");
        }
      }
    },
    downloadFile(file) {
      // // 浏览器支持fetch则用blob下载，避免浏览器点击a标签，跳转到新页面预览的行为
      // if (window.fetch) {
      //   fetch(file.url)
      //     .then(res => res.blob())
      //     .then(blob => {
      //       let a = document.createElement('a')
      //       let url = window.URL.createObjectURL(blob)
      //       a.href = url
      //       a.download = file.name
      //       a.click()
      //     })
      // } else {
      let a = document.createElement("a");
      a.href = file.url;
      a.target = "_blank";
      a.download = file.name;
      a.click();
      // }
    },
    beforeUpload(file) {
      if (this.limitType.length > 0) {
        let matched = false;
        for (let i = 0; i < this.limitType.length; i++) {
          if (!file.type) {
            if (
              this.limitType[i] ===
              file.name.substring(file.name.lastIndexOf(".") + 1)
            ) {
              matched = true;
              break;
            }
          } else {
            if (this.limitType[i] === file.type) {
              matched = true;
              break;
            }
          }
        }
        if (!matched) {
          let index = 0;
          this.value.some((item) => {
            if (file.uid === item.uid) {
              this.value.splice(index, 1);
              return true;
            }
            index++;
          });
          this.$message.error(this.limitTypeUnPermisionMsg);
          this.$emit("onError");
          return false;
        }
      }
      return true;
    },
  },
};
</script>

<style scoped>
</style>

<style lang="scss" scoped>
.hideUpload ::v-deep .el-upload {
  display: none; /* 上传按钮隐藏 */
}
</style>