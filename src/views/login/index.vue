<template>
  <div class="container">
    <div class="login">
      <div class="title">账号登录</div>
      <div class="login-info">
        <el-input ref="name"
                  v-model="loginForm.username"
                  prefix-icon="el-icon-shouji"
                  autofocus="autofocus"
                  name="username"
                  type="text"
                  :class="usernameCss"
                  auto-complete="on"
                  @focus="focusEvent('username')"
                  :placeholder="$t('login.username')" />
        <el-input show-password
                  prefix-icon="el-icon-lock"
                  v-model="loginForm.password"
                  class="password"
                  :class="passwordCss"
                  name="password"
                  auto-complete="on"
                  @focus="focusEvent('password')"
                  :placeholder="$t('login.password')" />
        <el-checkbox v-model="rememberPwd">记住密码</el-checkbox>
        <el-button :loading="loading"
                   type="primary"
                   @click="submit"
                   class="submit-btn">{{
            $t("login.logIn")
          }}</el-button>
      </div>
    </div>
  </div>
</template>
<script>
import { mapActions } from "vuex";
import util from "@/libs/util.js";
export default {
  data() {
    return {
      loading: false,
      // 快速选择用户
      dialogVisible: false,
      users: [
        {
          name: "Admin",
          username: "",
          password: "",
        },
        {
          name: "Editor",
          username: "editor",
          password: "editor",
        },
        {
          name: "User1",
          username: "user1",
          password: "user1",
        },
      ],
      // 表单
      loginForm: {
        username: "",
        password: "",
      },
      redirect: undefined,
      rememberPwd: false,
      focusType: null
    };
  },
  mounted() {
    this.loading = false;
    this.loginForm = JSON.parse(window.localStorage.getItem("logininfo")) || {
      username: "",
      password: "",
    };
    if (this.loginForm.username) {
      this.rememberPwd = true;
    }
  },
  computed: {
    usernameCss() {
      if (this.focusType == 'username') {
        return 'focus-class'
      }
      return ''
    },
    passwordCss(){
      if (this.focusType == 'password') {
        return 'focus-class'
      }
      return ''
    }
  },
  methods: {
    focusEvent(type) {
      this.focusType = type
    },
    ...mapActions("d2admin/account", ["login"]),
    /**
     * @description 接收选择一个用户快速登录的事件
     * @param {Object} user 用户信息
     */
    handleUserBtnClick(user) {
      this.loginForm.username = user.username;
      this.loginForm.password = user.password;
      this.submit();
    },
    handleCheck(val) {
      if (val) {
        util.cookies.set("username", this.loginForm.username);
        util.cookies.set("psw", this.loginForm.password);
        util.cookies.set("checkType", "true");
      } else {
        if (util.cookies.get("username")) {
          util.cookies.remove("username");
          util.cookies.remove("psw");
          util.cookies.remove("checkType");
        }
      }
    },
    /**
     * @description 提交表单
     */
    // 提交登录信息
    submit() {
      if (!this.loginForm.username || !this.loginForm.password) {
        this.$notify.error({
          title: "提示",
          message: "用户名密码不能为空！",
        });
        return;
      }
      this.loading = true;

      if (this.rememberPwd) {
        window.localStorage.setItem(
          "logininfo",
          JSON.stringify(this.loginForm)
        );
      } else {
        window.localStorage.removeItem("logininfo");
      }

      this.$store
        .dispatch("user/login", this.loginForm)
        .then(() => {
          this.$router.push({
            path: this.redirect || "/",
            query: this.otherQuery,
          });
          setTimeout(() => {
            this.loading = false;
          }, 5000);
        })
        .catch(() => {
          this.loading = false;
        });
    },
    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== "redirect") {
          acc[cur] = query[cur];
        }
        return acc;
      }, {});
    },
    // onChangeLocale(command) {
    //   this.$i18n.locale = command;
    //   // 下面的部分可以去掉
    //   let message = `当前语言：${this.$t("_name")} [ ${this.$i18n.locale} ]`;
    //   if (["TRAVIS", "NETLIFY"].includes(process.env.VUE_APP_BUILD_MODE)) {
    //     message = [
    //       `当前语言：${this.$t("_name")} [ ${this.$i18n.locale} ]`

    //     ].join("<br/>");
    //   }
    //   this.$notify({
    //     title: "语言变更",
    //     dangerouslyUseHTMLString: true,
    //     message
    //   });
    //   // location.reload();
    // }
  },
  watch: {
    $route: {
      handler: function (route) {
        const query = route.query;
        if (query) {
          this.redirect = query.redirect;
          this.otherQuery = this.getOtherQuery(query);
        }
      },
      immediate: true,
    },
  },
};
</script>

<style scoped>
.container {
  padding: 0;
  margin: 0;
  width: 100vw;
  height: 100%;
  background: url(~@/assets/images/bg.png) no-repeat center;
  background-size: cover;
}
.login {
  width: 71.67%;
  height: 55.09%;
  position: absolute;
  top: 15.56%;
  left: 15.92%;
}
.title {
  position: absolute;
  top: 18.32%;
  left: 54.22%;
  font-size: 1.8vw;
  font-family: Adobe Heiti Std;
  font-weight: 600;
  color: #444446;
}
.login-info {
  position: absolute;
  top: 34.76%;
  left: 54.22%;
  width: 20vw;
  height: 10vh;
  border-radius: 13px;
}
.password {
  margin-top: 3vh;
  margin-bottom: 2vh;
}
.submit-btn {
  width: 100%;
  margin-top: 8vh;
}
::v-deep .focus-class .el-input__prefix {
  color: #2366FD;
}
</style>
