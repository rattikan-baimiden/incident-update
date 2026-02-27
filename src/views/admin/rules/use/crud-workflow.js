import { ref, computed, onMounted, watch,reactive } from "vue";
import axios from "axios";
import Swal from "sweetalert2";
import { v4 as uuidv4 } from 'uuid';
import { CONSTANTS } from "@/constants";
import { VueFlow } from "@vue-flow/core";
import LineModel from "./workflow-nodes/Line.vue";
import ProcedureModal from "./workflow-nodes/Procedure-modal.vue";

export default {
  components: {
    VueFlow,
    LineModel,
    ProcedureModal,
  },
  props: {
    selectedFile: {
      type: Object,
      required: true,
    },
  },
  mounted() {
    console.log("File ID in Workflow:", this.selectedFile.id);
    this.$nextTick(() => {
      const vueFlow = this.$refs.vueFlow;
      if (vueFlow) {
        vueFlow.on("node-drag-start", (event, node) => {
          console.log("🚀 Dragging Node:", node);
        });
        vueFlow.on("node-drag-stop", this.onNodeDragStop);
      } else {
        console.log("Vue Flow component not found!");
      }
    });

    const urlParams = new URLSearchParams(window.location.search);
  const permission = urlParams.get("permission");

  if (permission) {
    localStorage.setItem("permission", permission);
  }

  // ใช้ค่าจาก localStorage
  const storedPermission = localStorage.getItem("permission");
  this.userPermissions = storedPermission?.split(",").map(Number) || [];
    console.log("User permissions:", this.userPermissions);
  },
  data() {
    return {
      clicks: 0,
      timer: null,
      isModalOpen: false,
      selectedNode: null,
      userPermissions: []
    };
  },
  methods: {
    onNodeDragStop(event, node) {
      console.log("🚀 Drag Stopped!");
      console.log("Event:", event);
      // console.log("Node:", event.node.data.label); // 🔥 ตรวจสอบว่ามีค่า node หรือไม่
      // console.log("Id:", event.node.id)

      // node = event.node;

      if (!node || !node.id) {
        // console.error("❌ Invalid node data:", node);
        return;
      }

      // 🔹 อัปเดตตำแหน่งของโหนด
      this.nodes = this.nodes.map((n) =>
        n.id === node.id ? { ...n, position: node.position } : n
      );
    },
    // เมื่อผู้ใช้ปล่อยโหนดให้แสดงตำแหน่ง
    onNodeMouseUp(event, node) {
      console.log("Node dropped at: ", node.position);
    },

    closeModal() {
      this.isModalOpen = false;
      this.clicks = 0; // รีเซ็ต clicks เมื่อปิด modal
    },
  },
  computed: {
    hasEditPermission() {
      return this.userPermissions.includes(77);
    },
    isReadOnlyPermission() {
      return this.userPermissions.includes(76) && !this.hasEditPermission;
    },
  },

  setup(props) {
    const nodes = ref([]);
    const edges = ref([]);
    const zoom = ref(1);
    const center = ref({ x: 250, y: 250 });
    const sidebarItems = ref([]);
    const searchQuery = ref("");
    const isModalOpen = ref(false);
    const selectedNode = ref(null);
    let lastNodeId = "1";
    let lastNodeY = 0;
    let nodeCounter = 2;
    const procedureId = ref(null);

    // ใช้ computed เพื่อติดตาม selectedFile แบบ reactive
    const selectedFileId = computed(() => props.selectedFile.id);
    const procedureDetails = reactive({});

    const ensureBoundaryNodes = () => {
      const hasStart = nodes.value.some(n => n.data?.originalId === "20");
      const hasEnd   = nodes.value.some(n => n.data?.originalId === "19");

      if (!hasStart) {
        nodes.value.unshift({
          id: "20",
          data: { label: "เริ่มต้น", name: "start", originalId: "20" },
          position: { x: 250, y: 0 },
        });
      }
      if (!hasEnd) {
        nodes.value.push({
          id: "19",
          data: { label: "ปิดเหตุการณ์", name: "Close Incident", originalId: "19" },
          position: { x: 250, y: 600 },
        });
      }
    };

    const handleNodeClick = (event) => {
      const nodeId = event.node.id;
      selectedNode.value = event.node;
      isModalOpen.value = true;

      if (event.node.data?.originalId === '6') {
        const detail = event.node.data.detail || {};

        procedureDetails[nodeId] = {
          procedure_id: detail.procedure_id || null,
          procedure_name: detail.procedure_name || "",
          question_workflow: detail.question_workflow || "",
          option: detail.option || "",
        };
      }
    };

    const loadWorkflowByFileId = async () => {
      try {
        if (!selectedFileId.value) {
          console.warn("No selected file ID provided.");
          return;
        }

        // 🔹 1. ดึง rules เพื่อละ workflow_id
        const ruleRes = await axios.get(`${CONSTANTS.url_test}/rules/${selectedFileId.value}`);
        const workflowId = ruleRes.data.workflow_id;
        if (!workflowId) {
          throw new Error("Workflow ID not found in rules");
        }

        // 🔹 2. ดึง workflow ตาม _id (คือ workflowId จาก rule)
        const workflowRes = await axios.get(`${CONSTANTS.url_test}/workflows?id=${workflowId}`);
        const workflow = workflowRes.data;

        if (!workflow?.data || !Array.isArray(workflow.data)) {
          throw new Error("Workflow data not found");
        }

        // 🔹 3. สร้าง nodes จาก workflow.data
        const workflowNodes = workflow.data.map((item) => {
        const id = item.id?.toString();
        const isYes = item.workflowType_id?.id === "21";
        const isNo = item.workflowType_id?.id === "22";

        // คำนวณ parentId: หาโหนดที่อยู่ใกล้ ๆ และเป็นประเภท Procedure
        const parentId = (() => {
          if (!item.position) return null;

          const procedureNode = workflow.data.find((node) =>
            node.workflowType_id?.id === "6" &&
            Math.abs(node.position?.x - item.position?.x) < 120 &&
            Math.abs(node.position?.y - item.position?.y) < 200
          );
          return procedureNode?.id?.toString() || null;
        })();

        const isYesNo = item.workflowType_id?.name === "Yes" || item.workflowType_id?.name === "No";

        return {
          id,
          data: {
            label:
              item.workflowType_id?.id === "6"
                ? item.config?.procedure_name || getThaiLabel(item.workflowType_id?.id, item.workflowType_id?.name)
                : getThaiLabel(item.workflowType_id?.id, item.workflowType_id?.name),
            originalId:
              item.workflowType_id?.id ||
              (isYesNo ? `${item.workflowType_id?.name.toLowerCase()}-node` : id),
            detail: {
              ...item.config,
              group_id: item.config?.group_id || "",
              message: item.config?.massage || "",
              img: item.config?.img || null,
            },
            dispatchType: item.config?.dispatchType_id?.list?.name || null,
            subject: item.config?.subject || null,
            procedureName: item.config?.procedure_name || null,
            questionWorkflow: item.config?.question_workflow || null,
            option: item.config?.option || null,
            isChildOf: (isYes || isNo) ? parentId : null,
          },
          position: item.position || { x: 250, y: 100 },
        };
      });


        // 🔹 4. ดึง edges จาก workflows_id
        const edgesRes = await axios.get(`${CONSTANTS.url_test}/workflow_edges?workflows_id=${workflowId}`);
        const edgesData = edgesRes.data?.data || [];

        const workflowEdges = edgesData.map((edge) => ({
          id: edge.config_id,
          source: edge.source,
          target: edge.target,
          animated: edge.animated || false,
        }));

        // 🔹 5. เซ็ตค่าใน UI
        nodes.value = workflowNodes;
        edges.value = workflowEdges;

        lastNodeId = nodes.value[nodes.value.length - 1]?.id || "1";
        lastNodeY = nodes.value[nodes.value.length - 1]?.position?.y || 0;
        nodeCounter = parseInt(lastNodeId) + 1;
        ensureBoundaryNodes();
        console.log("✅ Loaded workflows & edges with new structure");

      } catch (error) {
        console.log("ไม่มีโครงสร้างปฏิบัติการ");
        nodes.value = [
          {
            id: "20",
            data: {
              label: "เริ่มต้น",   // ใช้แสดงในหน้าจอ
              name: "start",       // ใช้เก็บลง backend
              originalId: "20",
            },
            position: { x: 250, y: 0 },
          },
          {
            id: "19",
            data: {
              label: "ปิดเหตุการณ์",
              name: "Close Incident",
              originalId: "19",
            },
            position: { x: 250, y: 600 },
          },
        ];
        edges.value = [];
        ensureBoundaryNodes();
      }
    };


    // เรียกใช้งาน loadWorkflowByFileId เมื่อ selectedFileId เปลี่ยน
    watch(
      () => selectedFileId.value,
      () => {
        loadWorkflowByFileId();
      },
      { immediate: true }
    );

    watch(
      [nodes, edges],
      () => {
        localStorage.setItem("workflowNodes", JSON.stringify(nodes.value));
        localStorage.setItem("workflowEdges", JSON.stringify(edges.value));
      },
      { deep: true }
    );

    // const procedureItem = ref({
    //   id: "procedure1",
    //   name: "Procedure",
    // });

    onMounted(async () => {
      const savedNodes = localStorage.getItem("workflowNodes");
      const savedEdges = localStorage.getItem("workflowEdges");

      nodes.value = nodes.value || []; // Ensure nodes is an array
      edges.value = edges.value || [];

      if (savedNodes) {
        nodes.value = JSON.parse(savedNodes);
        lastNodeId = nodes.value[nodes.value.length - 1]?.id || "1";
        lastNodeY = nodes.value[nodes.value.length - 1]?.position?.y || 0;
        nodeCounter = parseInt(lastNodeId) + 1;
      } else if (!savedNodes) {
        nodes.value = [
          { id: "20", data:{ label:"เริ่มต้น", name:"start", originalId:"20" }, position:{ x:250, y:0 } },
          { id: "19", data:{ label:"ปิดเหตุการณ์", name:"Close Incident", originalId:"19" }, position:{ x:250, y:600 } },
        ];
        ensureBoundaryNodes();
        // อัปเดตตัวนับให้สัมพันธ์กับ nodes ปัจจุบัน
        lastNodeId = nodes.value[nodes.value.length - 1]?.id || "1";
        lastNodeY  = nodes.value[nodes.value.length - 1]?.position?.y || 0;
        nodeCounter = (parseInt(lastNodeId, 10) || 1) + 1;
      }

      if (savedEdges) {
        edges.value = JSON.parse(savedEdges);
      }

      try {
        // โหลด sidebarItems
        const response = await fetch(`${CONSTANTS.url_test}/workflow_type`);
        const data = await response.json();
        console.log(data);

        sidebarItems.value = data
          .filter((item) => item.name !== "Wait for dynamic procedure steps" )
          .map((item) => ({
            id: item.id,
            name: item.name,
            icon: item.icon,
            id_category: item.category_id.id,
            name_category: item.category_id.name,
          }));
      } catch (error) {
        console.error("Error fetching workflow types:", error);
      }

      // โหลด workflow เริ่มต้น
      loadWorkflowByFileId();
    });

    const categorizedItems = computed(() => {
      return sidebarItems.value.reduce((categories, item) => {
        if (!categories[item.name_category]) {
          categories[item.name_category] = [];
        }
        categories[item.name_category].push(item);
        return categories;
      }, {});
    });

    const filteredItems = computed(() => {
      const result = {};
    
      for (const categoryName in categorizedItems.value) {
        const items = categorizedItems.value[categoryName];
    
        // กรองออก "Send an email" และตามด้วย filter ตาม searchQuery
        const filtered = items
          .filter((item) => item.name !== "Send an email" && item.name !== "Trigger alarm" && item.name !== "Dispatch to" && item.name !== "start")
          .filter((item) => {
            if (!searchQuery.value) return true;
            const q = searchQuery.value.toLowerCase();
            return (
              item.name.toLowerCase().includes(q) ||
              item.name_category.toLowerCase().includes(q)
            );
          });
    
        if (filtered.length) {
          result[categoryName] = filtered;
        }
      }
    
      return result;
    });
    

    const handleDragStart = (item, event) => {
      event.dataTransfer.setData("item", JSON.stringify(item));
    };
    const handleConnect = (params) => {
      if (!params || !params.source || !params.target) {
        console.error("Invalid connection parameters:", params);
        return;
      }

      const sourceNode = nodes.value.find(n => n.id === params.source);
      const targetNode = nodes.value.find(n => n.id === params.target);

      if (!sourceNode || !targetNode) {
        console.warn("Missing source or target node");
        return;
      }

      // ✅ เงื่อนไขพิเศษ: "ไม่ใช่" ต้องเชื่อมกับ "Close Incident" เท่านั้น
      if (sourceNode.data?.label === "ไม่ใช่" && targetNode.data?.originalId !== '19') {
        Swal.fire({
          icon: "warning",
          title: "ไม่สามารถเชื่อมต่อได้",
          text: 'กิจกรรม "ไม่ใช่" สามารถเชื่อมต่อกับ "ปิดเหตุการณ์" เท่านั้น',
          timer: 2000,
          showConfirmButton: false,
        });
        return;
      }

      // ✅ ตรวจสอบจำนวนเส้นเชื่อมจาก source
      const sourceOutgoing = edges.value.filter(e => e.source === params.source);
      const targetIncoming = edges.value.filter(e => e.target === params.target);

      const isProcedureYesNo =
        sourceNode.data?.originalId === "6" &&
        sourceNode.data?.detail?.option === "yesNo";

      const isCloseIncident = targetNode.data?.originalId === "19";

      // ✅ จำกัดการเชื่อมต่อจาก source (ยกเว้น yesNo ซึ่งได้ 2 เส้น)
      if (!isProcedureYesNo && sourceOutgoing.length >= 1) {
        Swal.fire({
          icon: "warning",
          title: "เชื่อมต่อไม่ได้",
          text: "กิจกรรมต้นทางนี้มีการเชื่อมต่ออยู่แล้ว",
          timer: 1500,
          showConfirmButton: false,
        });
        return;
      }

      if (isProcedureYesNo && sourceOutgoing.length >= 2) {
        Swal.fire({
          icon: "warning",
          title: "เชื่อมต่อไม่ได้",
          text: 'กิจกรรม "ขั้นตอนการดำเนินการ" ที่มีตัวเลือก "ใช่/ไม่ใช่" สามารถเชื่อมต่อได้ 2 เส้นเท่านั้น',
          timer: 1500,
          showConfirmButton: false,
        });
        return;
      }

      // ✅ จำกัดการเชื่อมต่อเข้า target (ยกเว้น Close Incident)
      if (!isCloseIncident && targetIncoming.length >= 1) {
        Swal.fire({
          icon: "warning",
          title: "เชื่อมต่อไม่ได้",
          text: "กิจกรรมปลายทางนี้มีการเชื่อมต่อเข้าอยู่แล้ว",
          timer: 1500,
          showConfirmButton: false,
        });
        return;
      }

      // ✅ อนุญาตให้เชื่อมต่อ
      edges.value.push({
        id: `${params.source}-${params.target}`,
        source: params.source,
        target: params.target,
        animated: false,
      });
    };

    const clearAllNodes = async () => {
      if (!selectedFileId.value) {
        console.warn("No selected file ID provided.");
        return;
      }

      try {
        selectedNode.value = null;
        nodes.value = [
          { id:"20", data:{ label:"เริ่มต้น", name:"start", originalId:"20" }, position:{ x:250, y:0 } },
          { id:"19", data:{ label:"ปิดเหตุการณ์", name:"Close Incident", originalId:"19" }, position:{ x:250, y:600 } },
        ];
        ensureBoundaryNodes();

        // ✅ เคลียร์ edges ทั้งหมด
        edges.value = [];

        // ✅ รีเซ็ตค่าเกี่ยวกับ node counter
        lastNodeId = "1";
        lastNodeY = 0;
        nodeCounter = 2;

        // ✅ ล้าง localStorage (ถ้าคุณใช้สำหรับเก็บ workflow ชั่วคราว)
        localStorage.removeItem("workflowNodes");
        localStorage.removeItem("workflowEdges");

      } catch (error) {
        console.error(
          "❌ Error clearing workflows, edges, and procedures:",
          error.response?.data || error.message
        );

        Swal.fire({
          position: "top-end",
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: "ไม่สามารถลบข้อมูลได้",
          showConfirmButton: true,
        });
      }
    };

    const getThaiLabel = (id, name) => {
      const thaiLabels = {
        "20": "เริ่มต้น",
        "1": "ส่งไลน์",
        "2": "ส่งอีเมล",
        "3": "แจ้งเตือน",
        "4": "ส่งต่อผู้ใช้งาน",
        "5": "รอดำเนินการขั้นตอนปฏิบัติเสร็จสิ้น",
        "6": "ขั้นตอนการดำเนินการ",
        "19": "ปิดเหตุการณ์",
        "21": "ใช่",
        "22": "ไม่ใช่",
      };

      return thaiLabels[id] || name || "ไม่ทราบชื่อ";
    };

    const handleDrop = (event) => {
      try {
        const raw = event.dataTransfer.getData("item");
        if (!raw) {
          console.log("⚠️ ไม่มีข้อมูล item ที่ drop เข้ามา");
          return;
        }

        const item = JSON.parse(raw);

        // ตรวจสอบว่าเป็นโหนดที่ถูกต้อง
        if (!item || !item.id || !item.name) {
          console.log("⚠️ ข้อมูลที่ drop ไม่ใช่ workflow node ที่ถูกต้อง:", item);
          return;
        }

        const newNodeId = `${nodeCounter++}`;
        const newPositionY = lastNodeY + 150;

        const newNode = {
          id: newNodeId,
          id_node: uuidv4(),
          data: {
            label: getThaiLabel(item.id, item.name),
            name: item.name,
            originalId: item.id,
          },
          position: { x: Math.random() * 500, y: Math.random() * 500 },
        };

        nodes.value.push(newNode);
        ensureBoundaryNodes();
        lastNodeId = newNodeId;
        lastNodeY = newPositionY;
      } catch (err) {
        console.warn("❌ ไม่สามารถ drop item ได้:", err.message);
      }
    };


    // const handleDrop = (event) => {
    //   const item = JSON.parse(event.dataTransfer.getData("item"));

    //   const newNodeId = `${nodeCounter++}`;
    //   const newPositionY = lastNodeY + 150;

    //   // const newNode = {
    //   //   id: newNodeId,
    //   //   data: { label: item.name },
    //   //   position: { x: Math.random() * 500, y: Math.random() * 500 },
    //   // };

    //   const newNode = {
    //     id: newNodeId,
    //     id_node: uuidv4(),
    //     data: {
    //       label: getThaiLabel(item.id, item.name), // ✅ แสดงบนหน้าจอ
    //       name: item.name,                         // ✅ ภาษาอังกฤษ
    //       originalId: item.id,
    //     },
    //     position: { x: Math.random() * 500, y: Math.random() * 500 },
    //   };


    //   console.log("New node:", newNode);

  
    //   // ใช้ nodes.value ในการเพิ่มโหนดใหม่
    //   nodes.value.push(newNode);

    //   lastNodeId = newNodeId;
    //   lastNodeY = newPositionY;
    // };

    const updateProcedureId = (id) => {
      if (selectedNode.value && selectedNode.value.data) {
        if (!selectedNode.value.data.detail) {
          selectedNode.value.data.detail = {};
        }

        selectedNode.value.data.detail.procedure_id = id;
        console.log("📌 บันทึก procedure_id ลงใน node:", id);

        // ✅ อัปเดตกลับเข้า nodes.value เพื่อให้ Vue รีเฟรช
        const index = nodes.value.findIndex(n => n.id === selectedNode.value.id);
        if (index !== -1) {
          nodes.value.splice(index, 1, structuredClone(selectedNode.value));
          console.log("🔄 อัปเดต node ใน nodes.value แล้ว");
        }
      }
    };

    const handleUpdateNodeDetail = ({ nodeId, newDetail }) => {
      const node = nodes.value.find(n => n.id === nodeId);
      if (node && node.data) {
        node.data.detail = { ...node.data.detail, ...newDetail };

        // บังคับ Vue รี render
        const index = nodes.value.findIndex(n => n.id === nodeId);
        if (index !== -1) {
          nodes.value.splice(index, 1, structuredClone(node));
        }

        if (selectedNode.value?.id === nodeId) {
          selectedNode.value = structuredClone(node);
        }
      }
    };

  const saveWorkflow = async () => {
    try {
      if (!selectedFileId.value) {
        console.warn("⚠ No selected file ID provided.");
        return;
      }
     
      // STEP 1: ดึง rules ทั้งหมด แล้วหา rule ที่ตรงกับ selectedFileId
      const responseRules = await axios.get(`${CONSTANTS.url_test}/rules`);
      const existingRules = responseRules.data || [];
      const matchedRule = existingRules.find(rule => rule.id === selectedFileId.value);

      if (!matchedRule) {
        console.warn("❌ ไม่พบ rules ที่มี id:", selectedFileId.value);
        return;
      }

      const workflowIdFromRule = matchedRule.workflow_id;

    // STEP 2: ดึง workflow เดิม (ถ้ามี)
      let existingWorkflows = [];
      if (workflowIdFromRule) {
        try {
          const response = await axios.get(`${CONSTANTS.url_test}/workflows?id=${workflowIdFromRule}`);
          existingWorkflows = response.data?.data || [];
        } catch (err) {
          console.log("⚠ ไม่พบ workflows จาก workflow_id:", workflowIdFromRule);
        }
      }

      // STEP 3: จัดเรียง node.id ใหม่ และสร้าง newWorkflows
      // let sortedNodes = [...nodes.value];

      // // บังคับตำแหน่งเริ่มต้นและปิดเหตุการณ์
      // const startNode = sortedNodes.find(n => n.data.originalId === "20");
      // const endNode = sortedNodes.find(n => n.data.originalId === "19");

      // sortedNodes = sortedNodes
      //   .filter(n => n.data.originalId !== "20" && n.data.originalId !== "19")
      //   .sort((a, b) => a.position.y - b.position.y);

      // if (startNode) {
      //   sortedNodes.unshift(startNode);
      // }
      // if (endNode) {
      //   sortedNodes.push(endNode);
      // }

      // เรียงตามการเชื่อมต่อจาก start
      // STEP 3: ตรวจสอบ edge ที่ไม่สมบูรณ์ก่อนจัดเรียง node
      const sortedNodes = [...nodes.value].sort((a, b) => a.position.y - b.position.y);


      // const sortedNodes = sortNodesByConnection("20", nodes.value, edges.value); // "20" คือ id ของโหนดเริ่มต้น

      const idMap = {};
      sortedNodes.forEach((node, index) => {
        const newId = (index + 1).toString(); // เริ่มจาก 1
        idMap[node.id] = newId;
      });


      const newWorkflows = sortedNodes.map((node) => {
        const newId = idMap[node.id];
        const oldNode = existingWorkflows.find(wf => wf.id === node.id) || {};
        const detail = node.data.detail || oldNode.config?.detail || {};
        const isProcedureNode = node.data.originalId === "6";

        const rawConfig = {
          configWorkflow_id: oldNode.config?.configWorkflow_id || newId,
          ...(isProcedureNode && {
            procedure_id: typeof detail.procedure_id === "object"
              ? detail.procedure_id?.procedure_id
              : detail.procedure_id || oldNode.config?.procedure_id || null,
            procedure_name: detail.procedure_name || oldNode.config?.procedure_name || null,
            question_workflow: detail.question_workflow || oldNode.config?.question_workflow || null,
            option: detail.option || oldNode.config?.option || null,
          }),
          dispatch_id: detail.dispatch_id || oldNode.config?.dispatch_id || null,
          dispatch_role_id: detail.dispatch_role_id || oldNode.config?.dispatch_role_id || null,
          group_id: detail.group_id || oldNode.config?.group_id || null,
          massage: detail.message || oldNode.config?.massage || null,
          img: detail.img || oldNode.config?.img || null,
          subject: detail.subject || oldNode.config?.subject || null,
        };

        const filteredConfig = Object.fromEntries(
          Object.entries(rawConfig).filter(([, val]) => val !== null && val !== undefined)
        );

        return {
          id: newId,
          workflowType_id: {
            id: node.data.originalId,
            name: node.data.name || getEnglishNameById(node.data.originalId),        // 🔹 ภาษาอังกฤษ
            display: node.data.label || "",    // 🔹 ภาษาไทย ใช้แสดงผล
          },
          config: filteredConfig,
          position: node.position,
        };
      });

      // STEP 4: ตรวจสอบการใช้งานซ้ำ
      const workflowInUse = existingRules.filter(r => r.workflow_id === workflowIdFromRule);
      let workflowId = workflowIdFromRule;

    if (workflowInUse.length > 1) {
      // 🔁 กรณีมีการใช้งาน workflow_id ซ้ำ → fork ใหม่
      const newWorkflowRes = await axios.post(
        `${CONSTANTS.url_test}/workflows`,
        newWorkflows,
        { headers: { "Content-Type": "application/json" } }
      );

      workflowId = newWorkflowRes.data?.data?._id || newWorkflowRes.data?._id;

      if (!workflowId) throw new Error("❌ ไม่สามารถสร้าง workflow ใหม่ได้");

      await axios.patch(
        `${CONSTANTS.url_test}/rules/${matchedRule._id}`,
        { workflow_id: workflowId },
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("✅ Forked workflow and updated rule to use new workflow_id");

    } else if (workflowIdFromRule) {
      // ✅ ไม่ได้ถูกใช้งานซ้ำ → update workflow เดิม
      const patchRes = await axios.patch(
        `${CONSTANTS.url_test}/workflows/${workflowIdFromRule}`,
        newWorkflows,
        { headers: { "Content-Type": "application/json" } }
      );
      workflowId = workflowIdFromRule;
      console.log("✅ Updated existing workflow",patchRes);
      
    } else {
      // ✅ ไม่เคยมี workflow มาก่อนเลย → POST และ PATCH rules ตัวเอง
      const postRes = await axios.post(
        `${CONSTANTS.url_test}/workflows`,
        newWorkflows,
        { headers: { "Content-Type": "application/json" } }
      );
      workflowId = postRes.data?.data?._id || postRes.data?._id;
      console.log("✅ สร้าง workflow ใหม่:", workflowId);

      await axios.patch(
        `${CONSTANTS.url_test}/rules/${matchedRule._id}`,
        { workflow_id: workflowId },
        { headers: { "Content-Type": "application/json" } }
      );
      console.log("✅ ผูก workflow_id กับ rules สำเร็จ");
    }


      // STEP 5: ลบ edges เดิม
      if (!workflowId) throw new Error("❌ workflowId is undefined. Cannot proceed.");

      try {
        const edgesRes = await axios.get(`${CONSTANTS.url_test}/workflow_edges?workflows_id=${workflowId}`);
        const existing = edgesRes.data;

        if (existing && existing._id) {
          console.log("🗑 ลบ edges เดิม:", existing._id);
          await axios.delete(`${CONSTANTS.url_test}/workflow_edges?workflows_id=${workflowId}`);
        }
      } catch (err) {
        console.log("⚠ ไม่มีข้อมูล edges เก่า");
      }

      // STEP 6: สร้าง edges ใหม่
      const edgeDataArray = edges.value
        .filter(e => e.source && e.target)
        .map((edge, index) => ({
          id: (index + 1).toString(),
          workflow_data_id: (index + 1).toString(),
          config_id: edge.id,
          source: idMap[edge.source],
          target: idMap[edge.target],
          animated: edge.animated || false,
          position: {
            x: nodes.value.find(n => n.id === edge.source)?.position?.x || 0,
            y: nodes.value.find(n => n.id === edge.source)?.position?.y || 0,
          },
        }));

      const newEdgePayload = {
        workflows_id: workflowId,
        data: edgeDataArray,
      };

      console.log("🧪 Posting workflow_edges:", newEdgePayload);

      const edgeRes = await axios.post(
        `${CONSTANTS.url_test}/workflow_edges`,
        newEdgePayload,
        { headers: { "Content-Type": "application/json" } }
      );

      if (edgeRes.status === 201) {
        console.log("✅ Workflow edges saved");
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "บันทึกสำเร็จ",
          showConfirmButton: false,
          timer: 1500,
        });
      }

    } catch (err) {
      console.error("❌ Error saving workflow:", err.response?.data || err.message);
      console.log("err.message:", err.message);
      console.log("err.response?.data:", err.response?.data);

      const errorMessage = err.message || err.response?.data?.message || "";

      if (errorMessage.includes("Cannot read properties of undefined")) {
        Swal.fire({
          icon: "error",
          title: "บันทึกล้มเหลว",
          text: "กรุณาลากเส้นเชื่อมต่อระหว่างกิจกรรม",
        });
      }else {
        Swal.fire({
          icon: "error",
          title: "บันทึกล้มเหลว",
          text: err.response?.data?.message || err.message,
        });
      }
    }
  };


  const getEnglishNameById = (id) => {
    const fallbackNames = {
      "21": "Yes",
      "22": "No",
      "20": "Start",
      "19": "Close Incident",
      "1": "Send a line massage",
      // "2": "ส่งอีเมล",
      // "3": "แจ้งเตือน",
      // "4": "ส่งต่อผู้ใช้งาน",
      // "5": "รอดำเนินการขั้นตอนปฏิบัติเสร็จสิ้น",
      "6": "Procedure",
    };

    const found = sidebarItems.value.find(item => item.id === id);
    return found?.name || fallbackNames[id] || "";
  };

    // คลิกขวาเพื่อลบโหนด
    const handleNodeRightClick = (event) => {
      event.preventDefault();

      const clickedNodeElement = event.target.closest(".vue-flow__node");

      if (clickedNodeElement) {
        const nodeId = clickedNodeElement.getAttribute("data-id");
        const clickedNode = nodes.value.find((node) => node.id === nodeId);

        if (clickedNode?.data?.originalId === "20") {
          Swal.fire({
            icon: "warning",
            title: "ไม่สามารถลบได้",
            text: "ไม่สามารถลบโหนดเริ่มต้นได้",
            timer: 1500,
            showConfirmButton: false,
          });
          return;
        }

        if (clickedNode) {
          nodes.value = nodes.value.filter((node) => node.id !== clickedNode.id);

          edges.value = edges.value.filter(
            (edge) =>
              edge.source !== clickedNode.id && edge.target !== clickedNode.id
          );

          if (nodes.value.length > 0) {
            lastNodeId = nodes.value[nodes.value.length - 1].id;
            lastNodeY = nodes.value[nodes.value.length - 1].position.y;
          } else {
            lastNodeId = "1";
            lastNodeY = 0;
          }

          console.log(`Node ${clickedNode.id} removed`);
          selectedNode.value = null;
        } else {
          console.warn("Node not found");
        }
      } else {
        console.warn("No node found on right-click.");
      }
    };

    const saveNodeData = async (data) => {
      if (!selectedNode.value) {
        console.warn("No selected node.");
        return;
      }

      console.log("test name node", selectedNode.value);

      if (!selectedNode.value.data) {
        selectedNode.value.data = {};
      }

      // กำหนดค่า label
      selectedNode.value.data = {
        ...selectedNode.value.data,
        detail: structuredClone(data),
        label: data.procedure_name || selectedNode.value.data.label, // ✅ ใช้ชื่อขั้นตอนแทน label
      };

      // อัปเดต nodes
      nodes.value = nodes.value.map((node) =>
        node.id === selectedNode.value.id
          ? structuredClone(selectedNode.value) // เก็บข้อมูลใหม่ใน nodes
          : node
      );

      console.log("Updated node data:", selectedNode.value);
      const yesNodeId = `${selectedNode.value.id}-yes`;
      const noNodeId = `${selectedNode.value.id}-no`;

      // ตรวจสอบว่าเป็นโหนดประเภท "Procedure" ที่ต้องสร้าง Yes/No nodes
      if (
      selectedNode.value.data.originalId === "6" &&
      selectedNode.value.data.detail?.option === "yesNo"
    ) {
      const existingYesNode = nodes.value.find(
        (n) => n.data?.isChildOf === selectedNode.value.id && n.data?.originalId === "21"
      );

      const existingNoNode = nodes.value.find(
        (n) => n.data?.isChildOf === selectedNode.value.id && n.data?.originalId === "22"
      );

      if (!existingYesNode) {
        nodes.value.push({
          id: `${selectedNode.value.id}-yes`,
          data: {
            label: "ใช่",
            name: "Yes",
            originalId: "21",
            isChildOf: selectedNode.value.id,
          },
          position: {
            x: selectedNode.value.position.x - 100,
            y: selectedNode.value.position.y + 150,
          },
        });
      }

      if (!existingNoNode) {
        nodes.value.push({
          id: `${selectedNode.value.id}-no`,
          data: {
            label: "ไม่ใช่",
            name: "No",
            originalId: "22",
            isChildOf: selectedNode.value.id,
          },
          position: {
            x: selectedNode.value.position.x + 100,
            y: selectedNode.value.position.y + 150,
          },
        });
      }
    }
      else {
        // ❌ ลบโหนด Yes และ No ออกจาก nodes.value ถ้า option ไม่ใช่ yesNo
        nodes.value = nodes.value.filter(
          (node) => node.id !== yesNodeId && node.id !== noNodeId
        );

        // ตรวจสอบว่าโหนด Yes/No ยังอยู่ใน nodes.value ก่อนที่จะลบ edges ที่เชื่อมต่อ
        if (
          !nodes.value.find((node) => node.id === yesNodeId) &&
          !nodes.value.find((node) => node.id === noNodeId)
        ) {
          // ❌ ลบ edges ที่เชื่อมต่อกับ Yes/No ออกจาก edges.value
          nodes.value = nodes.value.filter(
            (node) =>
              node.data?.isChildOf !== selectedNode.value.id
          );

          edges.value = edges.value.filter(
            (edge) =>
              edge.source !== `${selectedNode.value.id}-yes` &&
              edge.source !== `${selectedNode.value.id}-no`
          );

          console.log(
            "🚀 Removed Yes/No nodes and edges",
            nodes.value,
            edges.value
          );
        }
      }
    };

    const exportWorkflow = () => {
      const dataToExport = {
        nodes: nodes.value,
        edges: edges.value,
      };
    
      const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
        type: "application/json",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `workflow-${selectedFileId.value || "export"}.json`;
      link.click();
    };
    
    const triggerImport = () => {
      document.querySelector('input[type="file"]').click();
    };
    
    const importWorkflow = async (event) => {
      const file = event.target.files[0];
      if (!file) return;
    
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          if (Array.isArray(imported.nodes) && Array.isArray(imported.edges)) {
            nodes.value = imported.nodes;
            edges.value = imported.edges;
            ensureBoundaryNodes();
          } else {
            alert("รูปแบบไฟล์ไม่ถูกต้อง");
          }
        } catch (error) {
          console.error("Import error:", error);
          alert("ไม่สามารถนำเข้า Workflow ได้");
        }
    
        // ✅ แก้ตรงนี้ - reset file input เพื่อให้เลือกไฟล์เดิมได้
        event.target.value = null;
      };
      reader.readAsText(file);
    };
    

    return {
      nodes,
      edges,
      zoom,
      center,
      sidebarItems,
      searchQuery,
      filteredItems,
      handleDragStart,
      handleDrop,
      handleConnect,
      clearAllNodes,
      saveWorkflow,
      isModalOpen,
      selectedNode,
      // procedureItem,
      handleNodeRightClick,
      saveNodeData,
      selectedFileId,
      loadWorkflowByFileId,
      procedureId,
      updateProcedureId,
      exportWorkflow,
      triggerImport,
      importWorkflow,
      handleUpdateNodeDetail,
  handleNodeClick

    };
  },
};
