<template>
  <el-dialog :append-to-body="true"
             :visible.sync="dialog"
             :title="'创建表单'"
             width="760px"
             top="50px">
    <el-row type="flex"
            justify="center">
      <el-col :span="18">
        <h3 style="text-align: center;">{{title}}</h3>
        <div style="height: 600px;">
          <vue-scroll :ops="ops"
                      style="height:100%">
            <el-form ref="form"
                     :model="formData"
                     label-width="140px"
                     v-if="isShow"
                     :size="toSize"
                     :rules="rules">
              <div v-for="(item, index) in jsonData"
                   :key="index">
                <div v-if="item.id !== 'generalButton' && item.id !== 'detail'">
                  <el-form-item :label="item.label"
                                :prop="item.column">
                    <el-input v-model="formData[item.column]"
                              :placeholder="item.placeholder"
                              v-if="item.id == 'singleLineInputBox'"
                              style="width: 100%;"
                              clearable></el-input>
                    <el-input v-model="formData[item.column]"
                              type="textarea"
                              :placeholder="item.placeholder"
                              v-if="item.id == 'multilineInputBox'"></el-input>
                    <el-input-number v-model="formData[item.column]"
                                     :label="item.placeholder"
                                     v-if="item.id == 'digitalInputBox'"></el-input-number>
                    <el-select v-model="formData[item.column]"
                               :placeholder="item.placeholder"
                               style="width: 100%"
                               v-if="item.id == 'singleSelectBox'"
                               clearable>
                      <el-option v-for="(option) in item.options"
                                 :key="option.value"
                                 :label="option.label"
                                 :value="option.value">
                      </el-option>
                    </el-select>
                    <el-radio-group v-model="formData[item.column]"
                                    v-if="item.id == 'singleBox'">
                      <el-radio :label="option.value"
                                v-for="(option) in item.options"
                                :key="option.value">{{option.label}}</el-radio>
                    </el-radio-group>
                    <el-checkbox-group v-model="formData[item.column]"
                                       v-if="item.id == 'checkbox'">
                      <el-checkbox :label="option.value"
                                   v-for="(option) in item.options"
                                   :key="option.value">{{option.label}}</el-checkbox>
                    </el-checkbox-group>
                    <el-date-picker value-format="yyyy-MM-dd"
                                    v-model="formData[item.column]"
                                    type="date"
                                    v-if="item.id == 'dateInput'"
                                    placeholder="选择日期">
                    </el-date-picker>
                    <el-date-picker value-format="yyyy-MM-dd"
                                    v-model="formData[item.column]"
                                    type="daterange"
                                    v-if="item.id == 'dateRange'"
                                    range-separator="至"
                                    start-placeholder="开始日期"
                                    end-placeholder="结束日期">
                    </el-date-picker>
                    <div v-if="item.id == 'picture'">
                      <el-upload :action="item.uploadUrl"
                                 list-type="picture-card"
                                 :on-preview="formData[item.column].handlePictureCardPreview"
                                 :on-remove="formData[item.column].handleRemove">
                        <i class="el-icon-plus"></i>
                      </el-upload>
                      <el-dialog :visible.sync="formData[item.column].dialogVisible">
                        <img width="100%"
                             :src="formData[item.column].dialogImageUrl"
                             alt="">
                      </el-dialog>
                    </div>
                    <el-switch v-model="formData[item.column]"
                               v-if="item.id == 'switch'"
                               active-color="#13ce66"
                               inactive-color="#ff4949">
                    </el-switch>
                    <el-input v-model="formData[item.column]"
                              v-if="item.id == 'amountOfMoney'"
                              onkeyup="value=value.replace(/[^\d{1,}\.\d{1,}|\d{1,}]/g,'').replace('.','$#$').replace(/\./g,'').replace('$#$','.').replace(/\.{2,}/g,'.').replace(/^(\-)*(\d+)\.(\d\d).*$/,'$1$2.$3')"></el-input>
                  </el-form-item>
                </div>
                <div v-if="item.id === 'detail' && formData[item.column].length > 0"
                     style="margin-bottom: 20px;">
                  <el-card class="box-card"
                           v-for="(obj, index2 ) in formData[item.column]"
                           :key="index2">
                    <div slot="header"
                         class="clearfix">
                      <span>{{item.label + (index2+1)}}</span>
                      <el-text-button title="删除"
                                      style="float: right; padding: 3px 0"
                                      v-if="formData[item.column].length > 1"
                                      @click="delDetails(item.column, index2)"></el-text-button>
                    </div>
                    <div class="text item"
                         style="width: 100%;height: 200px;">
                      <vue-scroll :ops="ops"
                                  style="height:100%">
                        <div v-if="item.components.length > 0">
                          <div v-for="(detailItem, index1) in item.components"
                               :key="index1"
                               style="padding-right: 10px;">
                            <el-form-item :label="detailItem.label"
                                          v-if="detailItem.id !== 'generalButton' && detailItem.id !== 'detail'">
                              <el-input v-model="obj[detailItem.column]"
                                        :placeholder="detailItem.placeholder"
                                        v-if="detailItem.id == 'singleLineInputBox'"></el-input>
                              <el-input v-model="obj[detailItem.column]"
                                        type="textarea"
                                        :placeholder="detailItem.placeholder"
                                        v-if="detailItem.id == 'multilineInputBox'"></el-input>
                              <el-input-number v-model="obj[detailItem.column]"
                                               :label="detailItem.placeholder"
                                               v-if="detailItem.id == 'digitalInputBox'"></el-input-number>
                              <el-select v-model="obj[detailItem.column]"
                                         :placeholder="detailItem.placeholder"
                                         style="width: 100%"
                                         v-if="detailItem.id == 'singleSelectBox'">
                                <el-option v-for="option in item.options"
                                           :key="option.value"
                                           :label="option.label"
                                           :value="option.value">
                                </el-option>
                              </el-select>
                              <el-radio-group v-model="obj[detailItem.column]"
                                              v-if="detailItem.id == 'singleBox'">
                                <el-radio :label="option.value"
                                          v-for="option in detailItem.options"
                                          :key="option.vaue">{{option.label}}</el-radio>
                              </el-radio-group>
                              <el-checkbox-group v-model="obj[detailItem.column]"
                                                 v-if="detailItem.id == 'checkbox'">
                                <el-checkbox :label="option.value"
                                             v-for="option in detailItem.options"
                                             :key="option.value">{{option.label}}</el-checkbox>
                              </el-checkbox-group>
                              <el-date-picker value-format="yyyy-MM-dd"
                                              v-model="obj[detailItem.column]"
                                              type="date"
                                              v-if="detailItem.id == 'dateInput'"
                                              placeholder="选择日期">
                              </el-date-picker>
                              <el-date-picker value-format="yyyy-MM-dd"
                                              v-model="obj[detailItem.column]"
                                              type="daterange"
                                              v-if="detailItem.id == 'dateRange'"
                                              range-separator="至"
                                              start-placeholder="开始日期"
                                              end-placeholder="结束日期">
                              </el-date-picker>
                              <div v-if="detailItem.id == 'picture'">
                                <el-upload :action="detailItem.uploadUrl"
                                           list-type="picture-card"
                                           :on-preview="obj[detailItem.column].handlePictureCardPreview"
                                           :on-remove="obj[detailItem.column].handleRemove">
                                  <i class="el-icon-plus"></i>
                                </el-upload>
                                <el-dialog :visible.sync="obj[detailItem.column].dialogVisible">
                                  <img width="100%"
                                       :src="obj[detailItem.column].dialogImageUrl"
                                       alt="">
                                </el-dialog>
                              </div>
                              <el-switch v-model="obj[detailItem.column]"
                                         v-if="detailItem.id == 'switch'"
                                         active-color="#13ce66"
                                         inactive-color="#ff4949">
                              </el-switch>
                              <el-input v-model="obj[detailItem.column]"
                                        v-if="detailItem.id == 'amountOfMoney'"
                                        onkeyup="value=value.replace(/[^\d{1,}\.\d{1,}|\d{1,}]/g,'').replace('.','$#$').replace(/\./g,'').replace('$#$','.').replace(/\.{2,}/g,'.').replace(/^(\-)*(\d+)\.(\d\d).*$/,'$1$2.$3')"></el-input>
                            </el-form-item>
                          </div>
                        </div>
                        <div style="padding-right: 10px;">
                          <el-form-item>
                            <el-button type="primary"
                                       icon="el-icon-plus"
                                       style="width: 100%;"
                                       @click="addDetails(item.column)"></el-button>
                          </el-form-item>
                        </div>
                      </vue-scroll>
                    </div>
                  </el-card>
                </div>
                <div v-if="item.id === 'generalButton'">
                  <el-form-item>
                    <el-button :type="item.type"
                               style="width: 100%;"
                               @click="doClick(item.action)"
                               :loading="item.loading">{{item.label}}</el-button>
                  </el-form-item>
                </div>
              </div>
            </el-form>
          </vue-scroll>
        </div>
      </el-col>
    </el-row>
    <div slot="footer"
         class="dialog-footer">
      <el-text-button title="取消"
                      @click="rightCancel"></el-text-button>
    </div>
  </el-dialog>
