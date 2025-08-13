<template>
  <div class="app-container">
    <mainForm ref="mainForm" :dialogStatus="dialogStatus"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "manualLedgerAdd",
  components: {
    mainForm,
  },
  data() {
    return {
      dialogStatus: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.dialogStatus = null;

      if (!!this.$route && !!this.$route.query) {
        if (!!this.$route.query.dialogStatus && this.$route.query.dialogStatus != "") {
          this.dialogStatus = this.$route.query.dialogStatus;
        }
      }
    },
  },
};
</script>

<style scoped>
</style>