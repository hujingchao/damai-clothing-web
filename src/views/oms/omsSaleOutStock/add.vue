<template>
  <div class="app-container">
    <mainForm ref="mainForm" :dialogStatus="dialogStatus" :id="id"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "omsSaleOutStockAdd",
  components: {
    mainForm,
  },
  data() {
    return {
      dialogStatus: null,
      id:null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.dialogStatus = null;
      if (!!this.$route && !!this.$route.query) {
        if (
          !!this.$route.query.dialogStatus &&
          this.$route.query.dialogStatus != ""
        ) {
          this.dialogStatus = this.$route.query.dialogStatus;
        }
        if (!!this.$route.query.id && this.$route.query.id != "") {
          this.id = this.$route.query.id;
        }

      }
    },
  },
};
</script>

<style scoped></style>