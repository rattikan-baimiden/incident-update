import axios from "axios";
import { CONSTANTS } from "@/constants";
import Swal from "sweetalert2";

export default {
  name: "UserProperties",
  props: {
    selectedFile: {
      type: Object,
      required: true,
    },
  },

  data() {
    return {
      propertiesData: {
        fileId: this.selectedFile?.id || "",
        rules_name: this.selectedFile?.name || "",
        detail: this.selectedFile?.detail || "",
        priority: this.selectedFile?.priority || "",
        alert: this.selectedFile?.alert ?? true,
        alert_vw: this.selectedFile?.alert_vw ?? false,
        map_box: this.selectedFile?.map_box ?? false,
        live_box: this.selectedFile?.live_box ?? false,
        img_box: this.selectedFile?.img_box ?? false,
        playback_box: this.selectedFile?.playback_box ?? false,
      },
      priorities: [],
      userPermissions: [],
      priorityLabelMap: {
        Normal: "ปกติ",
        Medium: "ปานกลาง",
        High: "ความเสี่ยงสูง",
        Critical: "วิกฤต",
      },
    };
  },

  watch: {
    selectedFile: {
      immediate: true,
      handler(newFile) {
        if (newFile && newFile.id) {
          this.fetchProperties();
        } else {
          this.resetProperties();
        }
      },
    },
  },

  methods: {
    async saveProperties() {
      try {
        console.log("this.selectedFile",this.selectedFile.id)
        const response = await axios.get(`${CONSTANTS.url_test}/rules`);
        const rules = Array.isArray(response.data) ? response.data : [];

        console.log("rules",rules)

        const matchedRule = rules.find((rule) => rule.id === this.selectedFile.id);

        console.log("matchedRule._id",matchedRule._id)

        const payload = {
          id: this.selectedFile.id,
          name: this.propertiesData.rules_name,
          priority: this.propertiesData.priority,
          detail: this.propertiesData.detail,
          alert: this.propertiesData.alert,
          alert_vw: this.propertiesData.alert_vw,
          workflow_id: this.selectedFile.workflow_id || "",
          map_box: this.propertiesData.map_box,
          live_box: this.propertiesData.live_box,
          img_box: this.propertiesData.img_box,
          playback_box: this.propertiesData.playback_box,
        };

        if (matchedRule) {
          await axios.patch(`${CONSTANTS.url_test}/rules/${matchedRule._id}`, payload);
          Swal.fire({
            position: "top-end",
            icon: "success",
            title: "อัปเดตข้อมูลสำเร็จ",
            showConfirmButton: false,
            timer: 1500,
          });
        } else {
          await axios.post(`${CONSTANTS.url_test}/rules`, payload);
          Swal.fire({
            position: "top-end",
            icon: "success",
            title: "สร้างรายการใหม่สำเร็จ",
            showConfirmButton: false,
            timer: 1500,
          });
        }

        this.$emit("fileUpdated", {
          id: this.selectedFile.id,
          name: this.propertiesData.rules_name,
        });
      } catch (error) {
        console.error("❌ Error saving to /rules:", error.response?.data || error.message);
        Swal.fire({
          icon: "error",
          title: "บันทึกไม่สำเร็จ",
          text: error.message || "โปรดตรวจสอบเซิร์ฟเวอร์",
        });
      }
    },

    async fetchProperties() {
      try {
        console.log("this.selectedFile",this.selectedFile.id)
        if (!this.selectedFile || !this.selectedFile.id) {
          throw new Error("selectedFile.id is undefined");
        }
        const response = await axios.get(`${CONSTANTS.url_test}/rules`);
        const rules = Array.isArray(response.data) ? response.data : [];

        const matchedRule = rules.find((rule) => rule.id === this.selectedFile.id);
        console.log("matchedRule",matchedRule)

        if (matchedRule) {
          this.propertiesData = {
            fileId: matchedRule.id || "",
            rules_name: matchedRule.name || "",
            detail: matchedRule.detail || "",
            priority: matchedRule.priority || "",
            alert: matchedRule.alert ?? true,
            alert_vw: matchedRule.alert_vw ?? false,
            map_box: matchedRule.map_box ?? false,
            live_box: matchedRule.live_box ?? false,
            img_box: matchedRule.img_box ?? false,
            playback_box: matchedRule.playback_box ?? false,
          };
        } else {
          this.resetProperties();
          this.propertiesData.rules_name = this.selectedFile.name || "";
        }
      } catch (error) {
        console.error("Failed to fetch rule properties:", error);
        this.resetProperties();
        this.propertiesData.rules_name = this.selectedFile.name || "";
      }
    },

    async fetchPriorities() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/priority`);
        this.priorities = Array.isArray(response.data) ? response.data : [];
      } catch (error) {
        console.error("Failed to fetch priorities:", error);
      }
    },

    resetProperties() {
      this.propertiesData = {
        fileId: this.selectedFile?.id || "",
        rules_name: "",
        detail: "",
        priority: "",
        alert: true,
          alert_vw: false,
        map_box: false,
        live_box: false,
        img_box: false,
        playback_box: false,
      };
    },
  },

  computed: {
    hasEditPermission() {
      return this.userPermissions.includes(77);
    },
  },

  mounted() {
    // console.log("this.selectedFile mounted", this.selectedFile);
    const urlParams = new URLSearchParams(window.location.search);
    const permission = urlParams.get("permission");

    if (permission) {
      localStorage.setItem("permission", permission);
    }

    // ใช้ค่าจาก localStorage
    const storedPermission = localStorage.getItem("permission");
    this.userPermissions = storedPermission?.split(",").map(Number) || [];
      this.fetchPriorities();
      if (this.selectedFile?.id) {
        this.fetchProperties();
      }
  },
};
