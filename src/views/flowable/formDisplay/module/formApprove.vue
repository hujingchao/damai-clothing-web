<template>
  <el-dialog :append-to-body="true"
             :visible.sync="dialog"
             :title="'表单详情'"
             width="1200px"
             top="30px">
    <h3 style="text-align: center;">{{title}}</h3>
    <el-form label-width="140px"
             size="mini">
      <el-row type="flex"
              justify="center">
        <el-col :span="18">
          <div style="max-height: 600px;">
            <vue-scroll :ops="ops"
                        style="height:100%">
              <div v-for="(item, index) in jsonData"
                   :key="index">
                <div v-if="item.id !== 'generalButton' && item.id !== 'detail'">
                  <el-form-item :label="item.label"
                                :prop="item.column">
                    <span v-if="item.id == 'singleLineInputBox' || item.id == 'multilineInputBox' || item.id == 'digitalInputBox'">
                      {{formData[item.column]}}
                    </span>
                    <span v-if="item.id == 'singleSelectBox' || item.id == 'singleBox'">
                      <span v-for="(option) in item.options"
                            :key="option.value">
                        <span v-if="option.value == formData[item.column]">
                          {{option.label}}
                        </span>
                      </span>
                    </span>
                    <span v-if="item.id == 'checkbox'">
                      <span v-for="(option) in item.options"
                            :key="option.value">
                        <span v-for="(ch, index) in formData[item.column]"
                              :key="index">
                          <span v-if="option.value == ch">
                            {{option.label + ','}}
                          </span>
                        </span>
                      </span>
                    </span>
                    <span v-if="item.id == 'dateInput'">
                      {{formData[item.column]}}
                    </span>
                    <span v-if="item.id == 'dateRange'">
                      {{formData[item.column]}}
                    </span>
                    <span v-if="item.id == 'picture'">
                      <el-image style="width: 100px; height: 100px"
                                :src="formData[item.column]"
                                :fit="fit"></el-image>
                    </span>
                    <span v-if="item.id == 'switch'">
                      <span v-if="formData[item.column]">是</span>
                      <span v-else>否</span>
                    </span>
                    <span v-if="item.id == 'amountOfMoney'">
                      {{formData[item.column]}}
                    </span>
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
                              <span v-if="detailItem.id == 'singleLineInputBox' || detailItem.id == 'multilineInputBox' || detailItem.id == 'digitalInputBox'">
                                {{obj[detailItem.column]}}
                              </span>
                              <span v-if="detailItem.id == 'singleSelectBox' || detailItem.id == 'singleBox'">
                                <span v-for="(option) in detailItem.options"
                                      :key="option.value">
                                  <span v-if="option.value == obj[detailItem.column]">
                                    {{option.label}}
                                  </span>
                                </span>
                              </span>
                              <span v-if="detailItem.id == 'checkbox'">
                                <span v-for="(option) in detailItem.options"
                                      :key="option.value">
                                  <span v-for="(ch, index) in JSON.parse(obj[detailItem.column])"
                                        :key="index">
                                    <span v-if="option.value == ch">
                                      {{option.label + ','}}
                                    </span>
                                  </span>
                                </span>
                              </span>
                              <span v-if="detailItem.id == 'dateInput'">
                                {{obj[detailItem.column]}}
                              </span>
                              <span v-if="detailItem.id == 'dateRange'">
                                {{obj[detailItem.column]}}
                              </span>
                              <span v-if="detailItem.id == 'picture'">
                                <el-image style="width: 100px; height: 100px"
                                          :src="obj[detailItem.column]"
                                          :fit="fit"></el-image>
                              </span>
                              <span v-if="detailItem.id == 'switch'">
                                <span v-if="obj[detailItem.column]">是</span>
                                <span v-else>否</span>
                              </span>
                              <span v-if="detailItem.id == 'amountOfMoney'">
                                {{obj[detailItem.column]}}
                              </span>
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
                               @click="doClick(item.action)">{{item.label}}</el-button>
                  </el-form-item>
                </div>
              </div>
            </vue-scroll>
          </div>
        </el-col>
      </el-row>
      <el-row type="flex"
              justify="center"
              style="margin-top: 10px;">
        <el-col :span="22"
                style="text-align: center;">
          <el-steps :active="1"
                    align-center
                    finish-status="success">
            <el-step :title="childNode.nodeName"
                     v-for="(childNode, index) in childNodes"
                     :key="index">
              <template slot="title">
                <div v-if="childNode.type == 0">
                  {{childNode.nodeName + childNode.initiatorName}}
                </div>
                <div v-if="childNode.type == 1 && childNode.childNodeApprovalResults != null && childNode.childNodeApprovalResults.length > 0">
                  {{childNode.nodeName}}
                  <span v-for="childNodeApprovalResult in childNode.childNodeApprovalResults"
                        :key="childNodeApprovalResult.id">
                    {{childNodeApprovalResult.userName + ','}}
                  </span>
                </div>
              </template>
            </el-step>
          </el-steps>
        </el-col>
      </el-row>
      <el-row style="margin-top: 10px;">
        <el-col :span="22">
          <el-form :model="tform"
                   :rules="trules"
                   ref="tform"
                   size="small"
                   label-width="100px"
                   :inline="true">
            <el-row>
              <el-col :span="12">
                <div>
                  <el-form-item label="审批结果"
                                prop="result">
                    <el-radio-group v-model="tform.result">
                      <el-radio :label="true">通过</el-radio>
                      <el-radio :label="false">驳回</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </div>
                <div>
                  <el-form-item label="审批意见"
                                prop="opinion">
                    <el-input type="textarea"
                              v-model="tform.opinion"
                              style="width: 400px;"></el-input>
                  </el-form-item>
                </div>
              </el-col>
              <el-col :span="12">
                <el-form-item label="签名">
                  <div style="border:1px solid #cdcdcd">
                    <vue-esign ref="esign"
                               :width="450"
                               :height="200"
                               :isCrop="false"
                               :lineWidth="6"
                               :lineColor="'#000000'"
                               :bgColor="'#ffffff'" />
                  </div>
                  <el-button @click="handleReset">清空画板</el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-col>
      </el-row>
      <el-row type="flex"
              justify="center"
              style="margin-top: 30px; margin-bottom: 20px;">
        <el-col :span="22"
                style="text-align: center;">
          <el-save-button :loading="isLoading"
                          @click="toNext">确 认</el-save-button>
          <el-cancel-button @click="dialog = false">取 消</el-cancel-button>
        </el-col>
      </el-row>
    </el-form>
  </el-dialog>
