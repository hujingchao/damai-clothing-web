<template>
  <div class="editor">
    <div id="e"></div>
  </div>
</template>

<script>
import E from "wangeditor";
import { upload } from "@/api/system/picture";
export default {
  name: "editor",
  data() {
    return {
      content: "",
      editor: null,
      info_: null,
    };
  },
  model: {
    prop: "desc",
    event: "change",
  },
  watch: {
    isClear(val) {
      if (val) {
        this.editor.txt.clear();
      }
    },
    desc(value) {
      if (value != this.editor.txt.html()) {
        this.editor.txt.html(this.desc);
      }
    },
  },
  props: {
    desc: {
      type: String,
      default: "",
    },
    //业务中我们经常会有添加操作和编辑操作，添加操作时，我们需清除上一操作留下的缓存
    isClear: {
      type: Boolean,
      default: false,
    },
    readOnly: {
      type: Boolean,
      default: false,
    },
  },

  methods: {
    initE() {
      this.editor = new E("#e");

      // 隐藏插入网络图片
      this.editor.config.showLinkImg = false;
      // 配置菜单栏，删减菜单，调整顺序
      this.editor.config.menus = [
        "head",
        "bold",
        "fontSize",
        "fontName",
        "italic",
        "underline",
        "strikeThrough",
        "indent",
        "lineHeight",
        "foreColor",
        "backColor",
        "link",
        "list",
        "justify",
        "quote",
        "emoticon",
        "image",
        "splitLine",
      ];
      // 配置 onchange 回调函数，将数据同步到 vue 中
      this.editor.config.onchange = (html) => {
        this.info_ = html; // 绑定当前逐渐地值
        this.$emit("change", this.info_); // 将内容同步到父组件中
      };
      this.editor.config.customUploadImg = function (resultFiles, insertImgFn) {
        // resultFiles 是 input 中选中的文件列表
        const data = new FormData();
        resultFiles.forEach((item) => {
          data.append("file", item);
        });

        upload(data).then((res) => {
          if (res) {
            insertImgFn(res.data.url);
          }
        });
      };
      this.editor.create();

      if (!!this.readOnly) {
        this.editor.disable();
      }
    },
  },
  mounted() {
    this.initE();
  },
};
</script>

<style scoped>
::v-deep #e .w-e-text-container {
  height: 600px !important;
}
</style>

<style>
.w-e-toolbar {
  z-index: 2 !important;
}
.w-e-text-container {
  z-index: 1 !important;
}
</style>