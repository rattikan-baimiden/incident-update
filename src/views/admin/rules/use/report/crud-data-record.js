import fetchSituationReport from './crud-situation-mgnt'
export default {
  data() {
    return {
      selectedReport: 'situation',
      reportMap: {
        'situation': fetchSituationReport
      }
    }
  },
  async created() {
    const situationReport = await fetchSituationReport() // เปลี่ยนชื่อชัดเจน
  
    this.reportMap = {
      'situation': situationReport
    }
  },
  computed: {
    reportData() {
      return this.selectedReport
        ? this.reportMap[this.selectedReport]?.data || []
        : []
    },
    reportTitle() {
      return this.selectedReport
        ? this.reportMap[this.selectedReport]?.title || ''
        : ''
    }
  },
  methods: {
    selectReport(key) {
      this.selectedReport = key
    }
  }
}