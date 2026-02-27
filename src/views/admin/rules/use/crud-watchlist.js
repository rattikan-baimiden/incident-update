import { CONSTANTS } from "@/constants";
import Swal from "sweetalert2";
import axios from "axios";
const DRAW_WIDTH = 480;
const DRAW_HEIGHT = 270;

const TARGET_WIDTH = 1920;
const TARGET_HEIGHT = 1080;

export default {
  name: "CreateWatchlist",
  props: {
    isVisible: Boolean,
    selectedFile: {
      type: Object,
      required: true,
    },
    selectedProvinceId: String,
    selectedDistrictId: String,
    selectedDistrictName: String,
    selectedDistrictCamera: String,
  },
  data() {
    return {
      newItem: {
        id: this.selectedFile?.id || "",
        name: this.selectedFile?.name || "",
        entity_type: "",
        incident_type: "",
        effective_time_start: "",
        effective_time_end: "",
        effective_day_of_week: [],
        watchlist_enable: false,
        imageFile: null,
        filters: {
          camera: [],
          lp_number: [""],
          lp_province: [""],
          vehicle_brand: [],
          vehicle_color: [],
          vehicle_type: [],
          upper_body_clothes_color: [],
          lower_body_clothes: [],
          upper_body_clothes: [],
          lower_body_clothes_color: [],
          object_type: [],
          accessories: [],
          // number_crowded_people: 0,
        },
      },
      userPermissions: [],
      accessorys: [],
      clothingTypeUppers: [],
      clothingTypeLowers: [],
      clothingColorUppers: [],
      lowerBodyClothesColor: [],
      carBrands: [],
      vehicleTypes: [],
      vehicleColors: [],
      objectType: [],
      rules: [],
      watchlistDistrictMap: [],
      cameras: [],
      watchlist: [],
      districtsGroupedByProvince: [],
      selectedDistrictAllCameras: "",
      cameraDisplayMode: "permission",
      imagePreviewUrl: null,
      selectedCamera: "",
      selectedCameraId: "",
      selectedCameraIndex: null,
      selectedDistrict: "",
      matchedDistrictId: null,
      objectTypeText: "",
      // cameras: [{ id: 1, name: "test", detail: "tets2" }],
      loadingRules: true, // New loading state for rules
      showBody: true,
      response: null,
      loadingData: true,
      loadingCameras: false, // Loading state for cameras
      cameraFetchController: null, // AbortController for canceling requests
      currentCameraFetchId: 0, // Request ID to prevent race conditions
      idTouched: false,
      idError: false,
      nameTouched: false,
      nameError: false,
      typeTouched: false,
      typeError: false,
      typeIncidentTouched: false,
      typeIncidentError: false,
      polygons: [],
      currentPolygon: [],
      canvasWidth: 800,
      canvasHeight: 600,
      isDrawing: false,
      selectedColor: "#000000",
      showDrawLine: false,
      selectedDrawCamera: null,
      incidentTypeOptions: [], // สำหรับเก็บ incident type ที่โหลดมา
      isClosing: false,
      licensePlateProvinces: [
        "กรุงเทพมหานคร",
        "กระบี่",
        "กาญจนบุรี",
        "กาฬสินธุ์",
        "กำแพงเพชร",
        "ขอนแก่น",
        "จันทบุรี",
        "ฉะเชิงเทรา",
        "ชลบุรี",
        "ชัยนาท",
        "ชัยภูมิ",
        "ชุมพร",
        "เชียงราย",
        "เชียงใหม่",
        "ตรัง",
        "ตราด",
        "ตาก",
        "นครนายก",
        "นครปฐม",
        "นครพนม",
        "นครราชสีมา",
        "นครศรีธรรมราช",
        "นครสวรรค์",
        "นนทบุรี",
        "นราธิวาส",
        "น่าน",
        "บึงกาฬ",
        "บุรีรัมย์",
        "ปทุมธานี",
        "ประจวบคีรีขันธ์",
        "ปราจีนบุรี",
        "ปัตตานี",
        "พระนครศรีอยุธยา",
        "พังงา",
        "พัทลุง",
        "พิจิตร",
        "พิษณุโลก",
        "เพชรบุรี",
        "เพชรบูรณ์",
        "แพร่",
        "พะเยา",
        "ภูเก็ต",
        "มหาสารคาม",
        "มุกดาหาร",
        "แม่ฮ่องสอน",
        "ยะลา",
        "ยโสธร",
        "ร้อยเอ็ด",
        "ระนอง",
        "ระยอง",
        "ราชบุรี",
        "ลพบุรี",
        "ลำปาง",
        "ลำพูน",
        "เลย",
        "ศรีสะเกษ",
        "สกลนคร",
        "สงขลา",
        "สตูล",
        "สมุทรปราการ",
        "สมุทรสงคราม",
        "สมุทรสาคร",
        "สระแก้ว",
        "สระบุรี",
        "สิงห์บุรี",
        "สุโขทัย",
        "สุพรรณบุรี",
        "สุราษฎร์ธานี",
        "สุรินทร์",
        "หนองคาย",
        "หนองบัวลำภู",
        "อ่างทอง",
        "อุดรธานี",
        "อุทัยธานี",
        "อุตรดิตถ์",
        "อุบลราชธานี",
        "อำนาจเจริญ",
        "เบตง",
        "กท",
      ],
      daysOfWeek: [
        { key: "SUN", label: "อาทิตย์" },
        { key: "MON", label: "จันทร์" },
        { key: "TUE", label: "อังคาร" },
        { key: "WED", label: "พุธ" },
        { key: "THU", label: "พฤหัสบดี" },
        { key: "FRI", label: "ศุกร์" },
        { key: "SAT", label: "เสาร์" },
      ],
    };
  },
  computed: {
    hasEditPermission() {
      return this.userPermissions.includes(77); // สามารถแก้ไขได้
    },
    isEditMode() {
      return !!this.newItem._id;
    },
    newItemName: {
      get() {
        return this.newItem.name;
      },
      set(value) {
        this.newItem.name = value;
      },
    },
    entityTypeDisplay() {
    const map = {
      VEHICLE: "ยานพาหนะ",
      PERSON: "บุคคล",
      OBJECT: "สิ่งของ",
    };
    return map[this.newItem.entity_type] || this.newItem.entity_type;
  },
    filteredRules() {
      const watchlistIds = new Set((this.watchlist ?? []).map((item) => String(item.id)));
      return (this.rules ?? []).filter((rule) => !watchlistIds.has(String(rule.id)));
    },
  },
  mounted() {
    const urlParams = new URLSearchParams(window.location.search);
    const permissionRaw = urlParams.get("permission");

    // ✅ แปลงเป็น array ของ number เสมอ เช่น ?permission=77 หรือ ?permission=77,76
    const permissionList = permissionRaw
      ? permissionRaw.split(",").map((p) => Number(p.trim()))
      : [];

    this.userPermissions = permissionList;

    console.log("✅ permission:", this.userPermissions);
    this.fetchRules();
    this.fetchWatchlist();
    this.fetchFiltersData();

    console.log("watchlist id:", this.selectedFile.id);
    console.log("selectedProvinceId id:", this.selectedProvinceId);
    console.log("selectedDistrictId id:", this.selectedDistrictId);
    this.checkExistingWatchlist();
  },
  watch: {
    "selectedFile.id"(newId) {
      if (newId) {
        this.newItem.id = newId;

        // ✅ รอข้อมูลใหม่ก่อน แล้วค่อยรีเซ็ต state
        this.checkExistingWatchlist().then(() => {
          this.selectedDistrictAllCameras = "";
          this.cameras = [];

          // ใช้ข้อมูลจาก watchlist ใหม่ตัดสินว่าจะตั้งค่า display mode ว่าอะไร
          if (
            this.selectedDistrictCamera &&
            this.newItem?.entity_type &&
            this.newItem?.incident_type
          ) {
            this.cameraDisplayMode = "permission";
            this.fetchCamerasByDistrict(this.selectedDistrictCamera);
          } else {
            this.cameraDisplayMode = "permission"; // fallback
          }
        });
      }
    },

    "newItem.filters.vehicle_type"(newVal) {
      if (Array.isArray(newVal) && newVal.includes("MOTORCYCLE")) {
        // ลบค่า vehicle_color ถ้ามีการเลือก MOTORCYCLE
        this.newItem.filters.vehicle_color = [];
      }
    },
    selectedItem(newVal) {
      if (!newVal) return;

      this.editedItem = JSON.parse(JSON.stringify(newVal));

      // ถ้า filters ยังไม่มีให้สร้างเปล่าไว้
      if (!this.editedItem.filters) {
        this.editedItem.filters = {};
      }

      // ตรวจสอบ object_type ว่าเป็น array หรือไม่
      if (!Array.isArray(this.editedItem.filters.object_type)) {
        this.editedItem.filters.object_type = [""];
      }

      // ✅ ถ้ามี field อื่นที่ใช้ index ก็เช็คเหมือนกัน
    },
    "newItem.filters.object_type"(val) {
      this.objectTypeText = val.join(", ");
    },
    showDrawLine(val) {
      if (val) {
        this.initCanvasDrawing();
      }
    },
    $route() {
      this.fetchWatchlist();
      this.fetchRules();
    },

    matchedDistrictId(newId) {
      if (newId && this.newItem.entity_type && this.newItem.incident_type) {
        // This watch is for the 'permission' mode
        if (this.cameraDisplayMode === "permission") {
          this.fetchCamerasByDistrict(newId);
        }
      }
    },
    "newItem.entity_type"(val) {
      if (this.matchedDistrictId && val && this.newItem.incident_type) {
        if (this.cameraDisplayMode === "permission") {
          this.fetchCamerasByDistrict(this.matchedDistrictId);
        }
      }
      this.fetchIncidentTypes();
    },
    "newItem.incident_type"(val) {
      if (this.matchedDistrictId && this.newItem.entity_type && val) {
        if (this.cameraDisplayMode === "permission") {
          this.fetchCamerasByDistrict(this.matchedDistrictId);
        }
      }
    },
    selectedDistrictAllCameras(newDistrictId) {
      // When a district is selected in 'all cameras' mode, fetch cameras for it
      if (newDistrictId && this.newItem.entity_type && this.newItem.incident_type) {
        this.fetchCamerasByDistrict(newDistrictId);
      } else {
        this.cameras = [];
      }
    },
    newItem: {
        deep: true,
        handler(newVal) {
        if (
            newVal?.entity_type &&
            newVal?.incident_type &&
            this.cameraDisplayMode === "permission" &&
            this.selectedDistrictCamera
        ) {
            this.fetchCamerasByDistrict(this.selectedDistrictCamera);
        } else if (
            newVal?.entity_type &&
            newVal?.incident_type &&
            this.cameraDisplayMode === "all" &&
            this.selectedDistrictAllCameras
        ) {
            this.fetchCamerasByDistrict(this.selectedDistrictAllCameras);
        }
        },
    },
    cameraDisplayMode(newMode) {
      // Clear selected camera and camera list when switching modes
      this.selectedCameraId = "";
      this.cameras = [];

      if (newMode === "permission") {
        // Re-fetch cameras based on original district prop for permission mode
        if (
          this.selectedDistrictCamera &&
          this.newItem?.entity_type &&
          this.newItem?.incident_type
        ) {
          this.fetchCamerasByDistrict(this.selectedDistrictCamera);
        } else {
          // If no initial district for permission mode, clear cameras
          this.cameras = [];
        }
      } else if (newMode === "all") {
        // Ensure districts are loaded for 'all' mode
        this.selectedDistrictAllCameras = ""; // Clear previously selected district
        this.cameras = []; // Clear cameras initially
        this.fetchDistrictsGroupedByProvince(); // Ensure all districts are available
      }
    },
  },
  methods: {
    async checkExistingWatchlist() {
      if (!this.selectedFile?.id) return;

      try {
        const response = await fetch(
          `${CONSTANTS.url_test}/watchlist/${this.selectedFile.id}`
        );
        if (!response.ok) throw new Error("ไม่พบข้อมูล watchlist");

        const data = await response.json();

        if (data) {
          const defaultFilters = {
            camera: [],
            lp_number: [""],
            lp_province: [""],
            vehicle_brand: [],
            vehicle_color: [],
            vehicle_type: [],
            upper_body_clothes_color: [],
            lower_body_clothes: [],
            upper_body_clothes: [],
            lower_body_clothes_color: [],
            object_type: [],
            accessories: [],
          };

          this.newItem = {
            ...this.newItem,
            ...data,
            filters: {
              ...defaultFilters,
              ...data.filters,
            },
          };

          if (data.filters?.image) {
            this.imagePreviewUrl = `${CONSTANTS.url_test}${data.filters.image}`;
          }
        }
      } catch (error) {
        console.log("ยังไม่มีข้อมูล watchlist สำหรับ ID นี้, ผู้ใช้ต้องกรอกข้อมูลใหม่");

        this.resetForm();

        this.newItem.id = this.selectedFile?.id || "";
        this.newItem.name = this.selectedFile?.name || "";

        // 🔧 Reset กล้องและ district
        this.matchedDistrictId = null;
        this.cameras = [];
        this.newItem.entity_type = "";
        this.newItem.incident_type = "";
      }
    },
    // async checkExistingWatchlist() {
    //   if (!this.selectedFile?.id) return;

    //   try {
    //     const response = await fetch(
    //       `${CONSTANTS.url_test}/watchlist/${this.selectedFile.id}`
    //     );
    //     if (!response.ok) throw new Error("ไม่พบข้อมูล watchlist");

    //     const data = await response.json();

    //     // ถ้ามีข้อมูลเดิมให้โหลดใส่ form
    //     if (data) {
    //       this.newItem = {
    //         ...this.newItem,
    //         ...data,
    //         filters: {
    //           ...this.newItem.filters,
    //           ...data.filters,
    //         },
    //       };

    //       console.log("โหลด watchlist สำเร็จ:", data.image);

    //       // preview รูปถ้ามี
    //       if (data.filters.image) {
    //         this.imagePreviewUrl = `${CONSTANTS.url_test}${data.filters.image}`;
    //         console.log("Preview URL:", data.filters.image);
    //       }

    //       console.log("โหลด watchlist สำเร็จ:", data);
    //     }
    //   } catch (error) {
    //     console.log("ยังไม่มีข้อมูล watchlist สำหรับ ID นี้, ผู้ใช้ต้องกรอกข้อมูลใหม่");
    //   }
    // },
    handleImageUpload(event) {
      const file = event.target.files[0];
      if (file) {
        this.newItem.imageFile = file;
        this.imagePreviewUrl = URL.createObjectURL(file); // ✅ preview รูปใหม่ทันที
      }
    },
    triggerCameraReload() {
      if (
        this.selectedDistrict &&
        this.newItem.entity_type &&
        this.newItem.incident_type
      ) {
        this.fetchCamerasByDistrict(this.selectedDistrict);
      }
    },
    async fetchDistrictsGroupedByProvince() {
      try {
        const response = await fetch(`${CONSTANTS.url_test}/cameras`);
        if (!response.ok) throw new Error("โหลดข้อมูลกล้องไม่สำเร็จ");

        const cameras = await response.json();
        const districtsMap = new Map(); // Map to store districts by province name

        cameras.forEach((camera) => {
          if (camera.districts_id && camera.districts_id.province_id) {
            const provinceName = camera.districts_id.province_id.name_th;
            const district = {
              _id: camera.districts_id._id,
              name: camera.districts_id.name_th,
            };

            if (!districtsMap.has(provinceName)) {
              districtsMap.set(provinceName, { province: provinceName, districts: [] });
            }
            // Add district only if it's not already present in the list for that province
            const existingDistricts = districtsMap.get(provinceName).districts;
            if (!existingDistricts.some((d) => d._id === district._id)) {
              existingDistricts.push(district);
            }
          }
        });

        // Convert map to array and sort provinces and districts
        this.districtsGroupedByProvince = Array.from(districtsMap.values()).sort((a, b) =>
          a.province.localeCompare(b.province)
        );
        this.districtsGroupedByProvince.forEach((group) => {
          group.districts.sort((a, b) => a.name.localeCompare(b.name));
        });
      } catch (err) {
        console.error("โหลดอำเภอจากกล้องล้มเหลว:", err);
        this.districtsGroupedByProvince = [];
      }
    },
    async fetchCamerasForSelectedDistrict() {
      // This method is specifically for when 'All Cameras' mode is active and a district is chosen
      if (
        this.selectedDistrictAllCameras &&
        this.newItem.entity_type &&
        this.newItem.incident_type
      ) {
        await this.fetchCamerasByDistrict(this.selectedDistrictAllCameras);
      } else {
        this.cameras = [];
      }
    },
    async fetchCamerasByDistrict(districtId) {
      // Cancel previous request if exists
      if (this.cameraFetchController) {
        this.cameraFetchController.abort();
      }

      // Increment request ID to track the latest request
      this.currentCameraFetchId += 1;
      const fetchId = this.currentCameraFetchId;

      // Create new AbortController for this request
      this.cameraFetchController = new AbortController();
      const currentController = this.cameraFetchController;

      console.log(`🔄 [Request #${fetchId}] fetching cameras for districtId:`, districtId);
      if (!districtId || !this.newItem?.entity_type || !this.newItem?.incident_type) {
        this.cameras = [];
        this.loadingCameras = false;
        return;
      }

      this.loadingCameras = true;

      try {
        const entityType = this.newItem.entity_type;
        const incidentType = this.newItem.incident_type;
        const url = `${CONSTANTS.url_test}/api/pine_apple/cameras/district/${districtId}?entity_type=${entityType}&incident_type=${incidentType}`;

        const response = await axios.get(url, {
          signal: currentController.signal,
        });

        // Check if this request was cancelled or if a newer request exists
        if (currentController.signal.aborted || this.currentCameraFetchId !== fetchId) {
          console.log(`⚠️ [Request #${fetchId}] Request cancelled or superseded`);
          return;
        }

        const data = response.data;

        // Only update if this is still the current request
        if (this.cameraFetchController === currentController && this.currentCameraFetchId === fetchId) {
          this.cameras = Array.isArray(data)
            ? data
                .map((camera) => ({
                  _id: camera._id,
                  name: camera.name,
                  detail: camera.detail,
                }))
                .sort((a, b) => a.name.localeCompare(b.name))
            : [];
          
          console.log(`✅ [Request #${fetchId}] โหลดกล้องสำเร็จ: ${this.cameras.length} กล้อง`);
        }
      } catch (error) {
        // Don't log error if request was cancelled or superseded
        if (axios.isCancel(error) || error.name === 'AbortError') {
          console.log(`⚠️ [Request #${fetchId}] ยกเลิกการโหลดกล้อง (มีการเรียกใหม่)`);
          return;
        }

        // Check if this request was cancelled or if a newer request exists
        if (currentController.signal.aborted || this.currentCameraFetchId !== fetchId) {
          return;
        }

        // Only update if this is still the current request
        if (this.cameraFetchController === currentController && this.currentCameraFetchId === fetchId) {
          if (error.response?.status === 404) {
            console.log(
              `⚠️ [Request #${fetchId}] ไม่พบกล้อง AI สำหรับ district ${districtId} (entity_type: ${this.newItem.entity_type}, incident_type: ${this.newItem.incident_type})`
            );
          } else {
            console.error(
              `❌ [Request #${fetchId}] เกิดข้อผิดพลาดในการโหลดกล้องสำหรับ district ${districtId}:`,
              error
            );
          }
          
          // Keep existing cameras if available, otherwise clear
          if (this.cameras.length === 0) {
            this.cameras = [];
          }
        }
      } finally {
        // Only clear loading if this is still the current request
        if (this.cameraFetchController === currentController && this.currentCameraFetchId === fetchId) {
          this.loadingCameras = false;
        }
      }
    },
    getCameraDetail(name) {
      const cam = this.cameras.find((c) => c.name === name);
      return cam ? cam.detail : "";
    },
    async fetchIncidentTypes() {
      const type = this.newItem.entity_type;
      if (!type) return;

      const lowerType = type.toLowerCase(); // vehicle, person, object
      try {
        const response = await fetch(`${CONSTANTS.url_test}/incident_type/${lowerType}`);
        if (!response.ok) throw new Error("โหลด incident_type ไม่สำเร็จ");

        const data = await response.json();
        this.incidentTypeOptions = data;
      } catch (err) {
        console.error("โหลด incident_type ล้มเหลว:", err);
        this.incidentTypeOptions = [];
      }
    },
    getAssetImagePath(nameOrigin) {
      try {
        if (!nameOrigin) throw new Error("no name");
        return require(`@/assets/images/Snapshot_cameras/${nameOrigin}.jpg`);
      } catch (e) {
        // fallback ถ้าไฟล์ไม่มีหรือชื่อว่าง
        return require("@/assets/images/non-camera.jpg");
      }
    },

    initCanvasDrawing() {
      this.$nextTick(() => {
        const canvas = document.getElementById("drawCanvas");
        const ctx = canvas.getContext("2d");

        if (!canvas || !ctx) return;

        this.drawAllPolygons(ctx, canvas);

        canvas.removeEventListener("mousedown", this.onMouseDown);
        canvas.removeEventListener("mousemove", this.onMouseMove);
        canvas.removeEventListener("mouseup", this.onMouseUp);

        canvas.addEventListener("mousedown", this.onMouseDown);
        canvas.addEventListener("mousemove", this.onMouseMove);
        canvas.addEventListener("mouseup", this.onMouseUp);
      });
    },
    onMouseDown(e) {
      const canvas = document.getElementById("drawCanvas");
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const color = document.getElementById("colorPicker").value;

      this.currentPolygon.push({ x, y, color });
      if (this.currentPolygon.length === 1) this.isDrawing = true;

      const ctx = canvas.getContext("2d");
      this.drawAllPolygons(ctx, canvas);
    },

    onMouseMove(e) {
      if (!this.isDrawing || this.currentPolygon.length === 0) return;

      const canvas = document.getElementById("drawCanvas");
      const ctx = canvas.getContext("2d");
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      this.drawAllPolygons(ctx, canvas);

      const last = this.currentPolygon[this.currentPolygon.length - 1];
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.strokeStyle = document.getElementById("colorPicker").value;
      ctx.stroke();
    },

    onMouseUp() {
      if (this.currentPolygon.length > 1) {
        this.isDrawing = false;
      }
    },
    beforeUnmount() {
      // Cancel any pending camera fetch requests
      if (this.cameraFetchController) {
        this.cameraFetchController.abort();
        this.cameraFetchController = null;
      }

      const canvas = document.getElementById("drawCanvas");
      if (canvas) {
        canvas.removeEventListener("mousedown", this.onMouseDown);
        canvas.removeEventListener("mousemove", this.onMouseMove);
        canvas.removeEventListener("mouseup", this.onMouseUp);
      }
    },

    drawPolygon(polygon, ctx) {
      if (polygon.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(polygon[0].x, polygon[0].y);
      ctx.strokeStyle = polygon[0].color;
      for (let i = 1; i < polygon.length; i++) {
        ctx.lineTo(polygon[i].x, polygon[i].y);
      }
      ctx.lineTo(polygon[0].x, polygon[0].y); // ปิด polygon
      ctx.stroke();
      ctx.closePath();
    },
    drawAllPolygons(ctx, canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      this.polygons.forEach((polygon) => this.drawPolygon(polygon, ctx));
      if (this.currentPolygon.length > 1) {
        this.drawPolygon(this.currentPolygon, ctx);
      }
    },
    finishPolygon() {
      if (this.currentPolygon.length > 2) {
        this.polygons.push([...this.currentPolygon]);
        this.currentPolygon = [];
        this.isDrawing = false;
        this.initCanvasDrawing(); // redraw
      }
    },
    clearPolygons() {
      this.polygons = [];
      this.currentPolygon = [];
      this.isDrawing = false;
      this.initCanvasDrawing(); // redraw
    },

    downloadPolygons() {
      const scaleX = TARGET_WIDTH / DRAW_WIDTH;
      const scaleY = TARGET_HEIGHT / DRAW_HEIGHT;

      const newPolygons = this.polygons.map((polygon, index) => ({
        id: index + 1,
        coordinates: polygon.map((p) => [p.x * scaleX, p.y * scaleY]),
        properties: {
          name: `Polygon ${index + 1}`,
          color: polygon[0]?.color || "#000000",
        },
      }));

      const blob = new Blob([JSON.stringify({ polygons: newPolygons }, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "polygons-data.json";
      a.click();
      URL.revokeObjectURL(url);
    },

    loadPolygons(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const fileData = JSON.parse(e.target.result);
          if (!Array.isArray(fileData.polygons)) {
            alert("Invalid file format.");
            return;
          }

          const canvas = document.getElementById("drawCanvas");
          const width = canvas?.width || 480;
          const height = canvas?.height || 270;

          const scaleBackX = width / 1920;
          const scaleBackY = height / 1080;

          this.polygons = fileData.polygons.map((p) =>
            p.coordinates.map(([x, y]) => ({
              x: x * scaleBackX,
              y: y * scaleBackY,
              color: p.properties.color,
            }))
          );

          this.currentPolygon = [];
          this.initCanvasDrawing();
        } catch (err) {
          alert("Error parsing file: " + err.message);
        }
      };

      reader.readAsText(file);
    },
    // openDrawLine(camera) {
    //   console.log("🎯 กล้องจากปุ่ม:", camera);

    //   // const fullCamera = this.cameras.find(
    //   //   (cam) => cam.camera_id_ai === camera.camera_id_ai
    //   // );

    //   // if (!fullCamera) {
    //   //   console.warn("ไม่พบกล้องจาก cameras:", camera.camera_id_ai);
    //   //   return;
    //   // }

    //   // // ✅ ใช้ชื่อเดิมที่ user เห็นจาก list (ชื่อจาก watchlist)
    //   // this.selectedDrawCamera = {
    //   //   _id: fullCamera._id,
    //   //   camera_id_ai: fullCamera.camera_id_ai,
    //   //   name: camera.name, // ← แก้ตรงนี้ เพื่อใช้ชื่อจาก cam ที่ user เห็นตอนกด
    //   //   name_origin: fullCamera.name,
    //   // };

    //   // this.showDrawLine = true;
    // },
    parseObjectTypes() {
      this.newItem.filters.object_type = this.objectTypeText
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== "");
    },
    validateId() {
      this.idTouched = true;
      this.idError = !this.newItem.id;
    },
    validateType() {
      this.typeTouched = true;
      this.typeError = !this.newItem.entity_type;
    },
    validateName() {
      this.nameTouched = true;
      this.nameError = !this.newItem.name;
    },
    validateIncidentType() {
      (this.typeIncidentTouched = true),
        (this.typeIncidentError = !this.newItem.incident_type);
    },

    handleCameraSelect() {
      // ไม่ต้องทำอะไร เพราะ selectedCameraId ถูกอัปเดตแล้ว
    },
    selectCameraRow(camera, index) {
      this.selectedCameraId = camera.name; // Set selected camera ID
      this.selectedCameraIndex = index; // Set selected row index

      // Change the button to "Delete" instead of "Add"
    },
    addCamera() {
      if (!this.selectedCameraId) return;

      // ตรวจสอบว่า name ยังไม่ถูกเพิ่ม
      // if (!this.newItem.filters.camera.includes(this.selectedCameraId)) {
      //   this.newItem.filters.camera.push(this.selectedCameraId);
      // }

      if (this.selectedCameraId === "*") {
        const allCameraNames = this.cameras.map((cam) => cam.name);
        const current = this.newItem.filters.camera;

        const newCameras = allCameraNames.filter((name) => !current.includes(name));
        this.newItem.filters.camera.push(...newCameras);
      } else {
        if (!this.newItem.filters.camera.includes(this.selectedCameraId)) {
          this.newItem.filters.camera.push(this.selectedCameraId);
        }
      }

      this.selectedCameraId = "";
    },
    removeCamera(index) {
      this.newItem.filters.camera.splice(index, 1);

      if (this.selectedCameraIndex === index) {
        this.selectedCameraId = "";
        this.selectedCameraIndex = null;
      }
    },
    // async fetchCameras() {
    //   try {
    //     const urls = [
    //       `${CONSTANTS.url_test}/cameras/district/67ca9ac5a6c6426e56e6524a`,
    //       `${CONSTANTS.url_test}/cameras/district/67ca9adaa6c6426e56e6524f`,
    //       `${CONSTANTS.url_test}/cameras/district/67ca9b60a6c6426e56e6526e`,
    //     ];

    //     // ใช้ Promise.all() เพื่อดึงข้อมูลพร้อมกัน
    //     const responses = await Promise.all(urls.map((url) => fetch(url)));
    //     console.log("📸 Responses:", responses);

    //     // แปลง response เป็น JSON
    //     const dataArrays = await Promise.all(responses.map((res) => res.json()));
    //     console.log("📸 Data Arrays:", dataArrays);

    //     // รวมข้อมูลจากทั้งสองแหล่ง
    //     this.cameras = dataArrays
    //       .flat()
    //       .map((camera) => ({
    //         _id: camera._id,
    //         name: camera.name,
    //         detail: camera.detail,
    //       }))
    //       .sort((a, b) => a.name.localeCompare(b.name)); // ✅ เรียงตามชื่อ

    //     console.log("📸 Fetched Cameras:", this.cameras);
    //   } catch (error) {
    //     console.error("❌ Error fetching cameras:", error);
    //   }
    // },

    addPlateNumber() {
      this.newItem.filters.lp_number.push(""); // เพิ่มค่าว่างใน array
    },
    removePlateNumber(index) {
      this.newItem.filters.lp_number.splice(index, 1); // ลบค่าออกจาก array
    },
    async fetchFiltersData() {
      try {
        const responses = await Promise.all([
          fetch(`${CONSTANTS.url_test}/get/vehicle_brand`),
          fetch(`${CONSTANTS.url_test}/get/vehicle_color`),
          fetch(`${CONSTANTS.url_test}/get/vehicle_type`),
          fetch(`${CONSTANTS.url_test}/get/upper_body_clothes_color`),
          fetch(`${CONSTANTS.url_test}/get/lower_body_clothes`),
          fetch(`${CONSTANTS.url_test}/get/upper_body_clothes`),
          fetch(`${CONSTANTS.url_test}/get/accessories`),
          fetch(`${CONSTANTS.url_test}/get/lower_body_clothes_color`),
          fetch(`${CONSTANTS.url_test}/get/object_type`),
        ]);

        const [
          carBrandsRes,
          vehicleColorsRes,
          vehicleTypesRes,
          clothingColorUppersRes,
          clothingTypeLowersRes,
          clothingTypeUppersRes,
          accessoriesRes,
          lowerBodyClothesColorRes,
          objectTypeRes,
        ] = await Promise.all(responses.map((res) => res.json()));

        this.carBrands = carBrandsRes;
        this.vehicleColors = vehicleColorsRes;
        this.vehicleTypes = vehicleTypesRes;
        this.clothingColorUppers = clothingColorUppersRes;
        this.clothingTypeLowers = clothingTypeLowersRes;
        this.clothingTypeUppers = clothingTypeUppersRes;
        this.accessorys = accessoriesRes;
        this.lowerBodyClothesColor = lowerBodyClothesColorRes;
        this.objectType = objectTypeRes;

        this.loadingData = false;
      } catch (error) {
        console.error("Error fetching data:", error);
        this.loadingData = false;
      }
    },

    resetForm() {
      this.newItem = {
        id: this.selectedFile?.id || "",
        name: this.selectedFile.name,
        entity_type: "",
        incident_type: "",
        effective_time_start: "",
        effective_time_end: "",
        effective_day_of_week: [],
        watchlist_enable: false,
        imageFile: null,
        filters: {
          camera: [],
          lp_number: [""],
          lp_province: [""],
          vehicle_brand: [],
          vehicle_color: [],
          vehicle_type: [],
          upper_body_clothes_color: [],
          lower_body_clothes: [],
          upper_body_clothes: [],
          lower_body_clothes_color: [],
          object_type: [],
          accessories: [],
        },
      };
      this.imagePreviewUrl = null;
      this.selectedCamera = "";
      this.selectedCameraId = "";
      this.selectedCameraIndex = null;
      this.selectedDistrict = "";
      this.matchedDistrictId = null;
      this.objectTypeText = "";
      this.typeError = false;
      this.nameError = false;
      this.idError = false;
      this.typeIncidentError = false;
    },
    async fetchRules() {
      try {
        const response = await fetch(`${CONSTANTS.url_test}/rules`);
        if (response.ok) {
          this.rules = await response.json();
        } else {
          console.error("Failed to fetch rules");
        }
      } catch (error) {
        console.error("Error fetching rules:", error);
      } finally {
        this.loadingRules = false;
      }
    },

    async fetchWatchlist() {
      try {
        const response = await fetch(`${CONSTANTS.url_test}/watchlist`);
        if (response.ok) {
          this.watchlist = await response.json();
        } else {
          console.error("Failed to fetch watchlist");
        }
      } catch (error) {
        console.error("Error fetching watchlist:", error);
      } finally {
        this.loadingWatchlist = false;
      }
    },
    toggleShowBody() {
      this.showBody = !this.showBody;
    },

    closeModal() {
      this.isClosing = true;
      setTimeout(() => {
        this.isClosing = false;
        this.$emit("close");
      }, 300);
    },

    cleanEmptyFields(obj) {
      const cleaned = {};

      for (const key in obj) {
        const value = obj[key];
        if (Array.isArray(value)) {
          if (value.length > 0 && value.some((v) => v !== "")) {
            cleaned[key] = value;
          }
        } else if (typeof value === "object" && value !== null) {
          const nested = this.cleanEmptyFields(value);
          if (Object.keys(nested).length > 0) {
            cleaned[key] = nested;
          }
        } else if (value !== "" && value !== null && value !== undefined) {
          cleaned[key] = value;
        }
      }

      return cleaned;
    },
    async submitForm() {
      this.validateId();
      this.validateType();
      this.validateName();
      this.validateIncidentType();

      if (this.idError || this.typeError || this.nameError || this.typeIncidentError) {
        Swal.fire({
          position: "top-end",
          icon: "warning",
          title: `บันทึกล้มเหลว`,
          text: "กรุณากรอกข้อมูลให้ครบถ้วน",
          showConfirmButton: false,
          timer: 2000,
        });
        return;
      }

      try {
        const cleanedFilters = this.cleanEmptyFields(this.newItem.filters);

        if (this.newItem.entity_type === "PERSON" && this.newItem.imageFile) {
          // ✅ ส่งแบบ FormData พร้อมแนบ image
          const formData = new FormData();
          formData.append("filters", JSON.stringify(cleanedFilters));
          formData.append("entity_type", this.newItem.entity_type);
          formData.append("incident_type", this.newItem.incident_type);
          formData.append("id", this.newItem.id);
          formData.append("name", this.newItem.name);
          formData.append("watchlist_enable", this.newItem.watchlist_enable);
          formData.append("effective_time_start", this.newItem.effective_time_start);
          formData.append("effective_time_end", this.newItem.effective_time_end);
          formData.append(
            "effective_day_of_week",
            JSON.stringify(this.newItem.effective_day_of_week)
          );
          formData.append("image", this.newItem.imageFile); // ✅ แนบรูปภาพ

          const response = await fetch(`${CONSTANTS.url_test}/watchlist_img`, {
            method: "POST",
            body: formData,
          });

          if (!response.ok) throw new Error("อัปโหลดไม่สำเร็จ");
        } else {
          // ✅ กรณีทั่วไปที่ไม่แนบไฟล์ (เช่น VEHICLE, OBJECT)
          const dataToSend = {
            ...this.newItem,
            filters: cleanedFilters,
          };

          const response = await fetch(`${CONSTANTS.url_test}/watchlist`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dataToSend),
          });

          if (!response.ok) throw new Error("บันทึกไม่สำเร็จ");
          const result = await response.json();
          if (result && result._id) {
            this.newItem._id = result._id;
          }
        }

        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "บันทึกสำเร็จ",
          showConfirmButton: false,
          timer: 1500,
        });

        this.$emit("itemCreated");
        this.closeModal();
        await this.fetchWatchlist();
        await this.fetchRules();
      } catch (error) {
        console.error("❌ Error:", error);
        Swal.fire({
          position: "top-end",
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          showConfirmButton: false,
          timer: 2000,
        });
      }
    },

    async deleteItem() {
      this.isCheckingIncident = true;

      try {
        const incidentRes = await fetch(
          `${CONSTANTS.url_test}/incident_data?rule_id=${this.selectedFile.id}`
        );
        const incidents = await incidentRes.json();

        if (Array.isArray(incidents) && incidents.length > 0) {
          const incidentList = incidents.map((incident, index) => {
            const priorityMap = {
              1: "ปกติ",
              2: "ปานกลาง",
              3: "ความเสี่ยงสูง",
              4: "วิกฤต",
            };
            const stateMap = {
              "new": "รอดำเนินการ",
              "In progress": "กำลังปฏิบัติงาน",
              "success": "แล้วเสร็จ",
            };
            const priorityText = priorityMap[incident.priority] || `ไม่ระบุ (${incident.priority})`;
            const stateText = stateMap[incident.state] || `ไม่ระบุ (${incident.state})`;
            const triggerTime = new Date(incident.trigger_time).toLocaleString("th-TH");

            return `
              <tr style="font-family: Sarabun, sans-serif; font-size:14px;">
                <td><input type="checkbox" id="incident-${incident.id}" value="${incident.id}" /></td>
                <td style="text-align: center;">${index + 1}</td>
                <td style="text-align: left;"><label for="incident-${incident.id}">${incident.description}</label></td>
                <td><label for="incident-${incident.id}">${priorityText}</label></td>
                <td><label for="incident-${incident.id}">${stateText}</label></td>
                <td><label for="incident-${incident.id}">${triggerTime}</label></td>
                <td style="text-align: left;"><label for="incident-${incident.id}">${incident.location}</label></td>
              </tr>
            `;
          }).join('');

          const result = await Swal.fire({
            icon: "warning",
            title: "ไม่สามารถลบรายการเฝ้าระวังได้",
            html: `
            <style>
                .card::-webkit-scrollbar {
                  width: 8px;
                }

                .card::-webkit-scrollbar-track {
                  background: #f1f1f1;
                }

                .card::-webkit-scrollbar-thumb {
                  background-color: #888;
                  border-radius: 4px;
                }

                .card::-webkit-scrollbar-thumb:hover {
                  background-color: #555;
                }

                .card {
                  scrollbar-width: thin;
                  scrollbar-color: #888 #f1f1f1;
                }
              </style>
              <div style="font-family: Sarabun, sans-serif;">
                <p>มี <strong>${incidents.length}</strong> เหตุการณ์ที่ยังเชื่อมโยงกับรายการนี้:</p>
                <div class="card" style="max-height: 400px; overflow-y: auto; font-size:14px;">
                  <table style="width: 100%; border-collapse: collapse;">
                    <thead style="position: sticky; top: 0; background-color: #f1f1f1; z-index: 1;">
                      <tr>
                        <th><input type="checkbox" id="select-all-checkbox" /></th>
                        <th>ลำดับ</th>
                        <th>เหตุการณ์</th>
                        <th>ความสำคัญ</th>
                        <th>สถานะ</th>
                        <th>เวลาแจ้ง</th>
                        <th>สถานที่เกิดเหตุ</th>
                      </tr>
                    </thead>
                    <tbody>${incidentList}</tbody>
                  </table>
                </div>
              </div>
            `,
            showCancelButton: true,
            confirmButtonText: "ลบเหตุการณ์",
            cancelButtonText: "ยกเลิก",
            confirmButtonColor: "#dc3545",
            cancelButtonColor: "#6c757d",
            width: '60vw',
            didOpen: () => {
              const selectAll = document.getElementById('select-all-checkbox');
              if (selectAll) {
                selectAll.addEventListener('change', function () {
                  const all = document.querySelectorAll('input[type="checkbox"][id^="incident-"]');
                  all.forEach(cb => cb.checked = this.checked);
                });
              }
            },
          });

          if (result.isConfirmed) {
            const selectedIncidents = incidents.filter(incident => {
              const checkbox = document.getElementById(`incident-${incident.id}`);
              return checkbox && checkbox.checked;
            });

            if (selectedIncidents.length > 0) {
              Swal.fire({
                title: "กำลังลบเหตุการณ์...",
                html: `กรุณารอสักครู่ กำลังลบเหตุการณ์ที่เลือก...`,
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
              });

              const deletedCount = await this.deleteIncidentsInBatchesWithDelay(selectedIncidents, 50, 200);

              Swal.fire({
                icon: "success",
                title: "ลบเหตุการณ์ที่เลือกสำเร็จ",
                html: `ลบไปแล้ว <strong>${deletedCount}</strong> รายการ`,
                position: "top-end",
                timer: 2000,
                showConfirmButton: false,
              });

            } else {
              Swal.fire({
                icon: "info",
                title: "ไม่พบเหตุการณ์ที่เลือก",
                text: "กรุณาเลือกเหตุการณ์ที่ต้องการลบ",
              });
            }
          }

          return;
        }

        // ถ้าไม่มี incident ผูกไว้ → ลบ watchlist ได้เลย
        const confirmDelete = await Swal.fire({
          html: `คุณต้องการลบรายการเฝ้าระวัง <strong>${this.selectedFile.name}</strong> หรือไม่?`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "ลบ",
          cancelButtonText: "ยกเลิก",
          confirmButtonColor: "#dc3545",
          cancelButtonColor: "#6c757d",
        });

        if (!confirmDelete.isConfirmed) return;

        const response = await fetch(
          `${CONSTANTS.url_test}/watchlist/${this.selectedFile.id}`,
          { method: "DELETE" }
        );

        if (response.ok) {
          Swal.fire({
            icon: "success",
            title: `ลบรายการ ${this.selectedFile.name} สำเร็จ`,
            position: "top-end",
            timer: 1500,
            showConfirmButton: false,
          });
          this.resetForm();
        } else {
          Swal.fire({
            icon: "error",
            title: "ไม่สามารถลบได้",
            text: "เกิดข้อผิดพลาด",
          });
        }

      } catch (error) {
        console.error("ลบ watchlist ล้มเหลว:", error);
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message || "ไม่สามารถลบได้",
        });
      } finally {
        this.isCheckingIncident = false;
      }
    },

    async deleteIncidentsInBatchesWithDelay(incidents, batchSize = 50, delayMs = 200) {
      let total = incidents.length;
      let deleted = 0;

      for (let i = 0; i < total; i += batchSize) {
        const batch = incidents.slice(i, i + batchSize);

        await Promise.all(
          batch.map(async (incident) => {
            const res = await fetch(`${CONSTANTS.url_test}/incident/${incident.id}`, {
              method: "DELETE",
            });
            if (res.ok) {
              deleted++;
            } else {
              console.warn(`❌ ลบไม่สำเร็จ: ${incident.id}`);
            }
          })
        );

        // แสดงผลความคืบหน้าใน Swal (ถ้ามี)
        Swal.update({
          html: `กำลังลบเหตุการณ์... <b>${deleted}</b> / ${total} รายการ`,
        });

        // ✅ รอ delay ก่อนทำ batch ถัดไป
        if (i + batchSize < total) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }

      return deleted;
    },

    async updateForm() {
      this.validateId();
      this.validateType();
      this.validateName();
      this.validateIncidentType();

      if (this.idError || this.typeError || this.nameError || this.typeIncidentError) {
        Swal.fire({
          position: "top-end",
          icon: "warning",
          title: `บันทึกล้มเหลว`,
          text: "กรุณากรอกข้อมูลให้ครบถ้วน",
          showConfirmButton: false,
          timer: 2000,
        });
        return;
      }

      try {
        const cleanedFilters = this.cleanEmptyFields(this.newItem.filters);

        if (this.newItem.entity_type === "PERSON" && this.newItem.imageFile) {
          // ✅ ส่งแบบ FormData พร้อมแนบ image
          const formData = new FormData();
          formData.append("filters", JSON.stringify(cleanedFilters));
          formData.append("entity_type", this.newItem.entity_type);
          formData.append("incident_type", this.newItem.incident_type);
          formData.append("id", this.newItem.id);
          formData.append("name", this.newItem.name);
          formData.append("watchlist_enable", this.newItem.watchlist_enable);
          formData.append("effective_time_start", this.newItem.effective_time_start);
          formData.append("effective_time_end", this.newItem.effective_time_end);
          formData.append(
            "effective_day_of_week",
            JSON.stringify(this.newItem.effective_day_of_week)
          );
          formData.append("image", this.newItem.imageFile); // ✅ แนบรูปภาพ

          const response = await fetch(`${CONSTANTS.url_test}/${this.selectedFile.id}`, {
            method: "PATCH",
            body: formData,
          });

          if (!response.ok) throw new Error("อัปโหลดไม่สำเร็จ");
        } else {
          // ✅ กรณีทั่วไปที่ไม่แนบไฟล์ (เช่น VEHICLE, OBJECT)
          const dataToSend = {
            ...this.newItem,
            filters: cleanedFilters,
          };

          const response = await fetch(
            `${CONSTANTS.url_test}/watchlist/${this.selectedFile.id}`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(dataToSend),
            }
          );

          if (!response.ok) throw new Error("บันทึกไม่สำเร็จ");
        }

        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "บันทึกสำเร็จ",
          showConfirmButton: false,
          timer: 1500,
        });
        this.$emit("itemCreated");
        this.closeModal();
        await this.fetchWatchlist();
        await this.fetchRules();
      } catch (error) {
        console.error("❌ Error:", error);
        Swal.fire({
          position: "top-end",
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          showConfirmButton: false,
          timer: 2000,
        });
      }
    },
  },
};
