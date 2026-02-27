<template>
  <div>
    <div v-if="isModalOpen && isValidNode" class="modal fade show" tabindex="-1" style="display: block"
      aria-labelledby="exampleModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              ขั้นตอนการดำเนินการ ({{ selectedNode?.data?.label }})
            </h5>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close" @click="closeModal">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="modal-body">
            <div>
              <label for="procedure_name">{{ $t("procedure_name") }}</label>
              <input :disabled="!hasEditPermission" v-model="currentProcedureDetails.procedure_name" type="text"
                id="procedure_name" placeholder="กรุณากรอกชื่อขั้นตอน" class="input-field" />
              <div v-if="validationError.procedure_name"
                style="color: red; font-size: 14px; margin-top: -10px; margin-bottom: 5px">
                * {{ validationError.procedure_name }}
              </div>
            </div>

            <div>
              <label for="question">คำถาม</label>
              <input :disabled="!hasEditPermission" v-model="currentProcedureDetails.question_workflow" type="text"
                id="question" placeholder="กรุณากรอกคำถาม" class="input-field" />
              <div v-if="validationError.question_workflow"
                style="color: red; font-size: 14px; margin-top: -10px; margin-bottom: 5px">
                * {{ validationError.question_workflow }}
              </div>
            </div>

            <table>
              <tbody>
                <tr>
                  <td><label>ทางเลือก : &nbsp;</label></td>
                  <td>
                    <select :disabled="!hasEditPermission" class="form-select" aria-label="Default select example"
                      style="width: 200px" v-model="currentProcedureDetails.option">
                      <option disabled value="">กรุณาเลือกทางเลือก</option>
                      <option selected value="done">เสร็จสิ้น</option>
                      <option value="yesNo">ใช่/ไม่ใช่ , พบ/ไม่พบ</option>
                      <!-- <option value="yesNo">พบ/ไม่พบ</option> -->
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>

            <br />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal" style="
                margin-left: 50%;
                border-radius: 5px;
                width: 15%;
                background-color: #6c757d;
                color: white;
                border: none;
              ">
              ปิด
            </button>

            <button v-if="!hasEditPermission" type="button" class="btn btn-info" @click="viewDetails" style="
                border-radius: 5px;
                width: 30%;
                background-color: #17a2b8;
                color: white;
                border: none;
              ">
              ลำดับการทำงาน
            </button>
            <!-- ปุ่มบันทึกเมื่อ userPermissions มี 77 -->
            <button v-if="hasEditPermission" type="button" class="btn btn-success" @click="save" style="
                border-radius: 5px;
                width: 15%;
                background-color: #198754;
                color: white;
                border: none;
              ">
              บันทึก
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- OUTSIDE of isModalOpen -->
    <ProcedureModalBox v-if="showSaveModal" :showSaveModal="showSaveModal" :procedureDetails="currentProcedureDetails"
      :procedureId="currentProcedureDetails.procedure_id" @close-save-modal="closeSaveModal"
      @procedure-saved="handleProcedureSaved" :selectedFile="selectedFile" />
  </div>
</template>

<script>
import axios from "axios";
import { CONSTANTS } from "@/constants";
import ProcedureModalBox from "./Procedure-modal-box.vue";

