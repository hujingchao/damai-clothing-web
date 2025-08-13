<template>
  <div>
    <!-- <audio controls="controls" hidden src="./static/mp3/tip.mp3" ref="audio"></audio> -->
    <!-- <el-tooltip effect="dark" content="消息" placement="bottom">
      <el-badge>
        <el-button class="d2-mr btn-text can-hover" type="text" @click="handleClick">
          <d2-icon name="bell" style="font-size: 18px;color: white;" />
        </el-button>
      </el-badge>
    </el-tooltip> -->
    <!-- <messageCenter
      ref="messageCenter"
      @closeCallBack="closeDrawer"
    ></messageCenter> -->
  </div>
</template>

<script>
// import messageCenter from '@/components/messageCenter';
import util from '@/libs/util.js'

export default {
  // components: {
  //   messageCenter
  // },
  data() {
    return {
      // isDot: false
    }
  },
  mounted() {
    this.initWebSocket()
  },
  methods: {
    handleClick() {
      this.tipPlay()
      this.$notify({
        title: '提示',
        message: '您有一条新订单，请注意查看',
        duration: 0,
        position: 'bottom-right'
      });
    },
    initWebSocket() {
      // let final_url = 'ws://114.117.0.71:3965/websocket/' + util.cookies.get('uuid')
      let final_url = 'wss://dh.jsflems.com/youf/websocket/' + util.cookies.get('uuid')
      // if (process.env.NODE_ENV === 'development') {
      //   final_url = 'ws://114.117.0.71:3965/websocket/' + util.cookies.get('uuid')
      // } else {
      //   final_url = 'wss://dh.jsflems.com/youf/v2/websocket/' + util.cookies.get('uuid')
      // }
      this.websock = new WebSocket(final_url)
      this.websock.onmessage = this.websocketonmessage
      this.websock.onopen = this.websocketonopen
      this.websock.onerror = this.websocketonerror
      this.websock.onclose = this.websocketclose
      // getUserMainInfoCount(this.$store.getters.userObj.id).then(res => {
      //   this.dataNumber = res
      // })
    },
    websocketonopen() {
      // 连接建立之后执行send方法发送数据
      let actions = {
        'test': '12345'
      }
      this.websocketsend(JSON.stringify(actions))
    },
    websocketonerror() {
      // 连接建立失败重连
      this.initWebSocket()
    },
    websocketonmessage(e) {
      // 数据接收
      const redata = e.data;
      this.tipPlay()
      this.$notify({
        title: '提示',
        message: redata,
        duration: 0,
        position: 'bottom-right'
      });
    },
    websocketsend(Data) {
      // 数据发送
      this.websock.send(Data)
    },
    websocketclose(e) {
      // 关闭
    },
    tipPlay() {
      this.$refs.audio.currentTime = 0; //从头开始播放提示音
      this.$refs.audio.play(); //播放
    }
  }
}
</script>

<style>
</style>
