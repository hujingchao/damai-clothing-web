<template>
  <div class="app-container">
    <mainForm ref="mainForm" :dialogStatus="dialogStatus" :billType="billType"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "purPurchaseOrderAdd",
  components: {
    mainForm,
  },
  data() {
    return {
      dialogStatus: null,
      billType: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.dialogStatus = null;
      this.billType = null;

      if (!!this.$route && !!this.$route.query) {
        if (
          !!this.$route.query.dialogStatus &&
          this.$route.query.dialogStatus != ""
        ) {
          this.dialogStatus = this.$route.query.dialogStatus;
        }

        if (!!this.$route.query.billType && this.$route.query.billType != "") {
          this.billType = this.$route.query.billType;
        }
      }
    },
  },
};
</script>

<style scoped>
</style>