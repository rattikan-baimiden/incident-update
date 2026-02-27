import axios from 'axios'
import dayjs from 'dayjs'
import { CONSTANTS } from "@/constants";
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

/**
 * ดึงข้อมูลเหตุการณ์พร้อมขั้นตอนการดำเนินการ (procedure) โดยใช้ incident_id ตรง
 * @param {Object} filters - เช่น { user_id, start_time, end_time, rule_id, districts_id, province_id, state }
 * @returns Object ที่มี field: { title, data[] }
 */

function removePrefixAmphoe(name = '') {
  if (typeof name !== 'string') return '-';
  return name.replace(/^อำเภอ/, '').trim();
}

export default async function fetchFilteredSituationReport(filters = {}, signal = null) {
  if (filters.end_time) {
    filters.end_time = dayjs(filters.end_time).format('YYYY-MM-DDTHH:mm:ss');
  }
  if (filters.start_time) {
    filters.start_time = dayjs(filters.start_time).format('YYYY-MM-DDTHH:mm:ss');
  }


  console.log('📦 fetchFilteredSituationReport filters:', filters);
  try {
    const queryParams = new URLSearchParams(filters).toString()
    const url = `${CONSTANTS.url_test}/incident_data?${queryParams}`

    // ✅ ส่ง signal ไปยัง axios requests
    const axiosConfig = signal ? { signal } : {};
    
    const [incidentRes, procedureHistoryRes] = await Promise.all([
      axios.get(url, axiosConfig),
      axios.get(`${CONSTANTS.url_test}/procedure_history`, axiosConfig)
    ])

    const incidents = incidentRes.data || []
    const procedures = procedureHistoryRes.data || []

    // Map procedure by incident_id
   const procedureMap = {};
    for (const p of procedures) {
      if (!procedureMap[p.incident_id]) {
        procedureMap[p.incident_id] = [];
      }
      procedureMap[p.incident_id].push(p);
    }


    const matched = [];

    incidents
      .filter((incident) => {
        const ruleId =
          typeof incident.rule_id === "string"
            ? incident.rule_id
            : incident.rule_id?.id;
        return !!ruleId;
      })
      .forEach((incident, ) => {
        const ruleId =
          typeof incident.rule_id === "string"
            ? incident.rule_id
            : incident.rule_id?.id;

        const datetime = dayjs(incident.trigger_time);
        const proceduresOfIncident = procedureMap[incident.id || incident._id] || [];

        if (proceduresOfIncident.length === 0) {
          // ถ้าไม่มี procedure ก็ใส่รายการเปล่า
          matched.push({
            id: matched.length + 1,
            incident_id: incident.id || incident._id,
            incident_name: incident.incident || '-',
            description: incident.description || '-',
            location: incident.location || '-',
            trigger_time: incident.trigger_time,
            trigger_date: datetime.format('YYYY-MM-DD'),
            trigger_time_only: datetime.format('HH:mm:ss'),
            rule_id: ruleId,
            rule_name: incident.rule_id?.name || '-',
            state: incident.state,
            user_id: incident.user_id || '-',
            camera_name: incident.camera_id?.name || '-',
            district_name: removePrefixAmphoe(incident.camera_id?.districts_id?.name_th),
            province_name: incident.camera_id?.districts_id?.province_id?.name_th || '-',
            image_path: incident.image_path?.trim() !== '' ? incident.image_path : undefined,

            procedure_id: '-',
            procedure_name: '-',
            group: '-',
            procedure_steps: [],
          });
        } else {
          proceduresOfIncident.forEach((procedure) => {
            const procedure_steps = Array.isArray(procedure.data)
              ? procedure.data.map((step) => ({
                  step_id: step.step_id,
                  step_name: step.step_name,
                  option: step.option,
                  status: step.status,
                  start_time: step.start_time,
                  end_time: step.end_time,
                  answers: step.answers || [],
                }))
              : [];

            matched.push({
              id: matched.length + 1,
              incident_id: incident.id || incident._id,
              incident_name: incident.incident || '-',
              description: incident.description || '-',
              location: incident.location || '-',
              trigger_time: incident.trigger_time,
              trigger_date: datetime.format('YYYY-MM-DD'),
              trigger_time_only: datetime.format('HH:mm:ss'),
              rule_id: ruleId,
              rule_name: incident.rule_id?.name || '-',
              state: incident.state,
              user_id: incident.user_id || '-',
              camera_name: incident.camera_id?.name || '-',
              district_name: removePrefixAmphoe(incident.camera_id?.districts_id?.name_th),
              province_name: incident.camera_id?.districts_id?.province_id?.name_th || '-',
              image_path: incident.image_path?.trim() !== '' ? incident.image_path : undefined,

              procedure_id: procedure.id || '-',
              procedure_name: procedure.procedure_name || '-',
              group: procedure.group || '-',
              procedure_steps,
            });
          });
        }
      });
        
    console.log('✅ โหลดข้อมูลแบบฟิลเตอร์สำเร็จ:', matched)
    return {
      title: 'รายการเหตุการณ์ที่ตรงกับตัวกรอง',
      data: matched.sort((a, b) => dayjs(b.trigger_time).valueOf() - dayjs(a.trigger_time).valueOf())
    }
  } catch (error) {
    console.log('❌ เกิดข้อผิดพลาดในการโหลดข้อมูลแบบฟิลเตอร์:', error)
    return {
      title: 'รายการเหตุการณ์ที่ตรงกับตัวกรอง',
      data: [],
      error: error.message
    }
  }
}