</template>

<script>
import { getProcessChain, signature, doNextFlow } from "@/api/workflow/flowable";
export default {
  props: ["sub_this"],
  data() {
    return {
      dialog: false,
      jsonData: null,
      title: null,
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
      childNodes: [],
      activeIndex: 0,
      nextChildNode: null,
      trules: {
        result: [
          { required: true, message: "请选择审批结果", trigger: "change" },
        ],
        opinion: [
          { required: true, message: "请填写审批意见", trigger: "blur" },
        ],
      },
      isLoading: false,
      tform: {
        userId: this.$store.getters.userObj.id,
        result: null,
        opinion: null,
        imgPath: null,
      },
    };
  },
  methods: {
    toNext() {
      this.$refs.esign
        .generate()
        .then((data) => {
          signature({ imgStr: data }).then((res) => {
            this.$refs["tform"].validate((valid) => {
              if (valid) {
                if (!res) {
                  this.$message({
                    message: "签名上传失败",
                    type: "warning",
                  });
                  return;
                }
                this.isLoading = true;
                this.tform.imgPath = res;
                let data = {
                  childNodeApprovalResult: this.tform,
                  formData: this.formData,
                  userId: this.$store.getters.userObj.id,
                };
                doNextFlow(data)
                  .then((res) => {
                    this.$notify({
                      title: "审批成功！",
                      type: "success",
                      duration: 2500,
                    });
                    this.isLoading = false;
                    this.dialog = false;
                    this.sub_this.findList();
                  })
                  .catch((err) => {
                    this.$notify.error({
                      title: "审批错误！",
                      duration: 2500,
                    });
                    this.isLoading = false;
                  });
              } else {
                return false;
              }
            });
          });
        })
        .catch(() => {
          this.$message({
            message: "请签名",
            type: "warning",
          });
        });
    },
    handleReset() {
      this.$refs.esign.reset();
    },
    init(jsonData, row, title) {
      this.jsonData = jsonData;
      this.formData = row;
      this.title = title;
      this.tgetProcessChain();
      this.dialog = true;
    },
    tgetProcessChain() {
      let queryData = {
        workFlowInstantiateId: this.formData.workFlowInstantiateId,
        currentNodeId: this.formData.currentNodeId,
        formData: this.formData,
        userId: this.$store.getters.userObj.id,
      };
      this.childNodes = [];
      this.nextChildNode = null;
      getProcessChain(queryData).then((res) => {
        this.childNodes = res;
        this.childNodes.map((c, index) => {
          if (c.id === this.formData.currentNodeId) {
            this.activeIndex = index;
          }
        });
        if (this.activeIndex + 1 < this.childNodes.length) {
          this.nextChildNode = this.childNodes[this.activeIndex + 1];
        }
      });
    },
  },
};
</script>
<style scoped>
</style>
