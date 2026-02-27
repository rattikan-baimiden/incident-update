<template>
  <div style="font-family: Sarabun, sans-serif">
    <div
      v-if="isModalOpen && isValidNode"
      class="modal fade show"
      tabindex="-1"
      style="display: block"
      aria-labelledby="exampleModalLabel"
      aria-hidden="true"
    >
      <div
        class="modal-dialog modal-dialog-centered"
        style="max-width: 85vh; height: 80vh"
      >
        <div class="modal-content" style="height: 80%">
          <div class="modal-header">
            <h5 class="modal-title">{{ selectedNode?.data?.label }}</h5>
            <button type="button" class="close" @click="closeModal">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>

          <div
            class="modal-body styled-modal card scrollable-modal"
            style="width: 98.7%; border: none"
          >
            <!-- กลุ่มผู้รับ -->
            <div class="form-group">
              <label class="form-label">ผู้รับ</label>
              <div class="group-select">
                <select
                  :disabled="!hasEditPermission"
                  class="form-select"
                  v-model="lineDetails.group_id"
                >
                  <option disabled value="">กรุณาเลือกกลุ่มไลน์</option>
                  <option
                    v-for="group in groupList"
                    :key="group.group_id"
                    :value="group.group_id"
                  >
                    {{ group.name }}
                  </option>
                </select>

                <!-- <button
                  class="btn btn-secondary"
                  @click="toggleCreateGroup"
                  style="
                    border-radius: 5px;
                    width: 15%;
                    background-color: #6c757d;
                    color: white;
                    border: none;
                  "
                >
                  กลุ่ม
                </button> -->
              </div>
              <div
                v-if="validationError.group_id"
                style="color: red; font-size: 14px; margin-top: 10px; margin-bottom: 5px"
              >
                * {{ validationError.group_id }}
              </div>

              <!-- ฟอร์มสร้างกลุ่มใหม่ -->
              <div class="new-group-form" v-if="hasEditPermission">
                <label style="margin-bottom: 8px; font-size: 14px"
                  >• กรณีต้องการเพิ่มกลุ่มไลน์</label
                >
                <input
                  type="text"
                  class="form-control"
                  v-model="newGroup.group_id"
                  placeholder="รหัสกลุ่ม (Group ID)"
                />
                <input
                  type="text"
                  class="form-control"
                  v-model="newGroup.name"
                  placeholder="ชื่อกลุ่ม"
                />
                <div class="new-group-actions">
                  <button
                    class="btn btn-primary btn-sm"
                    @click="addGroup"
                    style="
                      border-radius: 5px;
                      width: 15%;
                      background-color: #6c757d;
                      color: white;
                      border: none;
                      font-size: 14px;
                    "
                  >
                    เพิ่ม
                  </button>
                </div>
              </div>
            </div>

            <!-- ฟิลด์ข้อความ -->
            <div class="form-group">
              <label class="form-label" for="message">ข้อความ</label>
              <textarea
                :disabled="!hasEditPermission"
                v-model="lineDetails.message"
                id="message"
                placeholder="กรุณากรอกข้อความ"
                class="form-control"
                rows="4"
              ></textarea>
            </div>

            <!-- แนบรูป -->
            <div class="form-group">
              <label class="form-label" for="image-upload">แนบรูปภาพ</label>
              <input
                :disabled="!hasEditPermission"
                id="image-upload"
                type="file"
                accept="image/*"
                @change="handleImageUpload"
                class="form-control"
              />
            </div>

            <!-- แสดงรูป -->
            <div v-if="lineDetails.img" class="image-preview-container">
              <img :src="lineDetails.img" alt="Image preview" class="image-preview" />
            </div>
            <!-- <div v-else class="no-image-text">ยังไม่มีการแนบรูปภาพ</div> -->
          </div>

          <div class="modal-footer" v-if="hasEditPermission">
            <button
              type="button"
              class="btn btn-secondary"
              @click="closeModal"
              style="
                margin-left: 66%;
                border-radius: 5px;
                width: 15%;
                background-color: #6c757d;
                color: white;
                border: none;
              "
            >
              ปิด
            </button>
            <button
              type="button"
              class="btn btn-success"
              @click="saveLine"
              style="
                border-radius: 5px;
                width: 15%;
                background-color: #198754;
                color: white;
                border: none;
              "
            >
              บันทึก
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { CONSTANTS } from "@/constants";
export default {
  name: "LineModel",
  props: {
    isModalOpen: Boolean,
    selectedNode: Object,
    workflowData: Object,
    workflowDataNode: Object,
  },
  data() {
    return {
      lineDetails: {
        group_id: "",
        message: "",
        img: "",
      },
      groupList: [],
      showCreateGroup: false,
      newGroup: {
        group_id: "",
        name: "",
      },
      selectedDispatchTypeName: "",
      userPermissions: [],
      originalImg: "",
      validationError: {},
    };
  },
  computed: {
    hasEditPermission() {
      return this.userPermissions.includes(77);
    },
    isReadOnlyPermission() {
      return this.userPermissions.includes(76) && !this.hasEditPermission;
    },
    isValidNode() {
      return this.selectedNode && Object.keys(this.selectedNode).length > 0;
    },
  },
  methods: {
    async fetchGroupList() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/group_line`);
        this.groupList = response.data;
      } catch (error) {
        console.error("ไม่สามารถโหลดข้อมูลกลุ่มไลน์:", error);
      }
    },
    // toggleCreateGroup() {
    //   this.showCreateGroup = !this.showCreateGroup;
    // },
    // cancelCreateGroup() {
    //   this.newGroup = { group_id: "", name: "" };
    //   this.showCreateGroup = false;
    // },
    addGroup() {
      if (!this.newGroup.group_id || !this.newGroup.name) {
        alert("กรุณากรอกข้อมูลให้ครบ");
        return;
      }

      axios
        .post(`${CONSTANTS.url_test}/group_line`, this.newGroup)
        .then(() => {
          this.fetchGroupList();
          this.newGroup.group_id = "";
          this.newGroup.name = "";
        })
        .catch((error) => {
          console.error("เกิดข้อผิดพลาดในการเพิ่มกลุ่ม:", error);
        });
    },
    handleImageUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = 480;
          canvas.height = 270;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          this.lineDetails.img = canvas.toDataURL("image/png");
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    },
    closeModal() {
      this.$emit("close-modal");
      this.lineDetails.group_id = "";
      this.lineDetails.message = "";
      this.lineDetails.img = "";
    },
    async saveLine() {
      if (!this.lineDetails.group_id) {
        this.validationError.group_id = "กรุณาเลือกผู้รับ";
        return;
      }
      this.$emit("save", this.lineDetails);
      // กรณีใช้ทดสอบส่งเลยโดยไม่รอ incident เกิด
      // const { groupId, message, image } = this.lineDetails;

      // if (!groupId) {
      //   alert("กรุณาเลือกกลุ่มก่อนส่งข้อความ");
      //   return;
      // }

      // try {
      //   if (message && image) {
      //     // ส่งข้อความพร้อมรูป
      //     await axios.post("http://10.101.1.101:8004/base64_push_text_image", {
      //       groupId,
      //       image,
      //       text: message,
      //     });
      //   } else if (message && !image) {
      //     // ส่งข้อความอย่างเดียว
      //     await axios.get("http://10.101.1.101:8004/line_push_message", {
      //       params: { groupId, message },
      //     });
      //   } else if (!message && image) {
      //     // ส่งรูปอย่างเดียว
      //     await axios.post("http://10.101.1.101:8004/base64_push_image", {
      //       groupId,
      //       image,
      //     });
      //   } else {
      //     alert("กรุณากรอกข้อความหรือแนบรูปภาพอย่างน้อยหนึ่งอย่าง");
      //     return;
      //   }

      //   alert("ส่งข้อความไปยัง LINE สำเร็จแล้ว");
      // } catch (error) {
      //   console.error("ส่งข้อความ LINE ล้มเหลว:", error);
      //   alert("ส่งข้อความไม่สำเร็จ โปรดตรวจสอบการเชื่อมต่อหรือข้อมูล");
      // }
      this.closeModal();
    },
  },
  watch: {
    workflowData: {
      immediate: true,
      deep: true,
      handler(newData) {
        if (newData?.detail) {
          this.lineDetails.group_id = newData.detail.group_id || "";
          this.lineDetails.message = newData.detail.message || "";
          this.lineDetails.img = newData.detail.img || "";
        }
      },
    },
    selectedNode: {
      immediate: true,
      deep: true,
      handler(newNode) {
        if (newNode?.data?.detail) {
          this.lineDetails.group_id = newNode.data.detail.group_id || "";
          this.lineDetails.message = newNode.data.detail.message || "";
          this.lineDetails.img = newNode.data.detail.img || "";
        }
      },
    },
    isModalOpen(newVal) {
      if (newVal && this.selectedNode?.data?.detail) {
        this.lineDetails.group_id = this.selectedNode.data.detail.group_id || "";
        this.lineDetails.message = this.selectedNode.data.detail.message || "";
        this.lineDetails.img = this.selectedNode.data.detail.img || "";
        this.originalImg = this.selectedNode.data.detail.img || ""; // <- เก็บค่าเดิมไว้
      }
    },
  },
  mounted() {
    this.fetchGroupList();
    const urlParams = new URLSearchParams(window.location.search);
    const permission = urlParams.get("permission");

    if (permission) {
      localStorage.setItem("permission", permission);
    }

    // ใช้ค่าจาก localStorage
    const storedPermission = localStorage.getItem("permission");
    this.userPermissions = storedPermission?.split(",").map(Number) || [];
  },
};
</script>

<style scoped>
.scrollable-modal {
  max-height: 80vh;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
}
.scrollable-modal::-webkit-scrollbar {
  width: 20px;
}

.scrollable-modal::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.scrollable-modal::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}

.scrollable-modal::-webkit-scrollbar-thumb:hover {
  background-color: #555;
}

.styled-modal {
  /* font-family: "Sarabun", sans-serif; */
  padding: 20px;
  background-color: #fff;
  border-radius: 12px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  margin-bottom: 8px;
  display: block;
  /* font-weight: 600; */
  color: #333;
}

.group-select {
  display: flex;
  gap: 10px;
  align-items: center;
}

.add-group-btn:hover {
  background-color: #5a6268;
}

.new-group-form {
  margin-top: 12px;
  background-color: #f8f9fa;
  padding: 12px;
  box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.1);
}

.new-group-form .form-control {
  margin-bottom: 10px;
  font-size: 14px;
}

.new-group-actions {
  display: flex;
  justify-content: flex-end;
}

.image-preview-container {
  text-align: center;
}

.image-preview {
  max-width: 100%;
  max-height: 300px;
  border: 1px solid #ccc;
}

.no-image-text {
  color: #999;
  text-align: center;
  margin-top: 10px;
  font-style: italic;
}

.input-field {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.image-container {
  width: 100%;
  text-align: center;
}

.image-preview {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 10px auto;
  border-radius: 5px;
}

textarea.input-field {
  height: 100px;
}

.custom-select {
  position: relative;
  width: 100%;
  max-width: 400px;
}

.dropdown {
  position: absolute;
  top: 55px;
  left: 0;
  right: 0;
  background-color: white;
  border: 1px solid #ccc;
  border-radius: 5px;
  max-height: 200px;
  width: 111%;
  overflow-y: auto;
  z-index: 10;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.dispatch-item {
  margin-bottom: -15px;
  padding: 10px;
  cursor: pointer;
  font-size: 14px;
}

.sub-list {
  margin-top: 5px;
  padding-left: 30px;
  width: 100%;
}

.sub-list-item {
  padding: 5px;
  cursor: pointer;
}

.sub-list-item:hover {
  background-color: #f0f0f0;
}

.modal-body {
  margin-left: 10px;
  margin-right: 10px;
}

.modal {
  position: fixed;
  top: 25px;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.close {
  position: absolute;
  top: 5px;
  right: 15px;
  font-size: 30px;
  background-color: white;
  border: none;
  color: black;
  cursor: pointer;
}

.close:hover {
  color: gray;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  padding: 15px;
}

.btn:disabled {
  background-color: #6c757d; /* สีเทา */
  color: #222222;
  /* cursor: not-allowed; */
  opacity: 0; /* ปรับให้ชัดเจน ไม่ซีด */
}
</style>
