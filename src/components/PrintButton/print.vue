<template>
  <div style="display:inline;margin-right: 10px;">
    <el-button :type="printBtnType"
               :size="printBtnSize"
               :icon="showIcon ? printBtnIcon : ''"
               @click="directPrint()"
               :loading="loading">打印
    </el-button>
    <div class="stocktop"
         style="display:none">
      <el-row type="flex"
              class="row-bg"
              style="padding-left:5px;">
        <el-col :span="6">
          <div class="small-printElement-types hiprintEpContainer">

          </div>
        </el-col>
        <el-col :span="12">
          <div class="hiprint-toolbar"
               style="margin-top:15px;">
          </div>
          <div id="hiprint-printTemplate"
               class="hiprint-printTemplate"></div>
        </el-col>
      </el-row>
      <div class="container height-100-per"
           style="width:250px;position: absolute;right: 0px;top: 20px;">
        <div class="row">
          <div class="col-sm-12">
            <div id="PrintElementOptionSetting"
                 style="margin-top:10px;"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import {
  getInitConfigInfo,
  getConfigInfoByTableName,
} from "@/api/customPrint/printConfiguration";
import { hiprint } from "vue-plugin-hiprint";
export default {
  data() {
    return {
      printData: null,
      thisAddElementTypes: null,
      customPrintJson: null,
      hiprintTemplate: null,
      thisData: null,
      querySql: null,
      queryItemSql: null,
    };
  },
  props: {
    tableName: {
      type: String,
      requried: true,
    },
    toPrintData: {
      type: Object,
      requried: true,
    },
    multipleSelection: {
      type: Array,
      requried: true,
    },
    printBtnType: {
      type: String,
      default: "text",
    },
    printBtnSize: {
      type: String,
      default: "mini",
    },
    printBtnIcon: {
      type: String,
      default: "el-icon-printer",
    },
    loading: {
      type: Boolean,
      default: false,
    },
    showIcon: {
      type: Boolean,
      default: true,
    },
  },
  methods: {
    getConfigInfoByTableName(type = "print") {
      getConfigInfoByTableName({
        tableName: this.tableName,
      }).then((ress) => {
        this.thisData = ress.data.initConfigInfo.data;
        delete ress.data.initConfigInfo;
        this.customPrintJson = JSON.parse(ress.data.configuration);
        this.createdCustomElementTypeProvider(type);
        // getInitConfigInfo({
        //   tableName: this.tableName,
        //   inputTableList: JSON.parse(ress.data.inputTableList),
        //   inputTableItemList: JSON.parse(ress.data.inputTableItemList),
        // }).then((res) => {
        //   this.thisData = res.data.data;
        //   this.createdCustomElementTypeProvider();
        // });
      });
    },
    createdCustomElementTypeProvider(type = "print") {
      let _this = this;
      new Promise((resolve, reject) => {
        resolve(_this.thisData);
      })
        .then((val) => {
          let customElementTypeProvider = ((val) => {
            return (options) => {
              return {
                addElementTypes: (context) => {
                  context.removePrintElementTypes("configModule");
                  context.addPrintElementTypes("configModule", [
                    new hiprint.PrintElementTypeGroup("常规", val),
                    new hiprint.PrintElementTypeGroup("辅助", [
                      {
                        tid: "configModule.hline",
                        title: "横线",
                        type: "hline",
                      },
                      {
                        tid: "configModule.vline",
                        title: "竖线",
                        type: "vline",
                      },
                      {
                        tid: "configModule.rect",
                        title: "矩形",
                        type: "rect",
                      },
                      {
                        tid: "testModule.oval",
                        title: "椭圆",
                        type: "oval",
                      },
                      {
                        tid: "configModule.image",
                        title: "图片",
                        data: "/Content/assets/hi.png",
                        type: "image",
                      },
                      {
                        tid: "configModule.longText",
                        title: "长文",
                        data: "155123456789",
                        type: "longText",
                      },
                      {
                        tid: "configModule.customText",
                        title: "自定义文本",
                        customText: "自定义文本",
                        custom: true,
                        type: "text",
                      },
                      {
                        tid: "testModule.tableCustom",
                        title: "表格",
                        type: "tableCustom",
                      },
                    ]),
                  ]);
                },
              };
            };
          })(val);
          _this.thisAddElementTypes = null;
          _this.thisAddElementTypes = customElementTypeProvider();
        })
        .then(() => {
          _this.initPrint();
        })
        .then(() => {
          this.$emit("parentMethod", {
            hiprintTemplate: this.hiprintTemplate,
            multipleSelection: this.multipleSelection,
            type,
          });
        });
    },
    initPrint() {
      hiprint.init({
        providers: [this.thisAddElementTypes],
      });
      $(".hiprintEpContainer").empty();
      hiprint.PrintElementTypeManager.build(
        ".hiprintEpContainer",
        "configModule"
      );
      $("#hiprint-printTemplate").empty();
      this.hiprintTemplate = new hiprint.PrintTemplate({
        template: this.customPrintJson,
        settingContainer: "#PrintElementOptionSetting",
        paginationContainer: ".hiprint-printPagination",
      });
      this.hiprintTemplate.design("#hiprint-printTemplate");
    },
    directPrint(type = "print") {
      console.log("🚀 ~ file: print.vue:195 ~ directPrint ~ type", type);
      this.getConfigInfoByTableName(type);
    },
  },
};
</script>
<style>
/* @import "~@/hiprint/css/hiprint.css";
@import "~@/hiprint/css/print-lock.css"; */
</style>