export default {
  name: "ProcedureModal",
  emits: ["close-modal", "updateProcedureId", "save", "updateNodes"],
  components: {
    ProcedureModalBox,
  },
  props: {
    isModalOpen: Boolean,
    selectedNode: Object,
    selectedFile: Object,
    workflowData: Object,
  },
  data() {
    return {
      procedureDetails: {},
      showSaveModal: false,
      procedure_Id: null,
      userPermissions: [],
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
    currentProcedureDetails() {
      // ดึงรายละเอียดจาก procedureDetails โดยใช้ selectedNode.id
      const nodeDetails = this.procedureDetails[this.selectedNode.id];

      // ถ้ามีข้อมูลใน procedureDetails สำหรับ selectedNode ให้ใช้ข้อมูลนั้น
      // ถ้าไม่มีให้ใช้ข้อมูลเริ่มต้นที่บันทึกไว้
      return (
        nodeDetails || {
          procedure_id: this.procedureDetails[this.selectedNode.id]?.procedure_id || "", // ใช้ procedure_id ที่บันทึกใหม่
          procedure_name: "",
          question_workflow: "ดำเนินการแล้วเสร็จ",
          option: "done",
        }
      );
    },
  },
  methods: {
    viewDetails() {
      const { procedure_name, question_workflow } = this.currentProcedureDetails;
      if (!procedure_name) {
        this.validationError.procedure_name = "กรุณากรอกชื่อขั้นตอน";
        return;
      } else if (!question_workflow) {
        this.validationError.question_workflow = "กรุณากรอกคำถาม";
        return;
      } else {
        this.validationError.procedure_name = null;
        this.validationError.question_workflow = null;
        this.showSaveModal = true;
        this.$emit("procedure-saved", this.currentProcedureDetails);
      }
    },
    handleProcedureSaved(id) {
      const name = this.currentProcedureDetails.procedure_name;
      const nodeId = this.selectedNode.id;

      this.$emit("updateProcedureId", {
        nodeId,
        procedure_id: id,
        procedure_name: name,
        question_workflow: this.currentProcedureDetails.question_workflow,
        option: this.currentProcedureDetails.option,
      });

      // ✅ update local state เท่านั้น
      this.procedureDetails[nodeId] = {
        procedure_id: id,
        procedure_name: name,
        question_workflow: this.currentProcedureDetails.question_workflow,
        option: this.currentProcedureDetails.option,
      };
    },
    closeModal() {
      this.$emit("close-modal");
      this.validationError.procedure_name = null;
      this.validationError.question_workflow = null;
    },

    async save() {
      if (!this.selectedNode || !this.selectedNode.id) return;

      const { procedure_name, question_workflow, option } = this.currentProcedureDetails;

      // ✅ ตรวจสอบ validation
      if (!procedure_name) {
        this.validationError.procedure_name = "กรุณากรอกชื่อขั้นตอน";
        return;
      } else if (!question_workflow) {
        this.validationError.question_workflow = "กรุณากรอกคำถาม";
        return;
      } else {
        this.validationError.procedure_name = null;
        this.validationError.question_workflow = null;
      }

      // เช็คว่า procedure_name, question_workflow, และ option ตรงกับ procedure ที่มีอยู่หรือไม่
      const response = await axios.get(`${CONSTANTS.url_test}/procedures`);
      const procedures = response.data;

      const matchedProcedure = procedures.find((proc) => {
        if (proc.procedure_name !== procedure_name) return false;

        // เช็คว่าใน data มี step ที่ตรงกับ question_workflow และ option หรือไม่
        return proc.data.some(
          (step) => step.step_name === question_workflow && step.option === option
        );
      });

      if (matchedProcedure) {
        // ถ้ามีการตรงกัน, ส่ง id ของ procedure นั้นไปให้ ProcedureModalBox
        this.$emit("procedure-saved", matchedProcedure.id);

        // อัปเดต local procedureDetails ด้วย matchedProcedure.id
        this.procedureDetails[this.selectedNode.id] = {
          procedure_id: matchedProcedure.id, // ใช้ matchedProcedure.id
          procedure_name,
          question_workflow,
          option,
        };
      } else {
        // ถ้าไม่พบ, สร้าง procedure ใหม่
        const timestamp = new Date().toISOString();

        const finalStep = {
          id: "1",
          step_id: "1",
          step_name: question_workflow || "ดำเนินงานแล้วเสร็จ",
          option: option || "done",
          rules_id: this.selectedFile.id,
          start_time: timestamp,
          end_time: timestamp,
        };

        // หา procedure id ถัดไป
        let maxId = 0;
        procedures.forEach((proc) => {
          const match = proc.id?.match(/procedure_(\d+)/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxId) maxId = num;
          }
        });
        const newId = `procedure_${maxId + 1}`;

        const newProcedure = {
          id: newId, // ใช้ newId ที่สร้างขึ้น
          procedure_name: procedure_name,
          group: null,
          data: [finalStep],
        };

        // ส่ง procedure id ใหม่ไปยัง ProcedureModalBox
        this.$emit("procedure-saved", newId);

        // เพิ่ม procedure ใหม่เข้าไปในฐานข้อมูล
        await axios.post(`${CONSTANTS.url_test}/procedures`, newProcedure);

        // อัปเดต local procedureDetails ด้วย newId
        this.procedureDetails[this.selectedNode.id] = {
          procedure_id: newId, // ใช้ newId ที่สร้างขึ้น
          procedure_name,
          question_workflow,
          option,
        };
      }

      this.showSaveModal = true;

      // บันทึกข้อมูล
      this.$emit("save", this.currentProcedureDetails);
    },
    // async save() {
    //   if (!this.selectedNode || !this.selectedNode.id) return;

    //   const { procedure_name, question_workflow, option } = this.currentProcedureDetails;

    //   // ✅ ตรวจสอบ validation
    //   if (!procedure_name) {
    //     this.validationError.procedure_name = "กรุณากรอกชื่อขั้นตอน";
    //     return;
    //   } else {
    //     this.validationError.procedure_name = null;
    //   }

    //   const nodeId = this.selectedNode.id;

    //   this.$emit("update-node-detail", {
    //     nodeId,
    //     newDetail: {
    //       procedure_id: this.currentProcedureDetails.procedure_id || null,
    //       procedure_name,
    //       question_workflow,
    //       option,
    //     },
    //   });

    //   this.procedureDetails[nodeId] = {
    //     procedure_id: this.currentProcedureDetails.procedure_id || null,
    //     procedure_name,
    //     question_workflow,
    //     option,
    //   };

    //   this.showSaveModal = true;

    //   this.$emit("save", this.currentProcedureDetails);
    // },
    async loadUpdatedData() {
      const apiUrl = `${CONSTANTS.url_test}/workflows?rules_id=${this.selectedFile.id}`;
      try {
        const response = await fetch(apiUrl);
        const workflows = await response.json();

        if (workflows.length > 0) {
          const procedureWorkflow = workflows.find(
            (wf) =>
              wf.workflowType_id?.originalId === "6" &&
              wf.id?.toString() === this.selectedNode.id?.toString()
          );

          if (procedureWorkflow) {
            const updated = {
              procedure_name: procedureWorkflow.config.procedure_name,
              question_workflow: procedureWorkflow.config.question_workflow,
              option: procedureWorkflow.config.option,
            };

            // ⬇️ 1. อัปเดตใน local modal
            this.procedureDetails[this.selectedNode.id] = updated;

            // ⬇️ 2. แจ้ง parent component ให้ sync selectedNode.data.detail และ nodes
            this.$emit("update-node-detail", {
              nodeId: this.selectedNode.id,
              newDetail: updated,
            });

            // ⬇️ 3. บังคับ render ซ้ำถ้าจำเป็น
            this.procedureDetails = { ...this.procedureDetails };
            this.$forceUpdate();
          }
        }
      } catch (error) {
        console.error("Error loading updated data:", error);
      }
    },
    closeSaveModal() {
      this.showSaveModal = false;
    },
  },
  watch: {
    selectedNode: {
      immediate: true,
      deep: true,
      handler(newNode) {
        if (newNode?.data?.detail) {
          if (!this.procedureDetails[newNode.id]) {
            this.procedureDetails[newNode.id] = {
              procedure_id: newNode.data.detail.procedure_id || null,
              procedure_name: newNode.data.detail.procedure_name,
              question_workflow: newNode.data.detail.question_workflow || "",
              option: newNode.data.detail.option || "",
            };
          } else {
            Object.assign(this.procedureDetails[newNode.id], {
              procedure_name: newNode.data.detail.procedure_name,
              question_workflow: newNode.data.detail.question_workflow || "",
              option: newNode.data.detail.option || "",
            });
          }
        }
      },
    },
  },
  mounted() {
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
.modal-body {
  max-height: 400px;
  overflow-y: auto;
}

.input-field {
  width: 100%;
  padding: 10px;
  margin-top: 10px;
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

:disabled {
  background-color: var(--bs-secondary-bg);
  color: black;
  /* cursor: not-allowed; */
  opacity: 1;
}
</style>
