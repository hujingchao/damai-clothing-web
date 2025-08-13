<template>
  <div class="app-container">
    <mainForm ref="mainForm" :id="id" :dialogStatus="dialogStatus"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "materialNumberDetail",
  components: {
    mainForm,
  },
  data() {
    return {
      id: null,
      dialogStatus: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.id = null;
      this.dialogStatus = null;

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
      }
    },
  },
};
</script>

<style scoped>
</style>
