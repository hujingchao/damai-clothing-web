<template>
  <div>
    <audio controls="controls"
           muted
           hidden
           :src="audioSrc"
           ref="audio"></audio>
    <el-badge :value="totalMsgUnreadCount"
              :max="99"
              :hidden="!totalMsgUnreadCount">
      <div class="el-icon-message-solid"
           style="cursor: pointer;"
           @click="showMessage"></div>
    </el-badge>

    <el-drawer title="消息列表"
               append-to-body
               :visible.sync="messageDrawer"
               direction="rtl"
               class='msgDrawer'
               :destroy-on-close='true'
               @closed='msgClose'>
      <div style="overflow: hidden;">
        <el-divider content-position="right">
          <el-text-button style="float: right; "
                          @click="readAll"> 全部已读</el-text-button>
        </el-divider>
      </div>
      <div style="overflow-y: auto;height: calc(100% - 40px);">
        <el-timeline v-if="messageList&&messageList.length>0"
                     v-infinite-scroll="load"
                     :infinite-scroll-disabled="messageLoading || noMore">
          <el-timeline-item v-for="(item) in messageList"
                            :key="item.id"
                            :type="item.isRead==0?'danger':'success'"
                            :icon="item.isRead==0?'el-icon-warning-outline':'el-icon-check'"
                            :timestamp="item.createTime"
                            placement="top">
            <div @click="jumpToPage(item)">
              <el-card class="msgCardHeader"
                       :body-style="{ padding: '0 20px' }">
                <div slot="header"
                     class="clearfix">
                  <span>{{item.title}}</span>
                  <el-text-button style="float: right; "
                                  v-if="item.isRead==0"
                                  @click.stop="read(item)">已读</el-text-button>
                </div>
                <p v-html="item.contract">
                </p>
              </el-card>
            </div>
          </el-timeline-item>
        </el-timeline>
        <p style="text-align: center;"
           v-if="messageLoading"><i class="el-icon-loading"></i>加载中...</p>
        <p style="text-align: center;"
           v-if="noMore">没有更多了</p>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { mapState } from "vuex";
import { page, haveRead, allHaveRead, unreadNumber } from "@/api/system/msg";
export default {
  name: "msg",
  data() {
    return {
      adminSocket: {},
      messageDrawer: false,
      messageLoading: false,
      noMore: false,
      audioSrc:
        "https://zhkc.jsflems.com:8123/minio/data/eosneimenggu/assests/order-auido.mp3",
      messageList: [],
      size: 50,
      current: 1,
    };
  },
  computed: {
    ...mapState("user", ["id", "totalMsgUnreadCount"]),
  },
  mounted() {
    this.initWebSocket();
    this.getUnreadNumber();
  },
  methods: {
    getUnreadNumber() {
      unreadNumber().then((res) => {
        const count = res.data;
        this.$store.commit("user/SET_TOTAL_MSG_UN_READ_COUNT", count);
      });
    },
    read(item) {
      haveRead(item.id).then((res) => {
        item.isRead = 1;
        const count = this.totalMsgUnreadCount - 1;
        this.$store.commit("user/SET_TOTAL_MSG_UN_READ_COUNT", count);
      });
    },
    readAll() {
      allHaveRead().then((res) => {
        this.size = 10;
        this.current = 1;
        this.messageList = [];
        this.showMessage();
      });
    },
    initWebSocket() {
      let http_url = process.env.VUE_APP_WEBSOCKET_API;

      if (http_url) {
        let arr = http_url.split("//");
        let final_url = null;
        if (arr[0] === "http:") {
          final_url = "ws://" + arr[1] + "/websocketAdmin/admin" + this.id;
        } else {
          final_url = "wss://" + arr[1] + "/websocketAdmin/admin" + this.id;
        }
        this.adminSocket = new WebSocket(final_url);
        this.adminSocket.onmessage = this.websocketonmessage;
        this.adminSocket.onopen = this.websocketonopen;
        this.adminSocket.onerror = this.websocketonerror;
        this.adminSocket.onclose = this.websocketclose;
      }
    },
    websocketonopen() {
      // 连接建立之后执行send方法发送数据
      let actions = {
        test: "12345",
      };
      this.websocketsend(JSON.stringify(actions));
    },
    websocketonerror() {
      // 连接建立失败重连
      this.initWebSocket();
    },
    websocketonmessage(e) {
      // 数据接收
      let redata = JSON.parse(e.data);
      let _this = this;
      this.$notify({
        title: redata.title,
        message: redata.content,
        dangerouslyUseHTMLString: true,
        duration: 30000,
        position: "bottom-right",
        onClick() {
          this.close();
          _this.jumpToPage(redata); //自定义回调,message为传的参数
        },
      });
      this.getUnreadNumber();
      if (redata && redata.orderType) {
        this.audioSrc =
          "https://fs.jsflems.com/minio/data/niucloud/audio/" +
          redata.orderType +
          ".mp3";
      }
      this.tipPlay();
    },
    jumpToPage(item) {
      this.read(item);
      let path = "";
      switch (item.type) {
        case 1:
          path = "/oms/orderManager/saleOrder/detail";
          break;
        case 2:
          path = "/inv/toCarInfo/toCar/detail";
          break;
        case 3:
          path = "/inv/bill/outStockBill/detail";
          break;
      }
      this.$router.push({
        path: path,
        query: {
          id: item.bizId,
        },
      });
      this.messageDrawer = false;
    },
    websocketsend(Data) {
      // 数据发送
      this.adminSocket.send(Data);
    },
    websocketclose(e) {
      // 关闭
      console.log("断开连接", e);
    },
    msgClose() {
      this.messageList = [];
      this.messageLoading = false;
      this.noMore = false;
      this.size = 10;
      this.current = 1;
    },
    load() {
      this.current++;
      this.showMessage();
    },
    showMessage() {
      this.messageDrawer = true;
      this.messageLoading = true;
      let params = {
        size: this.size,
        current: this.current,
        isRead: false,
      };
      page(params).then((res) => {
        let messageList = res.data.records;
        if (messageList && messageList.length > 0) {
          messageList.forEach((msg) => {
            this.$set(this.messageList, this.messageList.length, msg);
          });
        } else {
          this.noMore = true;
        }
        const count = res.data.total;
        this.$store.commit("user/SET_TOTAL_MSG_UN_READ_COUNT", count);
        this.messageLoading = false;
      });
    },
    tipPlay() {
      setTimeout(() => {
        let audioPlay = this.$refs.audio;
        audioPlay.muted = false;
        audioPlay.currentTime = 0; //从头开始播放提示音
        audioPlay.play(); //播放
        // setTimeout(() => {
        //   audioPlay.pause()
        //   audioPlay.load()
        // }, 150)
      }, 200);
    },
  },
};
</script>

<style scoped>
::v-deep .el-badge__content.is-fixed {
  top: 8px;
}
</style>