</template>

<script>
import { saveCustomFormData } from "@/api/workflow/customFormData";
export default {
  props: {
    title: {
      type: String,
      default: null,
    },
    toSize: {
      type: String,
      default: null,
    },
    customFormId: {
      type: String,
      default: null,
    },
    sub_this: {
      type: Object,
      default: null,
    },
    obj: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      dialog: false,
      jsonData: [],
      rules: {},
      isShow: false,
      ops: {
        vuescroll: {},
        scrollPanel: {},
        rail: {
          keepShow: false,
        },
        bar: {
          hoverStyle: true,
          onlyShowBarOnScroll: false, // 是否只有滚动的时候才显示滚动条
          background: "#dddddd",
        },
      },
      formData: {},
    };
  },
  methods: {
    confirm() {
      let jsonData = JSON.stringify(this.formData);
      let saveData = {
        jsonData: jsonData,
        customFormId: this.customFormId,
      };
    },
    delDetails(column, index) {
      this.formData[column].splice(index, 1);
    },
    addDetails(column) {
      this.jsonData.map((j) => {
        if (j.id === "detail") {
          if (j.column === column) {
            j.components.map((c) => {
              this.formData[column].push({});
              this.formData[column][this.formData[column].length - 1][
                c.column
              ] = null;
              if (c.id === "picture") {
                this.formData[j.column][this.formData[column].length - 1][
                  c.column
                ] = {
                  dialogImageUrl: "",
                  dialogVisible: false,
                  fileList: [],
                };
                this.formData[j.column][this.formData[column].length - 1][
                  c.column
                ].handleRemove = function (file, fileList) {
                  console.log(file, fileList);
                };
                this.formData[j.column][this.formData[column].length - 1][
                  c.column
                ].handlePictureCardPreview = function (file) {
                  this.formData[j.column][this.formData[column].length - 1][
                    c.column
                  ].dialogImageUrl = file.url;
                  this.formData[j.column][this.formData[column].length - 1][
                    c.column
                  ].dialogVisible = true;
                };
              }
            });
          }
        }
      });
    },
    rightCancel() {
      this.dialog = false;
    },
    init(jsonData) {
      this.jsonData = JSON.parse(JSON.stringify(jsonData));
      this.jsonData.map((j) => {
        if (j.id !== "generalButton") {
          this.formData[j.column] = null;
        }
        if (j.id === "generalButton") {
          if (j.action === "submit") {
            j.loading = false;
          }
        }
        if (j.id === "dateRange") {
          this.formData[j.column] = [];
        }
        if (j.id === "checkbox") {
          this.formData[j.column] = [];
        }
        if (j.id === "picture") {
          this.formData[j.column] = {
            dialogImageUrl: "",
            dialogVisible: false,
            fileList: [],
            urls: null,
          };
          this.formData[j.column].handleRemove = function (file, fileList) {
            this.formData[j.column].fileList = fileList;
          };
          this.formData[j.column].handlePictureCardPreview = function (file) {
            this.formData[j.column].dialogImageUrl = file.url;
            this.formData[j.column].dialogVisible = true;
          };
        }
        if (j.id === "detail") {
          this.formData[j.column] = [];
          this.formData[j.column].push({});
          if (j.components.length > 0) {
            j.components.map((c) => {
              this.formData[j.column][0][c.column] = null;
              if (c.id === "dateRange") {
                this.formData[j.column][0][c.column] = [];
              }
              if (c.id === "checkbox") {
                this.formData[j.column][0][c.column] = [];
              }
              if (c.id === "picture") {
                this.formData[j.column][0][c.column] = {
                  dialogImageUrl: "",
                  dialogVisible: false,
                  fileList: [],
                };
                this.formData[j.column][0][c.column].handleRemove = function (
                  file,
                  fileList
                ) {
                  this.formData[j.column][0][c.column].fileList = fileList;
                };
                this.formData[j.column][0][c.column].handlePictureCardPreview =
                  function (file) {
                    this.formData[j.column][0][c.column].dialogImageUrl =
                      file.url;
                    this.formData[j.column][0][c.column].dialogVisible = true;
                  };
              }
            });
          }
        }
        if (
          j.column &&
          j.id !== "dateRange" &&
          j.id !== "detail" &&
          j.id !== "picture"
        ) {
          this.rules[j.column] = [];
          if (j.required) {
            this.rules[j.column].push({
              required: true,
              message: j.label + "必填",
            });
          }
          if (j.rules) {
            j.rules.map((r) => {
              if (
                r.pattern != null &&
                r.msg != null &&
                r.pattern !== "" &&
                r.msg !== ""
              ) {
                this.rules[j.column].push({
                  pattern: r.pattern,
                  message: r.msg,
                });
              }
            });
          }
        }
      });
      this.formData = JSON.parse(JSON.stringify(this.formData));
      this.dialog = true;
      this.isShow = false;
      setTimeout(() => {
        this.isShow = true;
      }, 200);
    },
    submit() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.jsonData.map((j) => {
            if (j.id === "dateRange") {
              if (j.required) {
                if (
                  this.formData[j.column] == null ||
                  this.formData[j.column] === undefined ||
                  this.formData[j.column].length === 0
                ) {
                  this.$message({
                    message: "请选择" + j.label,
                    type: "warning",
                  });
                  return false;
                }
              }
            }
            if (j.id === "detail") {
              if (j.components.length > 0) {
                j.components.map((c) => {
                  if (c.required) {
                    if (c.id === "dateRange") {
                      this.formData[j.column].map((f) => {
                        if (
                          f[c.column] === undefined ||
                          f[c.column] === null ||
                          f[c.column] === "" ||
                          f[c.column].length === 0
                        ) {
                          this.$message({
                            message: "请补全" + c.label,
                            type: "warning",
                          });
                        }
                      });
                    } else if (c.id === "picture") {
                      this.formData[j.column].map((f) => {
                        if (f.fileList.length === 0) {
                          this.$message({
                            message: "请补全" + c.label,
                            type: "warning",
                          });
                        }
                      });
                    } else {
                      this.formData[j.column].map((f) => {
                        if (
                          f[c.column] === undefined ||
                          f[c.column] === null ||
                          f[c.column] === ""
                        ) {
                          this.$message({
                            message: "请补全" + c.label,
                            type: "warning",
                          });
                        }
                      });
                    }
                  }
                });
              }
            }
            if (j.id === "picture") {
              if (j.required) {
                if (this.formData[j.column].fileList.length === 0) {
                  this.$message({
                    message: "请补全" + j.label,
                    type: "warning",
                  });
                }
              }
            }
          });
          this.jsonData.map((j) => {
            if (j.id === "generalButton") {
              if (j.action === "submit") {
                j.loading = true;
              }
            }
            if (j.id === "dateRange") {
              let dateRangeStr = null;
              if (this.formData[j.column].length > 0) {
                this.formData[j.column].map((f) => {
                  if (dateRangeStr === null) {
                    dateRangeStr = f;
                  } else {
                    dateRangeStr = dateRangeStr + "," + f;
                  }
                });
              }
              this.formData[j.column] = dateRangeStr;
            }
            if (j.id === "picture") {
              if (this.formData[j.column].fileList.length > 0) {
                this.formData[j.column].fileList.map((v) => {
                  if (this.urls === null) {
                    this.formData[j.column].urls = v;
                  } else {
                    this.formData[j.column].urls =
                      this.formData[j.column].urls + "," + v;
                  }
                });
              }
            }
          });
          this.jsonData = JSON.parse(JSON.stringify(this.jsonData));
          saveCustomFormData({
            customFormId: this.customFormId,
            jsonData: JSON.stringify(this.formData),
          })
            .then((res) => {
              this.jsonData.map((j) => {
                if (j.id === "generalButton") {
                  if (j.action === "submit") {
                    j.loading = false;
                  }
                }
              });
              this.jsonData = JSON.parse(JSON.stringify(this.jsonData));
              this.dialog = false;
              this.sub_this.init(this.obj);
              this.$notify({
                title: "成功",
                message: "保存操作",
                type: "success",
              });
            })
            .catch((err) => {
              this.jsonData.map((j) => {
                if (j.id === "generalButton") {
                  if (j.action === "submit") {
                    j.loading = false;
                  }
                }
              });
              this.jsonData = JSON.parse(JSON.stringify(this.jsonData));
            });
        } else {
          return false;
        }
      });
    },
    cancel() {
      this.$message("已取消");
    },
    doClick(action) {
      if (action === "submit") {
        this.submit();
      } else if (action === "cancel") {
        this.cancel();
      }
    },
  },
};
</script>
<style scoped>
.box-card {
  width: 98%;
  margin-top: 10px;
}
</style>
