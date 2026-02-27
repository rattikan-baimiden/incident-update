<template>
  <div
    v-if="showSaveModal"
    class="modal fade show"
    tabindex="-1"
    style="display: block"
    aria-hidden="true"
  >
    <div
      class="modal-dialog modal-dialog-centered"
      style="max-width: 1200px; height: 400px"
    >
      <div class="modal-content" style="height: 70%">
        <div class="modal-header">
          <h5 class="modal-title">ลำดับขั้นตอนการทำงาน</h5>
          <button
            type="button"
            class="close"
            data-dismiss="modal"
            aria-label="Close"
            @click="closeModal"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
        <div class="modal-body d-flex" style="height: 70%; overflow: hidden">
          <!-- ตารางฝั่งซ้าย: แสดงเฉพาะ procedure_name ของโหนด procedure ที่ถูกเลือก -->
          <div
            class="left-section left-scroll"
            style="
              flex: 1;
              padding: 20px;
              border-right: 1px solid #ccc;
              height: 100%;
              overflow-y: auto;
              margin-left: -20px;
            "
          >
            <!-- แสดงตารางเริ่มต้นเมื่อ procedure_name ไม่มีค่า -->
            <div v-if="!procedureDetails.procedure_name">
              <table class="table table-striped table-hover" style="margin-top: -15px">
                <thead>
                  <tr>
                    <th>ลำดับ</th>
                    <th>{{ $t("step") }}</th>
                    <!-- <th>คำถาม</th>
                    <th>ประเภทคำตอบ</th>
                    <th>คำตอบ</th> -->
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colspan="5" class="text-center">
                      ไม่มีข้อมูล โปรดกรอกขั้นตอนการดำเนินการ
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <!-- แสดงข้อมูลเมื่อมี procedure_name -->
            <div v-else>
              <table class="table table-striped table-hover" style="margin-top: -15px">
                <thead>
                  <tr>
                    <th>ลำดับ</th>
                    <th>{{ $t("step") }}</th>
                    <th>ประเภทขั้นตอน</th>
                    <!-- <th>คำถาม</th>
                    <th>ประเภทคำตอบ</th>
                    <th>คำตอบ</th> -->
                  </tr>
                </thead>
                <tbody>
                  <template v-for="procedure in filteredProcedures" :key="procedure.id">
                    <!-- แสดง step สุดท้าย <tr
                      v-for="(item, index) in procedure.data"
                      :key="item.id"
                      @click="selectProcedure(procedure, item)"
                      :class="{
                        selected: selectedProcedure && selectedProcedure.id === item.id,
                      }"
                    > -->
                    <tr
                      v-for="(item, index) in procedure.data.filter(
                        (step) =>
                          !(
                            step.step_name === procedureDetails.question_workflow &&
                            step.option === procedureDetails.option
                          )
                      )"
                      :key="item.id"
                      @click="selectProcedure(procedure, item)"
                      :class="{
                        selected: selectedProcedure && selectedProcedure.id === item.id,
                      }"
                    >
                      <td>{{ index + 1 }}</td>
                      <!-- ✅ ลำดับ -->
                      <td>{{ item.step_name }}</td>
                      <td v-if="item.option == 'line'">ส่งไลน์</td>
                      <td v-else-if="item.option == 'text'">กรอกรายละเอียด</td>
                      <td v-else>-</td>
                      <!-- <td>{{ item.question }}</td>
                      <td>{{ item.answerType }}</td>
                      <td>{{ item.answers.join(", ") }}</td> -->
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>

          <!-- ส่วนฟอร์มแก้ไขข้อมูล -->
          <div
            class="right-section"
            style="
              flex: 0.5;
              height: 100%;
              padding: 10px;
              margin-left: 10px;
              margin-right: -10px;
              display: flex;
              flex-direction: column;
            "
          >
            <!-- ส่วนบน (ฟอร์ม) -->
            <div class="scrollRight" style="flex: 1; overflow-y: auto">
              <div>
                <label for="step_name">{{ $t("step") }}</label>
                <input
                  :disabled="!hasEditPermission"
                  v-model="procedureList.step_name"
                  type="text"
                  id="step_name"
                  placeholder="กรุณากรอกชื่อลำดับขั้นตอน"
                  class="input-field"
                />
                <div
                  v-if="validationError.step_name"
                  style="
                    color: red;
                    font-size: 14px;
                    margin-top: -3px;
                    margin-bottom: 7px;
                  "
                >
                  * {{ validationError.step_name }}
                </div>
              </div>

              <div>
                <label for="step_name" style="margin-bottom: 5px">ประเภทขั้นตอน</label>
                <select
                  :disabled="!hasEditPermission"
                  v-model="procedureList.option"
                  class="input-field"
                >
                  <!-- <option value="email">ส่งอีเมล์</option> -->
                  <option disabled value="">กรุณาเลือกประเภทขั้นตอน</option>
                  <option value="line">ส่งไลน์</option>
                  <option selected value="text">กรอกรายละเอียด</option>
                  <!-- <option value="capture">จับภาพ (Capture)</option> -->
                  <!-- <option value="captureAndLine">จับภาพและส่งไลน์</option> -->
                </select>
              </div>

              <div v-if="procedureList.option === 'line'">
                <label class="form-label">ผู้รับ</label>
                <div class="group-select">
                  <select
                    :disabled="!hasEditPermission"
                    class="form-select"
                    v-model="procedureList.line_group_id"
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
                </div>
                <div
                  v-if="validationError.line_group_id"
                  style="
                    color: red;
                    font-size: 14px;
                    margin-top: -3px;
                    margin-bottom: 7px;
                  "
                >
                  * {{ validationError.line_group_id }}
                </div>
              </div>

              <!-- <div v-if="procedureList.document">
                <label for="dispatchType_id">กลุ่ม</label>
                <div class="custom-select">
                  <input
                    v-model="selectedDispatchTypeName"
                    @focus="showDropdown = true"
                    @blur="hideDropdown"
                    type="text"
                    placeholder="กรุณาเลือกกลุ่มผู้รับ"
                    class="input-field"
                    style="width: 100%"
                  />
                  <div v-if="showDropdown" class="dropdown">
                    <div
                      v-for="dispatch in filteredRecipients"
                      :key="dispatch.id"
                      class="dispatch-item"
                    >
                      <font-awesome-icon
                        :icon="dispatch.isOpen ? 'fa-caret-down' : 'fa-caret-right'"
                        @click.stop="toggleList(dispatch)"
                        style="margin-left: 10px; margin-right: 10px"
                      />
                      <span>{{ dispatch.name }}</span>
                      <div v-if="dispatch.isOpen" class="sub-list">
                        <div
                          v-for="item in dispatch.list"
                          :key="item.id"
                          class="sub-list-item"
                          @click="selectRecipient(item, dispatch)"
                        >
                          {{ item.name }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div> -->

              <!-- <div>
                <label for="question">คำถาม</label>
                <input
                  v-model="procedureList.question"
                  type="text"
                  id="question"
                  placeholder="กรุณากรอกคำถาม"
                  class="input-field"
                />
              </div>

              <div>
                <label for="answerType">ประเภทคำตอบ</label>
                <select v-model="procedureList.answerType" class="input-field">
                  <option value="text">ช่องกรอกข้อความ</option>
                  <option value="radio">ปุ่มเลือก (Radio)</option>
                  <option value="checkbox">ช่องเลือก (Checkbox)</option>
                </select>
              </div>

              <div v-if="procedureList.answerType !== 'text'">
                <div
                  v-for="(answer, index) in procedureList.answers"
                  :key="index"
                  class="answer-item"
                >
                  <input
                    v-model="procedureList.answers[index]"
                    type="text"
                    placeholder="กรุณากรอกคำตอบ"
                    class="input-field"
                  />
                  <button
                    @click="removeAnswer(index)"
                    class="remove-btn"
                    style="margin-left: 3px"
                  >
                    ลบ
                  </button>
                </div>

                <button
                  @click="addAnswer"
                  class="btn btn-success btn-sm"
                  style="
                    width: 30%;
                    background-color: #28a745;
                    color: white;
                    border: none;
                    margin-bottom: 10px;
                  "
                >
                  + เพิ่มคำตอบ
                </button>
              </div> -->
            </div>

            <div class="modal-footer" style="margin-top: auto" v-if="hasEditPermission">
              <!-- <button
                type="button"
                class="btn btn-secondary"
                @click="closeModal"
                style="
                  border-radius: 15px;
                  width: 20%;
                  background-color: #6c757d;
                  color: white;
                  border: none;
                "
              >
                ปิด
              </button> -->

              <!-- <button
                v-if="!isEditing"
                type="button"
                class="btn btn-primary"
                @click="addProcedure"
                style="
                  border-radius: 15px;
                  width: 20%;
                  margin-right: -90px;
                  background-color: #007bff;
                  color: white;
                  border: none;
                "
              >
                เพิ่ม
              </button> -->

              <button
                v-if="!isEditing"
                type="button"
                @click="save"
                class="btn btn-success"
                style="
                  border-radius: 5px;
                  width: 25%;
                  background-color: #198754;
                  color: white;
                  border: none;
                  margin-left: auto;
                "
              >
                บันทึก
              </button>

              <button
                v-if="isEditing"
                type="button"
                class="btn btn-warning"
                @click="update"
                style="
                  border-radius: 5px;
                  width: 20%;
                  margin-left: 190px;
                  background-color: #fd7e14;
                  color: white;
                  border: none;
                "
              >
                แก้ไข
              </button>

              <button
                v-if="isEditing"
                type="button"
                class="btn btn-danger"
                @click="deleteSelectedProcedure"
                style="
                  border-radius: 5px;
                  width: 20%;
                  background-color: #dc3545;
                  color: white;
                  border: none;
                "
              >
                ลบ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { CONSTANTS } from "@/constants";
import Swal from "sweetalert2";

export default {
  name: "ProcedureModalBox",
  props: {
    showSaveModal: { type: Boolean, required: true },
    procedureDetails: { type: Object, required: true },
    selectedFile: { type: Object, required: true },
    procedureId: String,
  },
  data() {
    return {
      procedureList: {
        rules_id: this.selectedFile ? this.selectedFile.id : null,
        step_id: "",
        procedure_name: "",
        step_name: "",
        dispatchType_id: null,
        question: "",
        answerType: "text",
        answers: [],
        option: "text",
        line_group_id: "",
      },
      proceduresCollection: [],
      savedProcedures: [],
      selectedProcedure: null,
      isEditing: false,
      dispatchType_id: [],
      selectedDispatchTypeName: "",
      showDropdown: false,
      searchTerm: "",
      selectedProcedureParent: null,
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
    filteredRecipients() {
      const search = this.searchTerm.toLowerCase();
      return this.dispatchType_id.filter((dispatch) => {
        const matchDispatchName =
          dispatch.name && dispatch.name.toLowerCase().includes(search);
        const matchSubList =
          Array.isArray(dispatch.list) &&
          dispatch.list.some(
            (item) => item.name && item.name.toLowerCase().includes(search)
          );
        return matchDispatchName || matchSubList;
      });
    },
    filteredProcedures() {
      const { procedure_name, question_workflow, option } = this.procedureDetails;

      // ต้องมีครบถึงจะกรองได้
      if (!procedure_name || !question_workflow || !option) return [];

      return this.savedProcedures.filter((proc) => {
        // ตรวจสอบชื่อขั้นตอนหลัก
        if (proc.procedure_name !== procedure_name) return false;

        // ต้องมี data และต้องมี step สุดท้าย
        if (!Array.isArray(proc.data) || proc.data.length === 0) return false;

        const lastStep = proc.data[proc.data.length - 1];

        // ตรวจสอบว่าชื่อและ option ตรงกัน
        return (
          lastStep &&
          lastStep.step_name === question_workflow &&
          lastStep.option === option
        );
      });
    },
  },
  watch: {
    savedProcedures(newList) {
      // ตรวจสอบกรณีที่ไม่มี step ย่อยเลย แต่มี final step (จาก closeModal)
      const matched = newList.find((proc) => {
        if (proc.procedure_name !== this.procedureDetails.procedure_name) return false;
        const lastStep = proc.data?.[proc.data.length - 1];
        return (
          lastStep?.step_name === this.procedureDetails.question_workflow &&
          lastStep?.option === this.procedureDetails.option
        );
      });
      if (matched) {
        this.$emit("procedure-saved", matched.id);
      }
    },
    procedureDetails: {
      immediate: true,
      deep: true,
      handler(newVal) {
        this.procedureList.procedure_name = newVal?.procedure_name || "";
      },
    },
  },
  methods: {
    async fetchGroupList() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/group_line`);
        this.groupList = response.data;
        console.log("this.groupList", this.groupList);
      } catch (error) {
        console.error("ไม่สามารถโหลดข้อมูลกลุ่มไลน์:", error);
      }
    },
    async checkIfProcedureExists() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/procedures`);
        const procedures = response.data;

        const finalStepName =
          this.procedureDetails?.question_workflow || "ดำเนินงานแล้วเสร็จ";
        const finalStepOption = this.procedureDetails?.option || "done";

        const matched = procedures.find((proc) => {
          if (proc.procedure_name !== this.procedureDetails?.procedure_name) return false;

          const lastStep = proc.data?.[proc.data.length - 1];
          return (
            lastStep &&
            lastStep.step_name === finalStepName &&
            lastStep.option === finalStepOption
          );
        });

        if (matched) {
          console.log("matched.id", matched.id);
          this.$emit("procedure-saved", matched.id);
        }
      } catch (error) {
        console.error("Error checking existing procedure:", error);
      }
    },
    reindexSteps(steps) {
      return steps.map((step, index) => ({
        ...step,
        id: (index + 1).toString(),
        step_id: (index + 1).toString(),
      }));
    },
    async deleteSelectedProcedure() {
      if (!this.selectedProcedure || !this.selectedProcedureParent) return;
      const { id: procedureId } = this.selectedProcedureParent;
      const { id: itemId } = this.selectedProcedure;
      try {
        await axios.delete(
          `${CONSTANTS.url_test}/procedures/${procedureId}/data/${itemId}`
        );
        const updatedSteps = this.selectedProcedureParent.data.filter(
          (step) => step.id !== itemId
        );
        const reindexedSteps = this.reindexSteps(updatedSteps);
        await axios.patch(`${CONSTANTS.url_test}/procedures/${procedureId}`, {
          ...this.selectedProcedureParent,
          data: reindexedSteps,
        });
        this.savedProcedures = this.savedProcedures.map((procedure) => {
          if (procedure.id === procedureId) {
            return { ...procedure, data: reindexedSteps };
          }
          return procedure;
        });
        this.selectedProcedure = null;
        this.selectedProcedureParent = null;
        this.resetForm();
      } catch (error) {
        console.error("Error deleting procedure step:", error.message);
        Swal.fire({
          icon: "error",
          title: "ไม่สามารถลบขั้นตอนได้",
          showConfirmButton: false,
          timer: 2000,
        });
      }
    },
    async closeModal() {
      // ถ้ายังไม่มี procedure_id → สร้าง procedure ว่างที่มี final step เท่านั้น
      // const isNewCombo = !this.savedProcedures.some((p) => {
      //   if (p.procedure_name !== this.procedureDetails.procedure_name) return false;
      //   const lastStep = p.data?.[p.data.length - 1];
      //   return (
      //     lastStep?.step_name === this.procedureDetails.question_workflow &&
      //     lastStep?.option === this.procedureDetails.option
      //   );
      // });

      // if (isNewCombo && this.procedureDetails.procedure_name) {
      //   const timestamp = new Date().toISOString();
      //   const finalStep = {
      //     id: "1",
      //     step_id: "1",
      //     step_name: this.procedureDetails.question_workflow || "ดำเนินงานแล้วเสร็จ",
      //     option: this.procedureDetails.option || "done",
      //     rules_id: this.procedureList.rules_id?.toString(),
      //     start_time: timestamp,
      //     end_time: timestamp,
      //   };

      //   // หา procedure id ถัดไป
      //   const response = await axios.get(`${CONSTANTS.url_test}/procedures`);
      //   let maxId = 0;
      //   response.data.forEach((proc) => {
      //     const match = proc.id?.match(/procedure_(\d+)/);
      //     if (match) {
      //       const num = parseInt(match[1], 10);
      //       if (num > maxId) maxId = num;
      //     }
      //   });
      //   const newId = `procedure_${maxId + 1}`;

      //   const newProcedure = {
      //     id: newId,
      //     procedure_name: this.procedureDetails.procedure_name,
      //     group: this.selectedDispatchTypeName || "",
      //     data: [finalStep],
      //   };

      //   const res = await axios.post(`${CONSTANTS.url_test}/procedures`, newProcedure);
      //   if (res.status === 200 || res.status === 201) {
      //     this.$emit("procedure-saved", newId); // ✅ ส่ง procedure_id กลับทันที
      //     this.fetchSavedProcedures();
      //   }
      // }

      this.$emit("close-save-modal");
      this.fetchSavedProcedures();
      // this.resetForm();
    },
    selectProcedure(procedure, item) {
      if (this.selectedProcedure && this.selectedProcedure.id === item.id) {
        this.resetForm();
        this.selectedProcedure = null;
      } else {
        this.procedureList = {
          ...this.procedureList,
          procedure_name: item.procedure_name || "",
          step_name: item.step_name || "",
          document: item.document || "",
          line_group_id: item.line_group_id || "",
          question: item.question || "",
          answerType: item.answerType || "text",
          answers: item.answers || [],
          rules_id: item.details?.rules_id || null,
          step_id: item.step_id || "",
          option: item.option || "text",
        };
        this.selectedProcedure = item;
        this.selectedProcedureParent = procedure;
        this.isEditing = true;
      }
    },
    async update() {
      if (!this.selectedProcedure || !this.selectedProcedureParent) {
        Swal.fire({
          icon: "warning",
          title: `กรุณาเลือกขั้นตอนที่ต้องการแก้ไข`,
          showConfirmButton: false,
          timer: 2000,
        });
        return;
      }

      if (!this.procedureList.step_name) {
        this.validationError.step_name = "กรุณากรอกชื่อลำดับขั้นตอน";
        return;
      } else if (
        this.procedureList.option === "line" &&
        !this.procedureList.line_group_id
      ) {
        this.validationError.line_group_id = "กรุณาเลือกผู้รับ";
        return;
      } else {
        this.validationError.step_name = null;
      }

      const procedureId = this.selectedProcedureParent.id;
      const itemId = this.selectedProcedure.id;
      const updatedStep = {
        id: this.selectedProcedure.id,
        rules_id: this.selectedProcedure.rules_id,
        step_id: this.procedureList.step_id,
        title: this.procedureList.title,
        line_group_id: this.procedureList.line_group_id,
        procedure_name: this.procedureList.procedure_name,
        step_name: this.procedureList.step_name,
        document: this.procedureList.document,
        question: this.procedureList.question,
        answerType: this.procedureList.answerType,
        answers: this.procedureList.answers,
        option: this.procedureList.option,
        start_time: this.procedureList.start_time,
        end_time: this.procedureList.end_time,
      };
      try {
        const response = await axios.patch(
          `${CONSTANTS.url_test}/procedures/${procedureId}/data/${itemId}`,
          updatedStep
        );
        if (response.status === 200) {
          const updatedProcedures = this.savedProcedures.map((procedure) => {
            if (procedure.id === procedureId) {
              return {
                ...procedure,
                data: procedure.data.map((step) =>
                  step.id === itemId ? updatedStep : step
                ),
              };
            }
            return procedure;
          });
          this.savedProcedures = updatedProcedures;
          this.resetForm();
        }
      } catch (error) {
        console.error("Error updating procedure step:", error);
        Swal.fire({
          icon: "warning",
          title: `บันทึกข้อมูลไม่สำเร็จ`,
          showConfirmButton: false,
          timer: 2000,
        });
      }
    },
    async save() {
      if (!this.procedureList.step_name) {
        this.validationError.step_name = "กรุณากรอกชื่อลำดับขั้นตอน";
        return;
      } else if (
        this.procedureList.option === "line" &&
        !this.procedureList.line_group_id
      ) {
        this.validationError.line_group_id = "กรุณาเลือกผู้รับ";
        return;
      } else {
        this.validationError.step_name = null;
      }

      try {
        const timestamp = new Date().toISOString();

        // Step data setup
        const newStep = {
          id: "",
          rules_id: this.procedureList.rules_id.toString(),
          step_id: "",
          title: "",
          step_name: this.procedureList.step_name,
          document: this.procedureList.document,
          line_group_id: this.procedureList.line_group_id,
          question: this.procedureList.question,
          answerType: this.procedureList.answerType,
          answers: [...this.procedureList.answers],
          option: this.procedureList.option,
          start_time: timestamp,
          end_time: timestamp,
        };

        const finalStepName =
          this.procedureDetails.question_workflow || "ดำเนินงานแล้วเสร็จ";
        const finalStepOption = this.procedureDetails.option || "done";

        const finalStep = {
          id: "",
          step_id: "",
          step_name: finalStepName,
          option: finalStepOption,
          rules_id: this.procedureList.rules_id?.toString(),
          question: "",
          answerType: "",
          answers: [],
          start_time: timestamp,
          end_time: timestamp,
        };

        // Fetch the procedure directly by its ID
        const procedureId = this.procedureId; // Assuming procedure_id is passed in procedureList

        const response = await axios.get(
          `${CONSTANTS.url_test}/procedures/${procedureId}`
        );
        const matchedProcedure = response.data; // This directly fetches the procedure

        if (matchedProcedure) {
          let existingData = matchedProcedure.data || [];

          const maxStepId =
            existingData.length > 0
              ? Math.max(...existingData.map((d) => Number(d.step_id || "0")))
              : 0;

          newStep.step_id = (maxStepId + 1).toString();
          newStep.id = (maxStepId + 1).toString();

          // Remove the previous final step if it exists
          existingData = existingData.filter((step) => {
            return !(step.step_name === finalStepName && step.option === finalStepOption);
          });

          // Add the new step and final step
          let steps = [...existingData, newStep, finalStep];
          const reindexedSteps = this.reindexSteps(steps);

          // Update the procedure with the new steps
          const updatedProcedure = { ...matchedProcedure, data: reindexedSteps };
          await axios.patch(
            `${CONSTANTS.url_test}/procedures/${matchedProcedure.id}`,
            updatedProcedure
          );
          console.log("Updated procedure ID:", matchedProcedure.id);
          this.fetchSavedProcedures();
        } else {
          console.log("Procedure not found, no new procedure created.");
        }

        this.resetForm();
      } catch (error) {
        console.error("Error adding procedure:", error);
        Swal.fire({
          icon: "warning",
          title: `บันทึกข้อมูลไม่สำเร็จ`,
          showConfirmButton: false,
          timer: 2000,
        });
      }
    },
    async fetchSavedProcedures() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/procedures`);
        if (response.status === 200) {
          this.savedProcedures = response.data;
        }
      } catch (error) {
        console.error("Error fetching saved procedures:", error);
      }
    },
    resetForm() {
      this.procedureList = {
        procedure_name: this.procedureDetails.procedure_name || "",
        step_name: "",
        question: "",
        answerType: "text",
        answers: [],
        rules_id: this.selectedFile ? this.selectedFile.id : null,
        step_id: "",
        option: "text",
        line_group_id: "",
      };
      this.isEditing = false;
      this.selectedProcedure = null;
      this.selectedProcedureParent = null;
    },
    async fetchProcedures() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/procedures/`);
        this.savedProcedures = response.data;
      } catch (error) {
        console.error("Error fetching procedures:", error);
      }
    },
  },
  mounted() {
    console.log("👉 procedure ID in ProcedureModalBox:", this.procedureId);
    this.fetchGroupList();
    this.checkIfProcedureExists();
    this.fetchSavedProcedures();
    this.fetchProcedures();
    fetch(`${CONSTANTS.url_test}/workflow_type/`)
      .then((res) => res.json())
      .then((data) => {
        if (data[4]?.dispatch_type) {
          this.dispatchType_id = data[4].dispatch_type.map((d) => ({
            ...d,
            isOpen: false,
          }));
        }
      })
      .catch((err) => console.error("Error fetching dispatchType_id:", err));

    const urlParams = new URLSearchParams(window.location.search);
    const permission = urlParams.get("permission");
    if (permission) localStorage.setItem("permission", permission);
    const storedPermission = localStorage.getItem("permission");
    this.userPermissions = storedPermission?.split(",").map(Number) || [];
  },
};
</script>

