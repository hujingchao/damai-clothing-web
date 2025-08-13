<template>
  <div class="app-container">
    <mainForm ref="mainForm" :id="id" :dialogStatus="dialogStatus" :isApprove="isApprove"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "purPurchaseInstockDetail",
  components: {
    mainForm,
  },
  data() {
    return {
      id: null,
      dialogStatus: null,
      isApprove: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.id = null;
      this.dialogStatus = null;
      this.isApprove = null;

      if (!!this.$route && !!this.$route.query) {
        if (!!this.$route.query.id && this.$route.query.id != "") {
          this.id = this.$route.query.id;
        }

        if (
          !!this.$route.query.dialogStatus &&
          this.$route.query.dialogStatus != ""
        ) {
          this.dialogStatus = this.$route.query.dialogStatus;
        }

        if (
          !!this.$route.query.isApprove &&
          this.$route.query.isApprove != ""
        ) {
          this.isApprove = this.$route.query.isApprove;
        }
      }
    },
  },
};
</script>

<style scoped>
</style>