import { ref, computed, onMounted, onUnmounted } from 'vue'
import { eggApiService } from '../services/eggApiService'
import { subscribeToPath, writeToPath } from '../services/firebase'

export function useEggSort() {
  // Theme state: 'light' or 'dark'
  const theme = ref(localStorage.getItem('eggsort_theme') || 'light')

  const applyTheme = (newTheme) => {
    theme.value = newTheme
    localStorage.setItem('eggsort_theme', newTheme)
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const toggleTheme = () => {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  // System & Telemetry State (hanya terisi dari aktivitas ril)
  const isAutoMode = ref(false)
  const isEmergencyStop = ref(false)
  const streamMode = ref('top') // 'top' (cangkang luar / eksternal)
  const isLedOn = ref(false)
  const fps = ref(0)
  const latency = ref(0)
  const inferenceTime = ref(0)
  const mqttFreq = ref(0)
  const activeTab = ref('dashboard') // 'dashboard', 'history', 'calibration', 'settings', 'profile'
  const filterGrade = ref('ALL') // 'ALL', 'GRADE A', 'GRADE B', 'REJECT'
  const toastMessage = ref('')
  const showToast = ref(false)
  const preprocessedImageUrl = ref(null)
  const lightingAnalysis = ref(null)
  const scanStatus = ref('idle') // 'idle' | 'egg' | 'not_egg'
  const sorterCycleStatus = ref('IDLE') // 'IDLE' | 'READY_TO_CAPTURE' | 'PROCESSING' | 'DONE'
  const sorterGrade = ref('NONE')
  const firebaseConnected = ref(false)

  // API Backend States (Integrasi Flask API D:\Egg Sorting System\app_flask.py)
  const apiOnline = ref(false)
  const apiDevice = ref('cpu')
  const apiLoading = ref(false)
  const apiUrl = ref(eggApiService.getBaseUrl())

  // ESP32-CAM URL — ganti sesuai IP perangkat di jaringan lokal
  const esp32Url = ref('http://10.28.92.26')

  const triggerToast = (msg) => {
    toastMessage.value = msg
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
    }, 3500)
  }

  // Operator Profile State
  const operatorProfile = ref({
    fullName: 'Ahmad Fauzi',
    titleDegree: '',
    roleTag: 'Aktif',
    email: 'operator@gmail.com',
    phone: '+62 812-3456-7890',
    shift: 'Operator Workstation',
    institution: 'Politeknik Negeri Jember',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    workstation: 'Chrome di Linux / Workstation #03',
    ipAddress: '192.168.1.104 • Jember, Indonesia',
    loginTime: 'Hari ini pukul 07:02 WIB (Aktif Sekarang)'
  })

  const updateProfile = (newData) => {
    operatorProfile.value = { ...operatorProfile.value, ...newData }
    triggerToast('Profil operator berhasil diperbarui!')
  }

  const SESSION_STORAGE_KEY = 'eggsort_session_v1'
  const loadSavedSession = () => {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }
  const savedSession = loadSavedSession()

  // KPI Statistics — dimuat dari sesi tersimpan agar tidak hilang saat refresh
  const totalScanned = ref(Number(savedSession?.totalScanned || 0))
  const gradeACount = ref(Number(savedSession?.gradeACount || 0))
  const gradeBCount = ref(Number(savedSession?.gradeBCount || 0))
  const rejectCount = ref(Number(savedSession?.rejectCount || 0))
  const speedPerMin = ref(0)
  const rejectCapacity = ref(Number(savedSession?.rejectCapacity || 0))

  const gradeAPercent = computed(() => {
    if (!totalScanned.value) return '0.0'
    return ((gradeACount.value / totalScanned.value) * 100).toFixed(1)
  })

  const gradeBPercent = computed(() => {
    if (!totalScanned.value) return '0.0'
    return ((gradeBCount.value / totalScanned.value) * 100).toFixed(1)
  })

  const rejectPercent = computed(() => {
    if (!totalScanned.value) return '0.0'
    return ((rejectCount.value / totalScanned.value) * 100).toFixed(1)
  })

  // Current Egg Realtime Inspection — kosong saat startup, diisi hanya setelah scan real
  const currentEgg = ref(null)

  // Scan Log History — tersimpan di localStorage hingga Reset Sesi
  const scanLogs = ref(Array.isArray(savedSession?.scanLogs) ? savedSession.scanLogs : [])

  const saveSessionToStorage = () => {
    const payload = {
      totalScanned: totalScanned.value,
      gradeACount: gradeACount.value,
      gradeBCount: gradeBCount.value,
      rejectCount: rejectCount.value,
      rejectCapacity: rejectCapacity.value,
      lastProcessedCaptureId,
      scanLogs: scanLogs.value
    }
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      try {
        const trimmedLogs = scanLogs.value.map((item, idx) => {
          if (idx < 20) return { ...item, imageUrl: null }
          return { ...item, imageUrl: null, preprocessedImageUrl: null }
        })
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ ...payload, scanLogs: trimmedLogs }))
      } catch {
        // Abaikan jika penyimpanan browser penuh
      }
    }
  }

  const filteredLogs = computed(() => {
    if (filterGrade.value === 'ALL') return scanLogs.value
    return scanLogs.value.filter(log => log.finalGrade === filterGrade.value)
  })

  // Action Handlers
  const toggleAutoMode = async () => {
    const nextState = !isAutoMode.value
    isAutoMode.value = nextState
    try {
      await writeToPath('sorter/system_active', nextState)
      if (!nextState) {
        await writeToPath('sorter/status', 'IDLE')
      }
      triggerToast(nextState ? 'Mesin & Konveyor DIJALANKAN (Mode Otomatis Aktif)' : 'Mesin & Konveyor DIMATIKAN (Standby)')
    } catch (err) {
      isAutoMode.value = !nextState
      console.error('[Firebase Toggle Error]:', err)
      triggerToast('Gagal mengirim perintah Toggle ke Firebase!')
    }
  }

  const triggerEmergencyStop = async () => {
    isEmergencyStop.value = !isEmergencyStop.value
    if (isEmergencyStop.value) {
      isAutoMode.value = false
      try {
        await writeToPath('sorter/system_active', false)
        await writeToPath('sorter/status', 'IDLE')
      } catch (err) {
        console.error('[Firebase Emergency Stop Error]:', err)
      }
      triggerToast('⚠ EMERGENCY STOP DIAKTIFKAN! Konveyor & aktuator berhenti.')
    } else {
      triggerToast('Emergency Stop dilepas. Silakan aktifkan kembali toggle sistem.')
    }
  }

  const scanTimestamps = []
  let lastProcessedCaptureId = savedSession?.lastProcessedCaptureId || null
  let initializedFromFirebase = Boolean(savedSession?.lastProcessedCaptureId)
  let unsubscribeSorter = null

  const clearCurrentScan = () => {
    currentEgg.value = null
    scanStatus.value = 'idle'
    preprocessedImageUrl.value = null
    lightingAnalysis.value = null
  }

  const resetSession = async () => {
    // Modal konfirmasi sekarang handled by ResetSessionModal di SubHeader.vue
    totalScanned.value = 0
    gradeACount.value = 0
    gradeBCount.value = 0
    rejectCount.value = 0
    rejectCapacity.value = 0
    speedPerMin.value = 0
    latency.value = 0
    inferenceTime.value = 0
    scanTimestamps.length = 0
    scanLogs.value = []
    lastProcessedCaptureId = null
    localStorage.removeItem(SESSION_STORAGE_KEY)
    clearCurrentScan()
    await eggApiService.resetSorterState()
    triggerToast('Sesi pemindaian berhasil di-reset ke nol.')
  }

  const exportCSV = () => {
    if (!scanLogs.value.length) {
      triggerToast('Tidak ada data log untuk diekspor.')
      return
    }
    const headers = ['Waktu', 'ID Telur', 'Dimensi (P x L)', 'Shape Index (%)', 'Mean Brightness', 'Deteksi Cacat', 'Grade Akhir', 'Aksi Aktuator']
    const rows = scanLogs.value.map(log => [
      `"${log.time}"`,
      `"${log.eggId}"`,
      `"${log.dimensions}"`,
      `"${log.shapeIndex}"`,
      `"${log.meanBrightness}"`,
      `"${log.defectDetection}"`,
      `"${log.finalGrade}"`,
      `"${log.actuator}"`
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `EggSort_Log_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    // Toast success notification handled by ScanLogTable.vue
  }

  // ============================================================================
  // INTEGRASI API REALTIME (FLASK BACKEND YOLOv8-seg + OPENCV)
  // ============================================================================
  const checkApiHealth = async () => {
    const res = await eggApiService.checkHealth()
    apiOnline.value = res.online
    if (res.online && res.data) {
      apiDevice.value = res.data.device || 'cpu'
    }
  }

  // Helper bersama untuk menerapkan hasil inspeksi dari API /api/v1/predict maupun Firebase Real-time
  const applyInspectionResult = (res, resolvedImageUrl = null, source = 'api', remoteStats = null) => {
    const summary = res.summary_360 || {}
    const geo = res.opencv_geometry_inspection || {}
    const decision = res.final_grading_decision || {}
    const angles = res.angles || []

    const elapsedMs = res.clientLatencyMs ?? res.inference_ms ?? 0
    latency.value = Math.round(elapsedMs)
    inferenceTime.value = res.inference_ms ? +Number(res.inference_ms).toFixed(1) : (elapsedMs ? +(elapsedMs * 0.75).toFixed(1) : 0)

    if (res.preprocessed_image) {
      preprocessedImageUrl.value = res.preprocessed_image
    }
    if (res.lighting_analysis) {
      lightingAnalysis.value = res.lighting_analysis
    }

    const code = decision.grade_code || res.grade_code || 'NOT_EGG'

    // JIKA BUKAN TELUR: Kosongkan seluruh hasil telur & JANGAN masukkan ke histori/counter
    if (res.is_egg === false || code === 'NOT_EGG') {
      currentEgg.value = null
      scanStatus.value = 'not_egg'
      triggerToast('⚠️ Objek pada citra bukan telur ayam valid. Semua parameter dikosongkan.')
      return res
    }

    let mappedGrade = 'GRADE A'
    if (code === 'MUTU_I') {
      mappedGrade = 'GRADE A'
    } else if (code === 'MUTU_II') {
      mappedGrade = 'GRADE B'
    } else {
      mappedGrade = 'REJECT'
    }

    // Selalu sinkronkan counter KPI Dashboard dengan sesi aktif (scanLogs)
    // agar sama persis dengan perhitungan di halaman Riwayat & Analitik
    if (mappedGrade === 'GRADE A') gradeACount.value += 1
    else if (mappedGrade === 'GRADE B') gradeBCount.value += 1
    else {
      rejectCount.value += 1
      rejectCapacity.value = Math.min(100, rejectCount.value)
    }
    totalScanned.value += 1

    scanStatus.value = 'egg'

    const now = new Date()
    const nowMs = now.getTime()
    scanTimestamps.push(nowMs)
    while (scanTimestamps.length > 0 && nowMs - scanTimestamps[0] > 60000) {
      scanTimestamps.shift()
    }
    speedPerMin.value = scanTimestamps.length

    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
    const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
    const eggIdStr = `#EGG-${String(totalScanned.value).padStart(4, '0')}`

    const dominantDefect = summary.dominant_defect || 'good'
    const rawConf = typeof summary.confidence === 'number' ? summary.confidence : 0
    const confScore = +(rawConf * 100).toFixed(1)

    const lengthMm = Number(geo.length_mm || 0)
    const widthMm = Number(geo.width_mm || 0)
    const lengthPx = lengthMm ? Math.round(lengthMm / 0.120) : 0
    const widthPx = widthMm ? Math.round(widthMm / 0.120) : 0
    const esiPct = Number(geo.esi_percentage || 0)
    const weightG = Number(geo.estimated_weight_gram || 0)
    const meanBright = typeof res.lighting_analysis?.mean_brightness === 'number'
      ? +res.lighting_analysis.mean_brightness.toFixed(1)
      : 0

    const detections = angles.length > 0 ? (angles[0].detections || []) : []

    const isCrackDefect = Boolean(summary.has_crack) || dominantDefect === 'cracked'
    const isDirtDefect = Boolean(summary.has_dirt) || dominantDefect === 'dirt'
    const isAbnormalShape = esiPct > 0 && (esiPct < 72 || esiPct > 76)

    const gradeLabelText = mappedGrade === 'GRADE A'
      ? 'MUTU I: KONSUMSI SEGAR / SUPER'
      : (mappedGrade === 'GRADE B'
        ? 'MUTU II: KONSUMSI REGULER / INDUSTRI OLAHAN'
        : (isCrackDefect
          ? 'TIDAK MEMENUHI SYARAT: CACAT KERABANG / RETAK'
          : (isDirtDefect
            ? 'MUTU III / REJECT: NODA KERABANG MELEBIHI BATAS'
            : (isAbnormalShape
              ? `MUTU III / REJECT: BENTUK ABNORMAL (SI ${esiPct.toFixed(1)}%)`
              : 'TIDAK MEMENUHI SYARAT MUTU SNI'))))

    const actuatorText = decision.hardware_sorting_action || (
      mappedGrade === 'GRADE A'
        ? 'Gate 1 (Servo Jalur Mutu I)'
        : (mappedGrade === 'GRADE B'
          ? 'Gate 2 (Servo Jalur Industri Mutu II)'
          : 'Reject Gate (Jalur Afkir)')
    )

    const sniActionText = mappedGrade === 'GRADE A'
      ? 'Layak konsumsi langsung segar (Pasal 8 & 9 SNI). Kemas ke wadah ritel resmi berlabel, simpan pada suhu ruang ≤ 30°C (Pasal 10).'
      : (mappedGrade === 'GRADE B'
        ? 'Lolos konsumsi reguler & bahan baku industri pangan (bakery/mie). Sanitasi kering noda kerabang ≤ 1/32 (Tabel 1 SNI). Prioritaskan perputaran cepat.'
        : (isCrackDefect
          ? 'Dilarang diedarkan sebagai telur segar utuh (Tabel 1 & 2 SNI). Cacat kerabang tidak utuh rawan cemaran patogen Salmonella spp. Alihkan ke karantina afkir.'
          : 'Dialihkan ke jalur Grade C / Mutu III SNI (Tabel 1 SNI 3926:2023). Kerabang utuh namun indeks bentuk/kebersihan di luar standar Grade A & B.'))

    const shellTitleText = dominantDefect === 'good'
      ? 'Bersih & Utuh'
      : (dominantDefect === 'dirt' ? 'Noda Cangkang' : 'Retak Cangkang')

    const criteriaList = [
      {
        title: 'Keutuhan Cangkang (YOLOv8-seg)',
        desc: summary.notes || `Deteksi: ${dominantDefect.toUpperCase()} (${confScore}%)`,
        passed: dominantDefect === 'good'
      },
      {
        title: 'Geometri Bentuk Eksternal (OpenCV)',
        desc: `Dimensi ${lengthMm} × ${widthMm} mm (SI: ${esiPct}% - ${geo.shape_status || '-'})`,
        passed: (esiPct >= 72 && esiPct <= 76)
      },
      {
        title: 'Keputusan Mutu SNI 3926:2023',
        desc: decision.reason || 'Evaluasi standar cangkang SNI terpenuhi.',
        passed: (code !== 'MUTU_III')
      }
    ]

    currentEgg.value = {
      eggId: eggIdStr,
      grade: mappedGrade,
      gradeLabel: gradeLabelText,
      confidence: confScore,
      yoloProbability: rawConf,
      actuator: actuatorText,
      sniAction: sniActionText,
      triggerTime: `${Math.round(elapsedMs)}ms`,
      yoloDefectClass: dominantDefect,
      yoloDefectScore: rawConf,
      length: lengthMm,
      lengthPx: lengthPx,
      width: widthMm,
      widthPx: widthPx,
      shapeIndex: esiPct,
      weightGram: weightG,
      sizeCategory: geo.size_category || '-',
      meanBrightness: meanBright,
      shellIntegrity: shellTitleText,
      shellIntegritySub: summary.notes || decision.reason || 'Kondisi kerabang normal',
      imageUrl: resolvedImageUrl,
      preprocessedImageUrl: res.preprocessed_image || preprocessedImageUrl.value || null,
      detections: detections,
      criteria: criteriaList
    }

    scanLogs.value.unshift({
      time: timeStr,
      date: dateStr,
      day: now.getDate(),
      month: now.getMonth(),
      year: now.getFullYear(),
      eggId: eggIdStr,
      batch: source === 'firebase' ? 'Konveyor Otomatis' : 'Uji Manual',
      dimensions: `${lengthMm} × ${widthMm} mm`,
      length: lengthMm,
      width: widthMm,
      lengthMm: lengthMm,
      widthMm: widthMm,
      lengthPx: lengthPx,
      widthPx: widthPx,
      shapeIndex: `${esiPct}%`,
      siNumeric: esiPct,
      siStatus: geo.shape_status || '-',
      meanBrightness: `${meanBright}`,
      brightness: meanBright,
      defectDetection: dominantDefect === 'good' ? `✔ Utuh (${confScore}%)` : (dominantDefect === 'dirt' ? `⊘ Kotor (${confScore}%)` : `⚠ Retak (${confScore}%)`),
      defectType: dominantDefect,
      yoloDefectClass: dominantDefect,
      confidence: confScore,
      yoloProbability: rawConf,
      finalGrade: mappedGrade,
      grade: mappedGrade,
      gradeLabel: gradeLabelText,
      shellTitle: shellTitleText,
      shellIntegrity: shellTitleText,
      shellIntegritySub: summary.notes || decision.reason || 'Kondisi kerabang normal',
      shellSub: `Conf: ${confScore}%`,
      actuator: actuatorText,
      sniAction: sniActionText,
      triggerTime: `${Math.round(elapsedMs)}ms`,
      imageUrl: resolvedImageUrl,
      preprocessedImageUrl: res.preprocessed_image || preprocessedImageUrl.value || null,
      detections: detections,
      criteria: criteriaList
    })

    if (scanLogs.value.length > 500) {
      scanLogs.value.pop()
    }
    saveSessionToStorage()

    const prefix = source === 'firebase' ? '[Konveyor IR]' : '[API AI]'
    triggerToast(`${prefix} Hasil: ${mappedGrade} (${dominantDefect}) - ${actuatorText}`)
    return res
  }

  // Fungsi utama untuk memproses citra telur dari tombol kamera / upload manual
  const scanRealEgg = async (files, previewUrl = null) => {
    apiLoading.value = true

    try {
      const res = await eggApiService.predictEgg(files)
      const resolvedImageUrl = previewUrl || (files instanceof File ? URL.createObjectURL(files) : null)
      return applyInspectionResult(res, resolvedImageUrl, 'api', null)
    } catch (err) {
      console.error('[EggApi Error]:', err)
      triggerToast(`Gagal menghubungi API: ${err.message || 'Cek terminal app_flask.py'}`)
      triggerToast(`Gagal menghubungi API: ${err.message || 'Cek terminal app_flask.py'}`)
      throw err
    } finally {
      apiLoading.value = false
    }
  }

  let healthInterval = null

  onMounted(() => {
    applyTheme(theme.value)

    // Polling status API backend Flask
    checkApiHealth()
    healthInterval = setInterval(checkApiHealth, 4000)

    // Subscribe real-time ke Firebase /sorter untuk alur End-to-End (IR -> ESP32-CAM -> Python -> Servo)
    unsubscribeSorter = subscribeToPath('sorter', (sorterVal) => {
      firebaseConnected.value = true
      if (!sorterVal || typeof sorterVal !== 'object') return

      sorterCycleStatus.value = sorterVal.status || 'IDLE'
      sorterGrade.value = sorterVal.grade || 'NONE'

      if (typeof sorterVal.system_active === 'boolean') {
        isAutoMode.value = sorterVal.system_active
      }

      if (sorterVal.config?.esp32_cam_ip) {
        localStorage.setItem('eggsort_esp32_url', sorterVal.config.esp32_cam_ip)
        esp32Url.value = sorterVal.config.esp32_cam_ip
      }

      const latest = sorterVal.latest_result
      const captureId = latest?.capture_id || null

      if (!initializedFromFirebase) {
        // Pada muatan halaman awal, tandai capture_id lama agar UI tetap mulai dari nol/kosong
        initializedFromFirebase = true
        lastProcessedCaptureId = captureId
        return
      }

      if (latest && captureId && captureId !== lastProcessedCaptureId) {
        lastProcessedCaptureId = captureId
        applyInspectionResult(latest, latest.captured_image || sorterVal.last_image || null, 'firebase', sorterVal.stats || null)
      }
    })
  })

  onUnmounted(() => {
    if (healthInterval) clearInterval(healthInterval)
    if (typeof unsubscribeSorter === 'function') unsubscribeSorter()
  })

  return {
    theme,
    toggleTheme,
    isAutoMode,
    toggleAutoMode,
    isEmergencyStop,
    triggerEmergencyStop,
    streamMode,
    isLedOn,
    fps,
    latency,
    inferenceTime,
    mqttFreq,
    activeTab,
    filterGrade,
    toastMessage,
    showToast,
    triggerToast,
    operatorProfile,
    updateProfile,
    totalScanned,
    speedPerMin,
    gradeACount,
    gradeBCount,
    rejectCount,
    gradeAPercent,
    gradeBPercent,
    rejectPercent,
    rejectCapacity,
    currentEgg,
    scanStatus,
    sorterCycleStatus,
    sorterGrade,
    firebaseConnected,
    scanLogs,
    filteredLogs,
    resetSession,
    clearCurrentScan,
    exportCSV,
    // API State & Handlers
    apiOnline,
    apiDevice,
    apiLoading,
    apiUrl,
    scanRealEgg,
    checkApiHealth,
    // ESP32-CAM
    esp32Url,
    // Diagnostik Preprocessing
    preprocessedImageUrl,
    lightingAnalysis
  }
}