<style scoped>
.answer-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.input-field {
  flex: 1;
  padding: 8px;
  margin-right: 10px;
}

.remove-btn {
  background-color: red;
  color: white;
  border: none;
  font-size: 14px;
  cursor: pointer;
  padding: 0 10px;
  height: 36px;
  line-height: 1;
  border-radius: 4px;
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
  width: 100%;
  overflow-y: auto;
  z-index: 10;
  /* box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); */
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

.table-striped tbody tr:nth-child(odd) {
  background-color: #f2f2f2;
  /* สีพื้นหลังแถวคี่ */
}

table tbody tr:hover {
  cursor: pointer;
  /* เมื่อเอาเมาส์ไปวางจะเปลี่ยนเป็นมือ */
}

.table-striped tbody tr:nth-child(even) {
  background-color: #ffffff;
  /* สีพื้นหลังแถวคู่ */
}

.right-section {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.input-field {
  width: 100%;
  padding: 8px;
  margin: 5px 0;
  border: 1px solid #ccc;
  border-radius: 5px;
}

.left-scroll {
  overflow-y: auto;
  height: 100%;
  scrollbar-width: thin;
  scrollbar-color: #888 #f1f1f1;
}

.left-scroll::-webkit-scrollbar {
  width: 8px;
}

.left-scroll::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.left-scroll::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}

.left-scroll::-webkit-scrollbar-thumb:hover {
  background-color: #555;
}

/* 📌 Sticky table header */
.left-scroll table thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background-color: white;
  /* หรือสีพื้นหลังของคุณ */
}

.left-scroll table thead th {
  position: sticky;
  top: -15px;
}

:disabled {
  background-color: var(--bs-secondary-bg);
  color: black;
  /* cursor: not-allowed; */
  opacity: 1;
}
</style>
