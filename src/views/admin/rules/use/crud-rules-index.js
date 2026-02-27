import UserWorkflow from "@/views/admin/rules/Workflow.vue";
import UserProperties from "@/views/admin/rules/Properties.vue";
import WatchlistIndex from "@/views/admin/rules/Watchlist.vue";
import { CONSTANTS } from "@/constants";
import Swal from "sweetalert2";
import axios from "axios";

export default {
  name: "RulesIndex",
  components: {
    UserWorkflow,
    UserProperties,
    WatchlistIndex,
  },
  data() {
    return {
      showCopyFolderModal: false,
      copyFromProvinceId: null,
      selectedRulesToCopyInFolder: [],
      copyFolderOptions: [],
      copyFolderName: "",
      allDistrictOptions: [],
      selectedTargetDistrictId: null,

      copiedFolder: null,
      copiedFolderRules: [],
      copiedFolderOptions: [],

      showCopyDistrictModal: false,
      copyFromDistrict: null,
      selectedRulesToCopy: [],

      copyOptions: [],
      copiedFiles: [],
      copiedFile: null,

      copyFolderFormSubmitted: false,

      allowedDistrictIds: [],
      showFolderModal: false,
      showFileModal: false,
      newFolderName: "",
      newFileName: "",
      selectedFile: null,
      selectedDistrictId: null,
      selectedProvinceId: null,
      selectedDistrictName: null,
      selectedDistrictCamera: null,
      selectedMenu: null,
      showWorkFlowSection: false,
      showTriggerSection: false,
      showProcedureSection: false,
      showPropertiesSection: false,
      showWatchlistSection: false,
      folders: [],
      searchQuery: "",
      showEditFolderModal: false,
      folderToEdit: null,
      hasFolderNameError: false,
      hasFileNameError: false,
      hasWorkflowSelectionError: false,

      allWorkflows: [], // 🔹 เก็บ workflow ทั้งหมด
      selectedWorkflowId: null,
      workflowOption: "new",

      userPermissions: [],

      hasSelectedOnce: false,
      draggedFile: null,
    };
  },
  computed: {
    areAllRulesSelectedInFolder() {
      if (!this.copyFromDistrict?.rules?.length) return false;
      return (
        this.copyFromDistrict.rules.length === this.selectedRulesToCopyInFolder.length
      );
    },
    hasEditPermission() {
      return this.userPermissions.includes(77); // สามารถแก้ไขได้
    },
    isReadOnlyPermission() {
      return this.userPermissions.includes(76) && !this.hasEditPermission; // อ่านได้อย่างเดียว
    },
    filteredFolders() {
      const SPECIAL_FOLDER_TEST_ID = "688097898e1f5cc6717509ed"; // ทดสอบระบบ
      const SPECIAL_FOLDER_ALL_AREAS_ID = "692d03ec555b6160966420a3"; // ปฏิบัติการทุกพื้นที่

      if (!this.searchQuery.trim()) {
        return this.folders.slice().sort((a, b) => {
          const aId = String(a.province_id);
          const bId = String(b.province_id);
          
          // "ทดสอบระบบ" อยู่สุดท้าย
          if (aId === SPECIAL_FOLDER_TEST_ID) return 1;
          if (bId === SPECIAL_FOLDER_TEST_ID) return -1;
          
          // "ปฏิบัติการทุกพื้นที่" อยู่ก่อน "ทดสอบระบบ" แต่หลังโฟลเดอร์อื่นๆ
          if (aId === SPECIAL_FOLDER_ALL_AREAS_ID) return 1;
          if (bId === SPECIAL_FOLDER_ALL_AREAS_ID) return -1;
          
          // โฟลเดอร์อื่นๆ เรียงตามชื่อ
          return a.province_name.localeCompare(b.province_name, "th");
        });
      }

      const query = this.searchQuery.toLowerCase();

      return this.folders
        .map((province) => {
          const matchedDistricts = province.districts
            .map((district) => {
              const matchedRules = district.rules.filter(
                (rule) =>
                  rule.name.toLowerCase().includes(query) ||
                  rule.id?.toString().includes(query)
              );

              const districtNameMatches = district.district_name.toLowerCase().includes(query);
              const hasMatchedRules = matchedRules.length > 0;

              if (districtNameMatches || hasMatchedRules) {
                return {
                  ...district,
                  // ถ้า district_name ตรงกับ query ให้แสดง rules ทั้งหมด
                  // ถ้าไม่ตรง แต่มี matchedRules ให้แสดงแค่ matchedRules
                  rules: districtNameMatches ? district.rules : matchedRules,
                  // เมื่อค้นหาเป็นชื่อปฏิบัติการหรือ ID และพบ matchedRules ให้เปิด district อัตโนมัติเพื่อให้เห็นผลลัพธ์
                  // แต่ถ้า district_name ตรงกับ query ก็ให้ใช้ค่า open จาก district เดิม (เพื่อให้สามารถปิด/เปิดได้ตามปกติ)
                  open: hasMatchedRules ? true : district.open,
                };
              }

              return null;
            })
            .filter((d) => d !== null);

          if (
            province.province_name.toLowerCase().includes(query) ||
            matchedDistricts.length > 0
          ) {
            return {
              ...province,
              districts: matchedDistricts,
              // เมื่อมีการค้นหาและพบ matchedDistricts ให้เปิด province อัตโนมัติเพื่อให้เห็นผลลัพธ์
              // แต่ถ้า province ถูกปิดโดยผู้ใช้แล้ว (open = false) ก็ให้เปิดอัตโนมัติเมื่อมีการค้นหา
              open: matchedDistricts.length > 0 ? true : province.open,
            };
          }

          return null;
        })
        .filter((p) => p !== null)
        .sort((a, b) => {
          const SPECIAL_FOLDER_TEST_ID = "688097898e1f5cc6717509ed"; // ทดสอบระบบ
          const SPECIAL_FOLDER_ALL_AREAS_ID = "692d03ec555b6160966420a3"; // ปฏิบัติการทุกพื้นที่
          
          const aId = String(a.province_id);
          const bId = String(b.province_id);
          
          // "ทดสอบระบบ" อยู่สุดท้าย
          if (aId === SPECIAL_FOLDER_TEST_ID) return 1;
          if (bId === SPECIAL_FOLDER_TEST_ID) return -1;
          
          // "ปฏิบัติการทุกพื้นที่" อยู่ก่อน "ทดสอบระบบ" แต่หลังโฟลเดอร์อื่นๆ
          if (aId === SPECIAL_FOLDER_ALL_AREAS_ID) return 1;
          if (bId === SPECIAL_FOLDER_ALL_AREAS_ID) return -1;
          
          // โฟลเดอร์อื่นๆ เรียงตามชื่อ
          return a.province_name.localeCompare(b.province_name, "th");
        });
    },
  },

  methods: {
    closeCopyFolderModal() {
      this.showCopyFolderModal = false;
      this.copyFolderFormSubmitted = false;
      this.copyFolderName = "";
      this.selectedTargetDistrictId = "";
      this.selectedRulesToCopyInFolder = [];
      this.copyFolderOptions = [];
    },
    async openCopyFolderModal(district, provinceId) {
      if (!district.rules || district.rules.length === 0) {
        Swal.fire({
          position: "top-end",
          icon: "warning",
          title: "ไม่สามารถคัดลอกได้",
          text: "ไม่มีปฏิบัติการในโฟลเดอร์นี้",
          showConfirmButton: false,
          timer: 1500,
        });
        return;
      }

      this.copyFromDistrict = district;
      this.copyFromProvinceId = provinceId;
      this.selectedRulesToCopyInFolder = [];
      this.copyFolderOptions = [];
      this.copyFolderName = district.district_name + " (สำเนา)";
      this.selectedTargetDistrictId = null;

      // ✅ แสดงโมดาลทันที
      this.showCopyFolderModal = true;

      // 🔄 แล้วค่อยโหลดข้อมูลแบบ async
      try {
        const res = await fetch(`${CONSTANTS.url_test}/cameras`);
        const data = await res.json();

        // provinceName -> { name, districts: Map<districtId, {id, name}> }
        const grouped = data.reduce((acc, cam) => {
          const provinceName = cam?.districts_id?.province_id?.name_th;
          const districtId   = cam?.districts_id?._id;
          const districtName = cam?.districts_id?.name_th;

          if (!provinceName || !districtId || !districtName) return acc; // ข้ามถ้าข้อมูลไม่ครบ

          if (!acc.has(provinceName)) {
            acc.set(provinceName, { 
              name: provinceName, 
              districts: new Map() 
            });
          }

          const provinceEntry = acc.get(provinceName);
          // กันซ้ำอำเภอด้วย districtId
          if (!provinceEntry.districts.has(districtId)) {
            provinceEntry.districts.set(districtId, { id: districtId, name: districtName });
          }
          return acc;
        }, new Map());

        const allowed = new Set((this.allowedDistrictIds || []).map(String));

        // กรองเฉพาะอำเภอที่มีสิทธิ์
        this.allDistrictOptions = Array.from(grouped.values())
          .map(p => {
            const districts = Array.from(p.districts.values())
              .filter(d => allowed.has(String(d.id)))                 // << กรองด้วยสิทธิ์
              .sort((a, b) => a.name.localeCompare(b.name, 'th'));
            return { name: p.name, districts };
          })
          .filter(p => p.districts.length > 0)                         // << ตัดจังหวัดที่ไม่มีอำเภอที่เข้าถึงได้
          .sort((a, b) => a.name.localeCompare(b.name, 'th'));

      } catch (err) {
        console.error("โหลดข้อมูลจังหวัด/อำเภอล้มเหลว:", err);
      }
    },

    toggleSelectAllRules(event) {
      const isChecked = event.target.checked;
      if (isChecked) {
        this.selectedRulesToCopyInFolder = [...this.copyFromDistrict.rules];
      } else {
        this.selectedRulesToCopyInFolder = [];
      }
    },
    openCopyDistrictModal(district) {
      this.copyFromDistrict = district;
      this.selectedRulesToCopy = [];
      this.copyOptions = [];
      this.showCopyDistrictModal = true;
    },

    toggleCopyAll(event, isFolder = false) {
      const allOptions = ["properties", "workflow", "watchlist"];
      if (event.target.checked) {
        if (isFolder) {
          this.copyFolderOptions = [...allOptions];
        } else {
          this.copyOptions = [...allOptions];
        }
      } else {
        if (isFolder) {
          this.copyFolderOptions = [];
        } else {
          this.copyOptions = [];
        }
      }
    },

    async confirmCopyFolder() {
      this.copyFolderFormSubmitted = true;

      const missingName = !this.copyFolderName.trim();
      const missingDistrict = !this.selectedTargetDistrictId;
      const missingRules = this.selectedRulesToCopyInFolder.length === 0;
      const missingOptions = this.copyFolderOptions.length === 0;

      if (missingName || missingDistrict || missingRules || missingOptions) {
        return; // ทำให้ v-if ใน template แสดงคำเตือนทันที
      }

      // ถ้าข้อมูลครบ
      this.copiedFolder = {
        folderName: this.copyFolderName,
        districtId: this.selectedTargetDistrictId,
      };
      this.copiedFolderRules = [...this.selectedRulesToCopyInFolder];
      this.copiedFolderOptions = [...this.copyFolderOptions];

      Swal.fire({
        position: "top-end",
        icon: "success",
        title: "คัดลอกเรียบร้อย",
        showConfirmButton: false,
        timer: 1500,
      });
      this.showCopyFolderModal = false;
    },

    async confirmCopyDistrict() {
      if (!this.selectedRulesToCopy.length || !this.copyOptions.length) {
        Swal.fire("กรุณาเลือกไฟล์และประเภทข้อมูล", "", "warning");
        return;
      }

      this.copiedFiles = this.selectedRulesToCopy.map((rule) => ({
        ...rule,
        district_id: this.copyFromDistrict?.district_id || null,
        includeWorkflow:
          this.copyOptions.includes("workflow") || this.copyOptions.includes("all"),
        includeWatchlist:
          this.copyOptions.includes("watchlist") || this.copyOptions.includes("all"),
        includeProperties:
          this.copyOptions.includes("properties") || this.copyOptions.includes("all"),
      }));

      Swal.fire("คัดลอกสำเร็จ", "", "success");
      this.showCopyDistrictModal = false;
      await this.refreshData();
    },

    async copyFile(file) {
      try {
        this.copiedFile = {
          ...file,
          district_id: this.copyFromDistrict?.district_id || null,
          includeWorkflow:
            this.copyOptions.includes("workflow") || this.copyOptions.includes("all"),
          includeWatchlist:
            this.copyOptions.includes("watchlist") || this.copyOptions.includes("all"),
          includeProperties:
            this.copyOptions.includes("properties") || this.copyOptions.includes("all"),
        };
        console.log("📋 คัดลอกไฟล์:", this.copiedFile.workflow_id);
      } catch (err) {
        console.error("❌ คัดลอก workflow ล้มเหลว:", err);
      }
    },

    async pasteCopiedFolderToProvince(targetProvinceId) {
      if (!this.copiedFolder || !this.copiedFolderRules.length) return;

      // ตรวจสอบสิทธิ์สำหรับโฟลเดอร์พิเศษ
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      if (SPECIAL_FOLDER_IDS.includes(String(targetProvinceId))) {
        if (!this.hasEditPermission) {
          Swal.fire({
            icon: "warning",
            title: "ไม่มีสิทธิ์แก้ไข",
            text: "คุณต้องมีสิทธิ์แก้ไข (permission=77) เพื่อดำเนินการนี้",
            showConfirmButton: true,
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }
      }

      try {
        const newRuleIds = []; // เก็บ rule ที่ถูกสร้าง เพื่อ PATCH ต่อ

        // 🟢 2. คัดลอก rule ทั้งหมดไปยัง district ปลายทาง
        for (const rule of this.copiedFolderRules) {
          this.copiedFile = {
            ...rule,
            district_id: this.copyFromDistrict?.district_id || null,
            includeWorkflow:
              this.copiedFolderOptions.includes("workflow") ||
              this.copiedFolderOptions.includes("all"),
            includeWatchlist:
              this.copiedFolderOptions.includes("watchlist") ||
              this.copiedFolderOptions.includes("all"),
            includeProperties:
              this.copiedFolderOptions.includes("properties") ||
              this.copiedFolderOptions.includes("all"),
          };

          // 👉 คัดลอกไฟล์ และดึง rule_id ที่ได้กลับมา
          const newRuleId = await this.pasteFileToDistrict(
            this.copiedFolder.districtId,
            targetProvinceId
          );
          console.log("ข้อมูลส่งกลับจากคัดลอก:", newRuleId);

          if (newRuleId) newRuleIds.push(newRuleId);
        }

        // 🟢 3. PATCH ผูก folder_district ใหม่
        const createdDistricts = await axios.patch(
          `${CONSTANTS.url_test}/folder_provinces/${targetProvinceId}/folder_districts`,
          {
            district_name: this.copiedFolder.folderName, // ใช้เป็นชื่อ folder แทน
            district_id: this.copiedFolder.districtId,
          },
          {
            headers: { "Content-Type": "application/json" },
          }
        );

        console.log("this.copiedFolder.districtId", this.copiedFolder.districtId);

        const createdDistrictsData = createdDistricts.data.data;
        const folderDistricts = createdDistrictsData.folder_districts || [];

        if (!folderDistricts.length) {
          console.warn("⚠️ ไม่พบ folder_districts ใน province:", createdDistrictsData);
        } else {
          // ดึงตัวสุดท้าย
          const lastDistrict = folderDistricts[folderDistricts.length - 1];

          // district_id ตรงกับที่เพิ่งส่งหรือไม่
          if (String(lastDistrict.district_id) === String(this.copiedFolder.districtId)) {
            console.log("📂 โฟลเดอร์ใหม่ถูกสร้าง:", lastDistrict._id);
            for (const ruleId of newRuleIds) {
              await axios.patch(
                `${CONSTANTS.url_test}/folder_provinces/${targetProvinceId}/folder_districts/${lastDistrict._id}/rules`,
                {
                  rule_id: ruleId,
                },
                {
                  headers: { "Content-Type": "application/json" },
                }
              );
            }
            // เคลียร์สถานะ
            this.copiedFolder = null;
            this.copiedFolderRules = [];
            this.copyFromDistrict = null;

            Swal.fire({
              position: "top-end",
              icon: "success",
              title: "วางโฟลเดอร์เรียบร้อย",
              showConfirmButton: false,
              timer: 1500,
            });
            await this.refreshData();
          } else {
            console.warn("⚠️ ตัวสุดท้ายไม่ตรงกับ district_id ที่ส่งไป:", {
              lastDistrict,
              expected: this.copiedFolder.districtId,
            });
          }
        }
      } catch (err) {
        console.error("❌ วางโฟลเดอร์ล้มเหลว:", err);
        Swal.fire("เกิดข้อผิดพลาด", err.message, "error");
      }
    },

    async pasteFilesToDistrict(districtId, provinceId) {
      if (!this.copiedFiles.length) return;

      // ตรวจสอบสิทธิ์สำหรับโฟลเดอร์พิเศษ
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      if (SPECIAL_FOLDER_IDS.includes(String(provinceId))) {
        if (!this.hasEditPermission) {
          Swal.fire({
            icon: "warning",
            title: "ไม่มีสิทธิ์แก้ไข",
            text: "คุณต้องมีสิทธิ์แก้ไข (permission=77) เพื่อดำเนินการนี้",
            showConfirmButton: true,
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }
      }

      for (const file of this.copiedFiles) {
        this.copiedFile = file;
        await this.pasteFileToDistrict(districtId, provinceId); // ใช้ฟังก์ชันเดิมที่มีอยู่
      }

      this.copiedFiles = [];
    },

    async pasteFileToDistrict(districtId, provinceId) {
      if (!this.copiedFile) return;

      // ตรวจสอบสิทธิ์สำหรับโฟลเดอร์พิเศษ
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      if (SPECIAL_FOLDER_IDS.includes(String(provinceId))) {
        if (!this.hasEditPermission) {
          Swal.fire({
            icon: "warning",
            title: "ไม่มีสิทธิ์แก้ไข",
            text: "คุณต้องมีสิทธิ์แก้ไข (permission=77) เพื่อดำเนินการนี้",
            showConfirmButton: true,
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }
      }

      try {
        let newWorkflowId = null;
        let newRuleId = null;

        // คัดลอก workflow ถ้ามี
        if (this.copiedFile.includeWorkflow && this.copiedFile.workflow_id) {
          console.log("🔄 กำลังคัดลอก workflow...", this.copiedFile.id);
          const res = await fetch(
            `${CONSTANTS.url_test}/workflows?id=${this.copiedFile.workflow_id}`
          );
          const resEg = await fetch(
            `${CONSTANTS.url_test}/workflow_edges?workflows_id=${this.copiedFile.workflow_id}`
          );
          const resWatchlist = await fetch(
            `${CONSTANTS.url_test}/watchlist/${this.copiedFile.id}`
          );
          const workflowData = await res.json();
          const workflowList = workflowData?.data || [];
          const workflowEdges = await resEg.json();
          const workflowEdgesList = workflowEdges?.data || [];
          const watchlistData = await resWatchlist.json();
          const watchlisList = watchlistData?._id ? [watchlistData] : [];

          console.log("📂 คัดลอก workflowEdges:", workflowEdges);
          console.log("คัดลอก watchlist:", watchlistData);

          if (watchlisList.length === 0) {
            console.warn("ไม่พบข้อมูล watchlist ต้นฉบับ");
          } else {
            console.log("📂 คัดลอก watchlist:", watchlisList);
          }

          if (workflowList.length === 0 && workflowEdgesList.length === 0) {
            console.warn("ไม่พบข้อมูล workflow ต้นฉบับ หรือไม่มี nodes");
          } else {
            const copiedWorkflow = {
              data: workflowList.map((node) => {
                const { ...rest } = node;
                return { ...rest }; // ลบ _id เพื่อให้ backend สร้างใหม่
              }),
            };

            console.log("📤 POST copiedWorkflow:", copiedWorkflow);

            const createRes = await axios.post(
              `${CONSTANTS.url_test}/workflows`,
              copiedWorkflow.data
            );
            const createdWorkflow = createRes.data.data;
            newWorkflowId = createdWorkflow._id;

            const copiedEdges = {
              workflows_id: newWorkflowId,
              data: workflowEdgesList.map((edge) => {
                const { ...restWithoutId } = edge;
                delete restWithoutId.workflows_id; // ลบออกแบบนี้
                return restWithoutId;
              }),
            };

            console.log("📤 POST copiedEdges:", copiedEdges);

            const createEg = await axios.post(
              `${CONSTANTS.url_test}/workflow_edges`,
              copiedEdges
            );
            console.log("post workflow_edges:", createEg.data);

            console.log("✅ คัดลอก Workflow ใหม่แล้ว:", newWorkflowId);
          }
        }

        console.log("📂 กำลังสร้างไฟล์ใหม่...");

        // สร้างชื่อใหม่และไฟล์ใหม่
        const newFileName = this.copiedFile.name + " (สำเนา)";
        console.log("📄 ชื่อไฟล์ใหม่:", newFileName);

        // หาค่า id ใหม่ของ rules (มากที่สุด +1)
        const allRules = await fetch(`${CONSTANTS.url_test}/rules`).then((res) =>
          res.json()
        );
        const maxId = allRules.reduce((max, r) => {
          const numId = parseInt(r.id, 10);
          return numId > max ? numId : max;
        }, 0);
        const newNumericId = maxId + 1;
        const newId = newNumericId.toString();

        let rulePayload = {
          id: newId,
          name: newFileName,
          priority: "1",
          alert: false,
          detail: newFileName
        };

        if (newWorkflowId) {
          rulePayload.workflow_id = newWorkflowId;
        }

        if (this.copiedFile.includeProperties) {
          Object.assign(rulePayload, {
            detail: this.copiedFile.detail,
            alert: this.copiedFile.alert,
            map_box: this.copiedFile.map_box,
            img_box: this.copiedFile.img_box,
            live_box: this.copiedFile.live_box,
            playback_box: this.copiedFile.playback_box,
          });
        }

        // POST rule
        const createRulesRes = await fetch(`${CONSTANTS.url_test}/rules`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(rulePayload),
        });

        const result = await createRulesRes.json();
        newRuleId = result._id || result.data?._id;
        console.log("📎 สร้าง rules ใหม่สำเร็จ:", newRuleId);

        // คัดลอก watchlist
        if (this.copiedFile.includeWatchlist) {
          try {
            const resWatchlist = await fetch(
              `${CONSTANTS.url_test}/watchlist/${this.copiedFile.id}`
            );
            
            if (!resWatchlist.ok) {
              console.warn("⚠️ ไม่สามารถดึงข้อมูล Watchlist ต้นฉบับได้:", resWatchlist.status);
              throw new Error(`Failed to fetch watchlist: ${resWatchlist.status}`);
            }
            
            const watchlistData = await resWatchlist.json();
            const originalWatchlist = watchlistData?._id ? watchlistData : null;

            if (originalWatchlist) {
              // ✅ ทำความสะอาด filters เหมือนตอนสร้างใหม่
              const cleanEmptyFields = (obj) => {
                const cleaned = {};
                for (const key in obj) {
                  const value = obj[key];
                  if (Array.isArray(value)) {
                    // กรอง array ที่มีค่า (ไม่ใช่ empty string ทั้งหมด)
                    const filtered = value.filter((v) => v !== "");
                    if (filtered.length > 0) {
                      cleaned[key] = filtered;
                    }
                  } else if (typeof value === "object" && value !== null) {
                    const nested = cleanEmptyFields(value);
                    if (Object.keys(nested).length > 0) {
                      cleaned[key] = nested;
                    }
                  } else if (value !== "" && value !== null && value !== undefined) {
                    cleaned[key] = value;
                  }
                }
                return cleaned;
              };

              const cleanedFilters = cleanEmptyFields(originalWatchlist.filters || {});

              // ✅ สร้าง clonedWatchlist โดยลบ field ที่ไม่จำเป็นออก
              const clonedWatchlist = {
                id: newId, // ใช้ id ใหม่
                name: originalWatchlist.name + " (สำเนา)", // เพิ่ม (สำเนา)
                entity_type: originalWatchlist.entity_type,
                incident_type: originalWatchlist.incident_type,
                effective_time_start: originalWatchlist.effective_time_start || "",
                effective_time_end: originalWatchlist.effective_time_end || "",
                effective_day_of_week: originalWatchlist.effective_day_of_week || [],
                watchlist_enable: originalWatchlist.watchlist_enable ?? true,
                filters: cleanedFilters, // ✅ ใช้ cleaned filters
              };

              console.log("📂 คัดลอก Watchlist:", clonedWatchlist);

              // POST ไปยัง watchlist ใหม่
              const postWatchlistRes = await fetch(`${CONSTANTS.url_test}/watchlist`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(clonedWatchlist),
              });

              if (!postWatchlistRes.ok) {
                const errorText = await postWatchlistRes.text();
                console.error("❌ POST Watchlist ล้มเหลว:", postWatchlistRes.status, errorText);
                throw new Error(`Failed to create watchlist: ${postWatchlistRes.status} - ${errorText}`);
              }

              const postWatchlistData = await postWatchlistRes.json();
              console.log("✅ คัดลอก Watchlist สำเร็จ:", clonedWatchlist.id, postWatchlistData);
            } else {
              console.warn("⚠️ ไม่พบ Watchlist ที่จะคัดลอก (ไม่มี _id)");
            }
          } catch (watchlistError) {
            console.error("❌ เกิดข้อผิดพลาดในการคัดลอก Watchlist:", watchlistError);
            // ไม่ throw error ออกไป เพราะไม่ให้กระทบการคัดลอกส่วนอื่น
            // แต่ log error ไว้เพื่อ debug
          }
        }
		
        if (!this.copiedFolder) {
          await axios.patch(
            `${CONSTANTS.url_test}/folder_provinces/${provinceId}/folder_districts/${districtId}/rules`,
            { rule_id: newRuleId },
            { headers: { "Content-Type": "application/json" } }
          );
          this.copiedFile = null;
          await this.refreshData();
        }

        // แจ้งเตือน
        Swal.fire({
          icon: "success",
          title: "วางสำเร็จ",
          timer: 1000,
          showConfirmButton: false,
          position: "top-end",
        });
        return newRuleId;
      } catch (err) {
        console.error("❌ วางล้มเหลว:", err);
        Swal.fire({
          icon: "error",
          title: "วางไม่สำเร็จ",
        });
      }
    },

    isAllowedDistrict(districtId, provinceId = null) {
      // ตรวจสอบว่าโฟลเดอร์นี้อยู่ภายใต้โฟลเดอร์พิเศษหรือไม่
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      
      if (provinceId && SPECIAL_FOLDER_IDS.includes(String(provinceId))) {
        // สำหรับโฟลเดอร์ภายใต้โฟลเดอร์พิเศษ: ไม่ต้องตรวจสอบ district_id
        // ตรวจสอบแค่ permission=77 สำหรับสิทธิ์แก้ไข
        // ถ้าไม่มี permission=77 จะไม่สามารถแก้ไขได้ (แต่ยังดูได้)
        return true; // อนุญาตให้ดูข้อมูลได้
      }
      
      // สำหรับโฟลเดอร์อื่นๆ: ใช้ logic เดิม
      const isIncluded = this.allowedDistrictIds.includes(String(districtId));
      // console.log(
      //   "districtId:",
      //   districtId,
      //   typeof districtId,
      //   "=> includes:",
      //   isIncluded
      // );
      return isIncluded;
    },

    isAllowedProvince(province) {
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      
      // ถ้าเป็นโฟลเดอร์พิเศษ: อนุญาตให้ดูได้ (แต่แก้ไขได้เฉพาะ permission=77)
      if (SPECIAL_FOLDER_IDS.includes(String(province.province_id))) {
        return true;
      }
      
      // สำหรับโฟลเดอร์อื่นๆ: ใช้ logic เดิม
      return province.districts.some((district) =>
        this.allowedDistrictIds.includes(String(district.district_camera))
      );
    },
    getDistrictStyle(districtId, provinceId = null) {
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      const allowed = this.isAllowedDistrict(districtId, provinceId);
      
      // สำหรับโฟลเดอร์พิเศษ: อนุญาตให้เปิด/ดูได้เสมอ แต่แก้ไขได้เฉพาะ permission=77
      if (provinceId && SPECIAL_FOLDER_IDS.includes(String(provinceId))) {
        return {
          pointerEvents: "auto", // อนุญาตให้คลิกเพื่อเปิด/ดูได้เสมอ
          opacity: 1, // ดูได้เสมอ
        };
      }
      
      // สำหรับโฟลเดอร์อื่นๆ: ใช้ logic เดิม
      return {
        pointerEvents: allowed ? "auto" : "none",
        opacity: allowed ? 1 : 0.5,
      };
    },
    getFileStyle(districtId, provinceId = null) {
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      const allowed = this.isAllowedDistrict(districtId, provinceId);
      
      // สำหรับโฟลเดอร์พิเศษ: อนุญาตให้เปิด/ดูได้เสมอ แต่แก้ไขได้เฉพาะ permission=77
      if (provinceId && SPECIAL_FOLDER_IDS.includes(String(provinceId))) {
        return {
          pointerEvents: "auto", // อนุญาตให้คลิกเพื่อเปิด/ดูได้เสมอ
          opacity: 1, // ดูได้เสมอ
          cursor: "pointer",
        };
      }
      
      // สำหรับโฟลเดอร์อื่นๆ: ใช้ logic เดิม
      return {
        pointerEvents: allowed ? "auto" : "none",
        opacity: allowed ? 1 : 0.5,
        cursor: allowed ? "pointer" : "not-allowed",
      };
    },
    truncateFileName(name, maxLength = 33) {
      return name.length > maxLength ? name.slice(0, maxLength) + "..." : name;
    },
    onDragStart(file) {
      this.draggedFile = file;
    },

    async onDropToDistrict(targetDistrictId, targetProvinceId) {
      if (!this.draggedFile) return;

      // ตรวจสอบสิทธิ์สำหรับโฟลเดอร์พิเศษ
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      if (SPECIAL_FOLDER_IDS.includes(String(targetProvinceId))) {
        if (!this.hasEditPermission) {
          Swal.fire({
            icon: "warning",
            title: "ไม่มีสิทธิ์แก้ไข",
            text: "คุณต้องมีสิทธิ์แก้ไข (permission=77) เพื่อดำเนินการนี้",
            showConfirmButton: true,
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }
      }

      try {
        const movedRuleId = this.draggedFile._id;

        // 🔍 หาตำแหน่งเดิม
        let oldProvinceId = null;
        let oldDistrictId = null;

        for (const province of this.folders) {
          for (const district of province.districts) {
            const found = district.rules.some((r) => r._id === movedRuleId);
            if (found) {
              oldProvinceId = province.province_id;
              oldDistrictId = district.district_id;
              break;
            }
          }
        }

        // ✅ PATCH ไปยังโฟลเดอร์ใหม่
        await axios.patch(
          `${CONSTANTS.url_test}/folder_provinces/${targetProvinceId}/folder_districts/${targetDistrictId}/rules`,
          { rule_id: movedRuleId },
          { headers: { "Content-Type": "application/json" } }
        );

        // ✅ DELETE จากโฟลเดอร์เดิม
        if (oldProvinceId && oldDistrictId) {
          await axios.delete(
            `${CONSTANTS.url_test}/folder_provinces/${oldProvinceId}/folder_districts/${oldDistrictId}/rules/${movedRuleId}`
          );
        }

        // ✅ อัปเดต UI: ลบออกจากเดิม
        for (const province of this.folders) {
          for (const district of province.districts) {
            district.rules = district.rules.filter((r) => r._id !== movedRuleId);
          }
        }

        // ✅ เพิ่มเข้าใหม่
        const targetProvince = this.folders.find(
          (p) => p.province_id === targetProvinceId
        );
        const targetDistrict = targetProvince?.districts.find(
          (d) => d.district_id === targetDistrictId
        );
        if (targetDistrict) {
          targetDistrict.rules.push(this.draggedFile);
        }

        this.draggedFile = null;

        Swal.fire({
          icon: "success",
          title: "ย้ายปฏิบัติการเรียบร้อย",
          timer: 1200,
          showConfirmButton: false,
          position: "top-end",
        });
      } catch (err) {
        console.error("❌ ย้ายปฏิบัติการล้มเหลว:", err);
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: "ไม่สามารถย้ายไฟล์ได้",
        });
      }
    },
    toggleProvince(provinceId) {
      const province = this.folders.find((p) => p.province_id === provinceId);
      if (!province) return;

      province.open = !province.open;
      this.selectedProvinceId = provinceId;

      if (!province.open) {
        this.selectedDistrictId = null;
      }
    },
    toggleDistrict(districtId, districtName, provinceId) {
      const province = this.folders.find((p) => p.province_id === provinceId);
      const district = province?.districts?.find((d) => d.district_id === districtId);
      if (!district) return;

      district.open = !district.open;
      this.selectedDistrictId = districtId;
      this.selectedProvinceId = provinceId;
      this.selectedDistrictName = districtName;
      // this.selectedDistrictCamera = district.district_camera;
      console.log("districtName", districtName);
      console.log("selectedDistrictId:", districtId);
      console.log("selectedProvinceId:", provinceId);
    },
    async loadAllWorkflows() {
      try {
        const rulesRes = await fetch(`${CONSTANTS.url_test}/rules`);
        const rules = await rulesRes.json();
        this.allWorkflows = rules
          .filter((rule) => rule.workflow_id) // เอาเฉพาะ rules ที่มี workflow_id
          .map((rule) => ({
            workflow_id: rule.workflow_id,
            id: rule.id,
            rule_name: rule.name,
          }));
      } catch (error) {
        console.error("❌ โหลด workflow ล้มเหลว:", error);
      }
    },
    openEditFolderModal(folder) {
      this.folderToEdit = folder;
      this.newFolderName = folder.name;
      this.showEditFolderModal = true;
    },
    async updateFolder() {
      if (!this.newFolderName.trim() || !this.folderToEdit) return;

      try {
        const response = await fetch(
          `${CONSTANTS.url_test}/folders/${this.folderToEdit._id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: this.newFolderName }),
          }
        );

        if (!response.ok) throw new Error("ไม่สามารถบันทึกชื่อใหม่ได้");

        this.folderToEdit.name = this.newFolderName;
        this.showEditFolderModal = false;
        this.resetEditFolderModal();

        // Optional: โหลดข้อมูลใหม่
        await this.refreshData();
      } catch (error) {
        console.error("❌ Update folder failed:", error);
      }
    },

    async deleteFolder() {
      const provinceId = this.selectedProvinceId;
      const districtId = this.selectedDistrictId;

      // ตรวจสอบสิทธิ์สำหรับโฟลเดอร์พิเศษ
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      if (provinceId && SPECIAL_FOLDER_IDS.includes(String(provinceId))) {
        if (!this.hasEditPermission) {
          Swal.fire({
            icon: "warning",
            title: "ไม่มีสิทธิ์แก้ไข",
            text: "คุณต้องมีสิทธิ์แก้ไข (permission=77) เพื่อดำเนินการนี้",
            showConfirmButton: true,
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }
      }

      try {
        const res = await fetch(`${CONSTANTS.url_test}/folder_provinces`);
        const data = await res.json();

        // province ที่ _id ตรงกับ selectedProvinceId
        const matchedProvince = data.find((province) => province._id === provinceId);

        if (!matchedProvince) {
          console.warn("ไม่พบจังหวัดที่ตรงกับ:", provinceId);
          return;
        }

        // district ที่ district_id ตรงกับ selectedDistrictId
        const matchedDistrict = matchedProvince.folder_districts.find(
          (d) => d._id === districtId
        );

        if (!matchedDistrict) {
          console.warn("ไม่พบอำเภอที่ตรงกับ:", districtId);
          return;
        }

        const realProvinceId = matchedProvince._id;
        const realDistrictFolderId = matchedDistrict._id;
        const rules = matchedDistrict.rules || [];

        console.log("ลบปฏิบัติการ:", rules);
        console.log("ลบจังหวัด:", realProvinceId);
        console.log("ลบอำเภอ:", realDistrictFolderId);

        const watchlistRes = await fetch(`${CONSTANTS.url_test}/watchlist`);
        const watchlists = await watchlistRes.json();

        const usedInWatchlist = rules.some((rule) =>
          watchlists.some((wl) => String(wl.id) === String(rule.id))
        );

        if (usedInWatchlist) {
          return Swal.fire({
            icon: "warning",
            title: "ไม่สามารถลบโฟลเดอร์ได้",
            text: "มีปฏิบัติการที่เชื่อมโยงกับรายการเฝ้าระวัง",
            showConfirmButton: true,  // Ensures the "OK" button is shown
            confirmButtonText: "ตกลง",  // Change button text to "ตกลง"
            confirmButtonColor: "#6c757d",
          });
        }

        // ตรวจสอบ Incident
        const incidentRes = await fetch(`${CONSTANTS.url_test}/incident_data`);
        const incidents = await incidentRes.json();

        const usedInIncident = rules.some((rule) =>
          incidents.some((i) => i.rule_id?._id === rule._id)
        );

        if (usedInIncident) {
          return Swal.fire({
            icon: "warning",
            title: "ไม่สามารถลบโฟลเดอร์ได้",
            text: "มีปฏิบัติการที่ถูกใช้งานในเหตุการณ์แล้ว",
            showConfirmButton: true,  // Ensures the "OK" button is shown
            confirmButtonText: "ตกลง",  // Change button text to "ตกลง"
            confirmButtonColor: "#6c757d",
          });
        }

        // 3️⃣ Confirm ลบ
        const confirm = await Swal.fire({
          title: `ลบโฟลเดอร์ "${matchedDistrict?.district_name}" หรือไม่?`,
          text: "โฟลเดอร์และปฏิบัติการทั้งหมดจะถูกลบ",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "ลบ",
          cancelButtonText: "ยกเลิก",
          confirmButtonColor: "#dc3545",
        });

        if (!confirm.isConfirmed) return;

        // rules
        for (const rule of rules) {
          await fetch(
            `${CONSTANTS.url_test}/folder_provinces/${provinceId}/folder_districts/${districtId}/rules/${rule._id}`,
            {
              method: "DELETE",
            }
          );

          await fetch(`${CONSTANTS.url_test}/rules/${rule._id}`, {
            method: "DELETE",
          });
        }

        // district
        await fetch(
          `${CONSTANTS.url_test}/folder_provinces/${provinceId}/folder_districts/${districtId}`,
          {
            method: "DELETE",
          }
        );

        Swal.fire({
          icon: "success",
          title: "ลบโฟลเดอร์เรียบร้อย",
          timer: 1500,
          showConfirmButton: false,
        });

        this.selectedFile = null;
        await this.refreshData();
      } catch (err) {
        console.error("❌ โหลดหรือค้นหาข้อมูลล้มเหลว:", err);
      }
    },
    updateFileName(updatedFile) {
      this.folders.forEach((province) => {
        province?.districts?.forEach((district) => {
          district?.rules?.forEach((f) => {
            if (f.id === updatedFile.id) {
              f.name = updatedFile.name;
            }
          });
        });
      });

      if (this.selectedFile && this.selectedFile.id === updatedFile.id) {
        this.selectedFile.name = updatedFile.name;
      }
    },
    async deleteFile(fileId) {
      console.log("test delete", this.selectedFile);
      if (!fileId) return;

      try {
        // STEP 1: ตรวจสอบว่า rules ถูกใช้ใน watchlist หรือไม่
        const watchlistRes = await fetch(`${CONSTANTS.url_test}/watchlist`);
        const watchlists = await watchlistRes.json();

        const isUsedInWatchlist = watchlists.some(
          (w) => String(w.id) === String(this.selectedFile.id)
        );

        if (isUsedInWatchlist) {
          await Swal.fire({
            title: "ไม่สามารถลบปฏิบัติการได้",
            text: "มีการดำเนินการปฏิบัติการร่วมกับรายการเฝ้าระวัง",
            icon: "warning",
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }

        const response = await axios.get(
          `${CONSTANTS.url_test}/rules/${this.selectedFile.id}`
        );
        const workflowId = response.data.workflow_id;
        console.log("delete workflow_id:", workflowId);

        // STEP 2: ยืนยันการลบ
        const confirmDelete = await Swal.fire({
          html: `คุณต้องการลบปฏิบัติการ <strong>${this.selectedFile.name}</strong> หรือไม่?`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "ลบ",
          cancelButtonText: "ยกเลิก",
          confirmButtonColor: "#dc3545",
        });

        if (!confirmDelete.isConfirmed) return;

        // ลบ rules
        await fetch(`${CONSTANTS.url_test}/rules/${fileId}`, {
          method: "DELETE",
        });

        if (workflowId == undefined) {
          console.log("ไม่มีข้อมูล workflow , edges");
        } else {
          //  ลบ workflow
          await fetch(`${CONSTANTS.url_test}/workflows/${workflowId}`, {
            method: "DELETE",
          });

          // ลบ workflow_edges (ignore 404)
          try {
            const res = await fetch(
              `${CONSTANTS.url_test}/workflow_edges?workflows_id=${workflowId}`,
              { method: "DELETE" }
            );
            if (res.status !== 404 && !res.ok) {
              throw new Error("ลบ workflow_edges ล้มเหลว");
            }
          } catch (err) {
            console.log("🧾 ไม่มี workflow_edges ให้ลบ (404 ปกติ)");
          }
        }

        // ลบจาก UI
        this.folders.forEach((province) => {
          province.districts.forEach((district) => {
            district.rules = district.rules.filter((file) => file._id !== fileId);
          });
        });

        this.selectedFile = null;

        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "ลบปฏิบัติการสำเร็จ",
          showConfirmButton: false,
          timer: 1500,
        });
      } catch (error) {
        console.error("❌ เกิดข้อผิดพลาดในการลบ:", error);
        Swal.fire({
          position: "top-end",
          icon: "error",
          title: "ไม่สามารถลบปฏิบัติการได้",
          text: error.message || "เกิดข้อผิดพลาด",
          showConfirmButton: true,  // Ensures the "OK" button is shown
        confirmButtonText: "ตกลง",  // Change button text to "ตกลง"
        confirmButtonColor: "#6c757d",
        });
      }
    },
    async refreshData() {
      try {
        const { folders } = await this.fetchFolders();
        this.folders = folders;
      } catch (error) {
        console.error("เกิดข้อผิดพลาดในการโหลดข้อมูล:", error);
      }
    },

    handleCreateFileClick() {
      // ตรวจสอบว่าเลือกจังหวัดหรือยัง
      console.log("selectedDistrictId:", this.selectedDistrictId);
      if (
        this.selectedProvinceId == null ||
        this.selectedProvinceId < 0 ||
        this.selectedProvinceId === undefined
      ) {
        Swal.fire({
          icon: "warning",
          title: "กรุณาเลือกจังหวัดก่อน",
          confirmButtonText: "ตกลง",
          timer: 1000,
          timerProgressBar: true,
          position: "top-end",
          showConfirmButton: false,
          confirmButtonColor: "#dc3545",
        });
        return;
      } else if (
        this.selectedDistrictId == null ||
        this.selectedDistrictId < 0 ||
        this.selectedDistrictId === undefined
      ) {
        Swal.fire({
          icon: "warning",
          title: "กรุณาเลือกอำเภอก่อน",
          confirmButtonText: "ตกลง",
          timer: 1000,
          timerProgressBar: true,
          position: "top-end",
          showConfirmButton: false,
          confirmButtonColor: "#dc3545",
        });
        return;
      }

      const selectedProvince = this.folders.find(
        (p) => p.province_id === this.selectedProvinceId
      );
      if (!selectedProvince) return;

      const hasOpenDistrict = selectedProvince.districts.some((d) => d.open);

      console.log(selectedProvince, hasOpenDistrict);

      if (!hasOpenDistrict) {
        Swal.fire({
          icon: "warning",
          title: "กรุณาเลือกอำเภอในจังหวัดก่อน",
          confirmButtonText: "ตกลง",
          timer: 1000,
          timerProgressBar: true,
          position: "top-end",
          showConfirmButton: false,
          confirmButtonColor: "#dc3545",
        });
        return;
      }

      // ถ้าเลือกจังหวัด + อำเภอแล้ว ให้เปิด modal สร้างปฏิบัติการ
      this.showFileModal = true;
      this.loadAllWorkflows();
    },
    async fetchFolders() {
      try {
        const response = await axios.get(`${CONSTANTS.url_test}/folder_provinces`);
        const rawData = response.data;

        const folders = rawData.map((province) => ({
          province_id: province._id,
          province_name: province.province_name,
          open: false,
          districts: province.folder_districts.map((district) => ({
            district_id: district._id,
            district_camera: district.district_id,
            district_name: district.district_name,
            open: false,
            rules: district.rules || [],
          })),
        }));

        this.folders = folders;
        return { folders };
      } catch (error) {
        console.error("Error fetching folder structure:", error);
      }
    },

    async createFile(newFileName, folderId, workflowId = null) {
      if (!newFileName.trim()) return null;

      try {
        const rulesResponse = await axios.get(`${CONSTANTS.url_test}/rules`);
        const rules = rulesResponse.data;

        const propertiesResponse = await axios.get(`${CONSTANTS.url_test}/properties`);
        const properties = propertiesResponse.data;

        const allIds = [
          ...rules.map((r) => Number(r.id)).filter((id) => !isNaN(id)),
          ...properties.map((p) => Number(p.rules_id)).filter((id) => !isNaN(id)),
        ];

        const maxId = allIds.length > 0 ? Math.max(...allIds) : 0;
        const newId = (maxId + 1).toString();

        const body = {
          id: newId,
          name: newFileName.trim(),
          folder_id: folderId,
          priority: "1",
          detail: newFileName.trim(),
        };

        if (workflowId) {
          body.workflow_id = workflowId;
        }

        const response = await axios.post(`${CONSTANTS.url_test}/rules`, body);
        const createdRule = response.data;

        return {
          id: createdRule.id,
          name: createdRule.name,
          workflow_id: createdRule.workflow_id || null,
          _id: createdRule._id,
        };
      } catch (error) {
        console.error("Error creating file:", error);
        throw error;
      }
    },
    async addFile() {
      this.hasFileNameError = !this.newFileName.trim();
      this.hasWorkflowSelectionError = false; // reset ก่อน

      if (this.hasFileNameError) return;

      if (this.workflowOption === "existing" && !this.selectedWorkflowId) {
        this.hasWorkflowSelectionError = true;
        return;
      }

      // ตรวจสอบสิทธิ์สำหรับโฟลเดอร์พิเศษ
      const SPECIAL_FOLDER_IDS = [
        "688097898e1f5cc6717509ed",
        "692d03ec555b6160966420a3"
      ];
      if (this.selectedProvinceId && SPECIAL_FOLDER_IDS.includes(String(this.selectedProvinceId))) {
        if (!this.hasEditPermission) {
          Swal.fire({
            icon: "warning",
            title: "ไม่มีสิทธิ์แก้ไข",
            text: "คุณต้องมีสิทธิ์แก้ไข (permission=77) เพื่อดำเนินการนี้",
            showConfirmButton: true,
            confirmButtonText: "ตกลง",
            confirmButtonColor: "#6c757d",
          });
          return;
        }
      }

      try {
        const folder = this.folders.find(
          (p) => p.province_id === this.selectedProvinceId
        );
        if (!folder) return;
        const workflowIdToUse =
          this.workflowOption === "existing" ? this.selectedWorkflowId : null;

        const file = await this.createFile(this.newFileName, folder.id, workflowIdToUse);
        const { _id } = file;

        if (file) {
          try {
            await axios.patch(
              `${CONSTANTS.url_test}/folder_provinces/${this.selectedProvinceId}/folder_districts/${this.selectedDistrictId}/rules`,
              {
                rule_id: _id,
              },
              {
                headers: { "Content-Type": "application/json" },
              }
            );
          } catch (err) {
            console.error("❌ เพิ่ม rule_id ไปยัง folder_districts ล้มเหลว:", err);
          }

          Swal.fire({
            icon: "success",
            title: "สร้างปฏิบัติการสำเร็จ",
            // text: `"${this.newFileName}" ถูกสร้างเรียบร้อยแล้ว`,
            timer: 1500,
            showConfirmButton: false,
            position: "top-end",
          });

          // this.showWorkFlowSection = false;
          // this.showTriggerSection = false;
          // this.showProcedureSection = false;
          // this.showPropertiesSection = true;
          // this.showWatchlistSection = false;
          this.selectMenu("properties");

          // 🔄 โหลดข้อมูลใหม่
          await this.refreshData();
          await this.loadAllWorkflows();
          this.showFileModal = false;
          this.resetFileModal();

          // 🔍 หาไฟล์ที่เพิ่งสร้างจากข้อมูลใหม่

          const refreshedProvince = this.folders.find(
            (p) => p.province_id === this.selectedProvinceId
          );
          if (!refreshedProvince) return;

          refreshedProvince.open = true; // เปิดจังหวัด

          const refreshedDistrict = refreshedProvince.districts.find(
            (d) => d.district_id === this.selectedDistrictId
          );

          if (refreshedDistrict) {
            refreshedDistrict.open = true; // เปิดอำเภอ

            const newlyCreatedFile = refreshedDistrict.rules.find((r) => r._id === _id);
            if (newlyCreatedFile) {
              this.selectedFile = newlyCreatedFile;
              this.selectedMenu = "properties";

              this.$nextTick(() => {
                const fileElement = document.getElementById(`file-${_id}`);
                if (fileElement) fileElement.classList.add("selected-file");
              });
            }
          }
        }
      } catch (error) {
        console.error("Failed to create file:", error);
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: "ไม่สามารถสร้างไฟล์ได้",
        });
      }
    },

    openFile(file) {
      let found = false;

      for (const province of this.folders) {
        for (const district of province.districts) {
          const matchFile = district.rules.find((f) => f._id === file._id);
          if (matchFile) {
            // ตรวจสอบสิทธิ์ก่อนเปิดไฟล์
            const districtId = district.district_camera || district.district_id;
            const provinceId = province.province_id;
            const isAllowed = this.isAllowedDistrict(districtId, provinceId);
            
            if (!isAllowed) {
              // ถ้าไม่มีสิทธิ์ ไม่ให้เปิดไฟล์
              return;
            }

            province.open = true;
            district.open = true;

            this.selectedFile = matchFile;
            this.selectedProvinceId = province._id || province.province_id;
            this.selectedDistrictId = district._id || district.district_id;
            this.selectedDistrictName = district.district_name || null;
            this.selectedDistrictCamera = district.district_camera || null;

            found = true;
            break;
          }
        }
        if (found) break;
      }

      // ถ้าไม่พบ district ที่เกี่ยวข้องเลย (ไฟล์ไม่มี district)
      if (!found) {
        this.selectedDistrictId = null;
        this.selectedDistrictName = null;
      }

      // ✅ กำหนดเมนูเริ่มต้นหากยังไม่มีค่า
      if (!this.selectedMenu) {
        this.selectedMenu = "properties";
      }

      // แสดง section ตามเมนูที่เลือก
      this.showPropertiesSection = this.selectedMenu === "properties";
      this.showWorkFlowSection = this.selectedMenu === "workflow";
      this.showWatchlistSection = this.selectedMenu === "watchlist";
      this.showTriggerSection = this.selectedMenu === "trigger";
      this.showProcedureSection = this.selectedMenu === "procedure";

      // ไฮไลต์ไฟล์ที่เลือก
      this.$nextTick(() => {
        document.querySelectorAll(".selected-file").forEach((el) => {
          el.classList.remove("selected-file");
        });
        const el = document.getElementById(`file-${file._id}`);
        if (el) el.classList.add("selected-file");
      });
    },
    showWorkFlow() {
      if (this.selectedFile) {
        this.showWorkFlowSection = true;
        this.showTriggerSection = false;
        this.showProcedureSection = false;
        this.showPropertiesSection = false;
        this.showWatchlistSection = false;
      }
    },
    showTrigger() {
      if (this.selectedFile) {
        this.showTriggerSection = true;
        this.showWorkFlowSection = false;
        this.showProcedureSection = false;
        this.showPropertiesSection = false;
        this.showWatchlistSection = false;
      }
    },
    showProcedure() {
      if (this.selectedFile) {
        this.showProcedureSection = true;
        this.showWorkFlowSection = false;
        this.showTriggerSection = false;
        this.showPropertiesSection = false;
        this.showWatchlistSection = false;
      }
    },

    showProperties() {
      if (this.selectedFile) {
        this.showPropertiesSection = true;
        this.showWorkFlowSection = false;
        this.showTriggerSection = false;
        this.showProcedureSection = false;
        this.showWatchlistSection = false;
      }
    },
    selectMenu(menu) {
      this.selectedMenu = menu; // Set selected menu
      this.showWorkFlowSection = false;
      this.showTriggerSection = false;
      this.showProcedureSection = false;
      this.showPropertiesSection = false;
      this.showWatchlistSection = false;

      if (menu === "properties") {
        this.showPropertiesSection = true;
      } else if (menu === "trigger") {
        this.showTriggerSection = true;
      } else if (menu === "workflow") {
        this.showWorkFlowSection = true;
      } else if (menu === "procedure") {
        this.showProcedureSection = true;
      } else if (menu === "watchlist") {
        this.showWatchlistSection = true;
      }
    },
    resetFileModal() {
      this.newFileName = "";
      this.workflowOption = "new";
      this.selectedWorkflowId = null;
      this.hasFileNameError = false;
      this.hasWorkflowSelectionError = false;
    },

    resetFolderModal() {
      this.newFolderName = "";
      this.hasFolderNameError = false;
    },
    resetEditFolderModal() {
      this.newFolderName = "";
      this.folderToEdit = null;
      this.hasFolderNameError = false;
    },
  },
  async mounted() {
    const urlParams = new URLSearchParams(window.location.search);
    const permissionRaw = urlParams.get("permission");

    // ✅ แปลงเป็น array ของ number เสมอ เช่น ?permission=77 หรือ ?permission=77,76
    const permissionList = permissionRaw
      ? permissionRaw.split(",").map((p) => Number(p.trim()))
      : [];

    this.userPermissions = permissionList;

    console.log("✅ permission:", this.userPermissions);
    this.fetchFolders();
    this.loadAllWorkflows();
    const userId = urlParams.get("user_id");
    // const userId = 107;
    console.log("🔍 user_id:", userId);
    if (userId) {
      try {
        const response = await fetch(
          `http://10.103.1.100:8006/status_user?user_id=${userId}`
        );
        const userData = await response.json();
        console.log("🔍 userData:", userData);

        const userLocations = userData.locations || [];
        console.log("🔍 userLocations:", userLocations);
        const getFolders = await fetch(`${CONSTANTS.url_test}/folder_provinces`);
        const getFolder_district = await getFolders.json();
        console.log("🔍 getFolder_district:", getFolder_district);
        const matchDistricts = [];

        // ✅ เทียบกับ folders
        for (const loc of userLocations) {
          for (const province of getFolder_district) {
            for (const district of province.folder_districts || []) {
              if (String(district.district_id) === String(loc.districts_id)) {
                console.log("🎯 พบตรงกัน: ", {
                  province_name: province.province_name,
                  district_name: district.district_name,
                  district_id: district.district_id,
                });
                matchDistricts.push({ district_id: district.district_id });
              }
            }
          }
        }
        // เซทค่ากล้อง
        const allowedSet = new Set(
          userLocations
            .map(l => l.districts_id)
            .filter(id => id && id !== '-' && id !== '999') // ตัดค่าที่ไม่ชี้อำเภอโดยตรง
            .map(String)
        );

        this.allowedDistrictIds = Array.from(allowedSet);
        console.log("✅ allowedDistrictIds (from status_user):", this.allowedDistrictIds);
        
        // 🔍 เก็บ matchDistricts ไว้สำหรับ debug/log เท่านั้น
        console.log("🔍 matchDistricts:", matchDistricts);
        console.log("🔍 matchDistricts count:", matchDistricts.length);
        console.log("🔍 allowedSet count:", allowedSet.size);
      } catch (err) {
        console.error("❌ โหลด status_user ล้มเหลว:", err);
      }
    }
  },
};