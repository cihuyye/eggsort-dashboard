<template>
  <div class="camera-card">
    <!-- Camera Card Header -->
    <div class="camera-header">
      <div class="camera-title-box">
        <svg class="cam-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        <h2 class="camera-card-title">Monitoring Camera Feed — ESP32-CAM</h2>
      </div>

      <!-- Unified Telemetry Readout Strip -->
      <div class="telemetry-strip">
        <span v-if="isRealStreamOn" class="status-pill-live">
          <span class="live-pulse-dot"></span>
          <span>ESP32-CAM Online</span>
        </span>
        <span v-else-if="streamConnecting" class="status-pill-connecting">
          <span>Menghubungkan…</span>
        </span>
        <span v-else class="status-pill-offline">
          <span class="offline-dot"></span>
          <span>ESP32-CAM Offline</span>
        </span>

        <div class="telemetry-readouts">
          <span class="readout-item">
            <span class="readout-key">Mode</span>
            <span class="readout-val" :class="{ 'val-active': isRealStreamOn }">
              {{ isRealStreamOn ? 'Auto-Capture' : 'Standby' }}
            </span>
          </span>
          <span class="readout-divider"></span>
          <span class="readout-item">
            <span class="readout-key">API</span>
            <span class="readout-val" :class="apiOnline ? 'val-active' : 'val-danger'">
              {{ apiOnline ? 'Online :8000' : 'Offline' }}
            </span>
          </span>
          <span class="readout-divider"></span>
          <span class="readout-item" title="Status State Machine Konveyor & Firebase /sorter/status">
            <span class="readout-key">Siklus</span>
            <span
              class="readout-val"
              :class="{ 'val-active': sorterCycleStatus === 'READY_TO_CAPTURE' || sorterCycleStatus === 'PROCESSING' }"
            >
              {{ sorterCycleStatus }}
            </span>
          </span>
          <span class="readout-divider"></span>
          <span class="readout-item">
            <span class="readout-key">Lat</span>
            <span class="readout-val">{{ latency ? latency + 'ms' : '-' }}</span>
          </span>
          <span class="readout-divider"></span>
          <span class="readout-item">
            <span class="readout-key">LED</span>
            <span class="readout-val" :class="{ 'val-active': isRealStreamOn && isEspLedOn }">
              {{ isRealStreamOn ? (isEspLedOn ? 'ON' : 'OFF') : 'OFF' }}
            </span>
          </span>
        </div>
      </div>
    </div>

    <!-- Main Camera Content Layout: Left Viewport (4:3) & Right Control Panel -->
    <div class="camera-body-grid">
      <!-- Left: Real Camera Viewport (Aspek Rasio Rill 4:3) -->
      <div class="viewport-wrapper">
        <!-- Conveyor Roller Background Simulation -->
        <div class="conveyor-rollers">
          <div class="roller r1"></div>
          <div class="roller r2"></div>
          <div class="roller r3"></div>
          <div class="roller r4"></div>
        </div>

        <!-- ESP32-CAM REAL LIVESTREAM (4:3 Rill) -->
        <img
          v-if="isRealStreamOn && liveFrameSrc"
          :src="liveFrameSrc"
          class="esp32-live-img"
          alt="ESP32-CAM Live"
          @load="onFrameLoaded"
          @error="handleStreamError"
        />

        <!-- Pesan koneksi / error stream -->
        <div v-if="streamConnecting" class="stream-status-overlay">
          <div class="stream-spinner"></div>
          <span>Menghubungkan ke ESP32-CAM…</span>
          <small>{{ currentEsp32Url }}</small>
        </div>
        <div v-else-if="streamError && isRealStreamOn" class="stream-status-overlay stream-error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="overlay-err-icon">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>Frame terputus — menyambung ulang ke {{ currentEsp32Url }}…</span>
        </div>

        <!-- Standby / Preview Unggahan Ril -->
        <div
          v-if="!isRealStreamOn || (!hasReceivedFrame && !streamConnecting)"
          class="egg-stage"
          :class="streamMode"
        >
          <!-- Real Image Preview -->
          <div
            v-if="currentEgg && currentEgg.imageUrl"
            class="real-egg-wrapper"
            @click="$emit('open-detail')"
            title="Klik untuk membuka pop-up detail inspeksi"
            style="cursor: pointer; pointer-events: auto;"
          >
            <img :src="currentEgg.imageUrl" class="real-egg-img" alt="Citra Telur Terdeteksi" />
          </div>

          <!-- Status Standby / Non-Egg -->
          <div v-else class="camera-standby-placeholder">
            <div class="standby-icon" :class="{ 'standby-icon-warn': scanStatus === 'not_egg' }">
              <svg v-if="scanStatus === 'not_egg'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <div v-if="scanStatus === 'not_egg'" class="standby-title standby-warn">
              Objek Bukan Telur Ayam Valid
            </div>
            <div v-else class="standby-title">
              Belum Ada Frame atau Citra Telur Dipindai
            </div>
            <div class="standby-sub">
              {{ scanStatus === 'not_egg'
                ? 'Deteksi telur dikosongkan dan tidak dimasukkan ke histori. Posisikan telur ayam dengan jelas lalu pindai ulang.'
                : 'Sistem akan memotret dan menganalisis otomatis saat konveyor berhenti, atau pilih "Uji Citra Real (API)" untuk mengunggah foto telur.' }}
            </div>
          </div>
        </div>

        <!-- AI Bounding Box & HUD Reticle -->
        <div
          v-if="currentEgg"
          class="bounding-box"
          :class="[currentEgg.grade.toLowerCase().replace(' ', '-'), { 'bounding-box-stream': isRealStreamOn }]"
          @click="$emit('open-detail')"
          style="cursor: pointer;"
        >
          <span class="corner tl"></span>
          <span class="corner tr"></span>
          <span class="corner bl"></span>
          <span class="corner br"></span>
          <div class="crosshair-h"></div>
          <div class="crosshair-v"></div>
          <div class="hud-label-top">
            <span class="label-class">{{ (currentEgg.yoloDefectClass || 'good') === 'good' ? 'EGG-OBJECT' : currentEgg.yoloDefectClass.toUpperCase() }}</span>
            <span class="label-conf">{{ currentEgg.confidence }}%</span>
          </div>
          <div class="hud-scale-bar">
            <span>{{ currentEgg.length ? currentEgg.length + 'mm' : '-' }}</span>
          </div>
        </div>

        <!-- Scanline Laser Effect -->
        <div class="scanline-effect"></div>

        <!-- Dark Chamber Vignette -->
        <div class="chamber-vignette"></div>

        <!-- Viewport Bottom Overlay Status Bar -->
        <div class="viewport-hud-bottom">
          <div class="hud-left">
            <span class="hud-tag">YOLOv8-seg</span>
            <span class="hud-divider"></span>
            <span class="hud-tag">Inf {{ inferenceTime ? inferenceTime + 'ms' : '-' }}</span>
            <span class="hud-divider"></span>
            <span class="hud-tag">Auto-Capture Pipeline</span>
          </div>
          <div class="hud-right">
            <span class="hud-tag lock-tag" :class="{ 'lock-warn': scanStatus === 'not_egg' && !currentEgg }">
              <span class="hud-lock-dot"></span>
              {{ currentEgg ? 'Telur Terdeteksi' : (scanStatus === 'not_egg' ? 'Bukan Telur' : 'Menunggu Konveyor') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Right: Side Action Controls Panel -->
      <div class="camera-side-panel">
        <div class="side-panel-top">
          <div class="side-panel-header">
            <span class="side-title">Kontrol Kamera</span>
            <button
              type="button"
              class="esp32-ip-btn"
              @click="updateEsp32Url"
              title="Klik untuk mengubah URL/IP ESP32-CAM"
            >
              <span>{{ currentEsp32Url }}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
          </div>

          <div class="side-panel-buttons">
            <!-- Primary Action: Uji Citra Real (API) -->
            <button
              class="cam-btn side-btn cam-btn-primary"
              :disabled="apiLoading"
              @click="triggerFileInput"
              title="Unggah foto telur asli untuk dianalisis langsung oleh model YOLOv8-seg & OpenCV"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>{{ apiLoading ? 'Memproses API...' : 'Uji Citra Real (API)' }}</span>
            </button>
            <input
              type="file"
              ref="fileInputRef"
              accept="image/*"
              multiple
              style="display: none;"
              @change="onFileSelected"
            />

            <!-- Tombol ESP32-CAM LIVESTREAM -->
            <button
              class="cam-btn side-btn"
              :class="{
                'cam-btn-disconnect': isRealStreamOn,
                'cam-btn-neutral': !isRealStreamOn && !streamConnecting,
                'cam-btn-connecting': streamConnecting
              }"
              @click="toggleEsp32Stream"
              :title="isRealStreamOn ? `Hentikan stream ESP32-CAM (${currentEsp32Url})` : `Hubungkan ke ESP32-CAM (${currentEsp32Url})`"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 7l-7 5 7 5V7z" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
              <span v-if="streamConnecting">Menghubungkan…</span>
              <span v-else-if="isRealStreamOn">Putuskan Kamera</span>
              <span v-else>Hubungkan Stream</span>
              <span v-if="isRealStreamOn" class="live-dot"></span>
            </button>

            <!-- Tombol SCAN FRAME INI -->
            <button
              v-if="isRealStreamOn"
              class="cam-btn side-btn cam-btn-secondary"
              :disabled="isScanningFrame || apiLoading"
              @click="scanCurrentFrame"
              title="Ambil snapshot dari ESP32-CAM saat ini dan kirim ke Flask AI untuk analisis"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>{{ isScanningFrame ? 'Memproses Frame...' : 'Scan Frame Ini' }}</span>
            </button>

            <!-- Tombol KONTROL LAMPU FLASH ESP32-CAM (GPIO 4) -->
            <button
              v-if="isRealStreamOn"
              class="cam-btn side-btn"
              :class="isEspLedOn ? 'cam-btn-secondary' : 'cam-btn-neutral'"
              @click="toggleEspLed"
              :title="isEspLedOn ? 'Matikan Lampu Flash LED (GPIO 4)' : 'Nyalakan Lampu Flash LED (GPIO 4)'"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
              </svg>
              <span>{{ isEspLedOn ? 'Flash LED: ON' : 'Flash LED: OFF' }}</span>
              <span class="led-indicator" :class="{ active: isEspLedOn }"></span>
            </button>

            <!-- Tombol Detail Telur -->
            <button
              class="cam-btn side-btn cam-btn-neutral"
              :disabled="!currentEgg"
              @click="$emit('open-detail')"
              title="Buka Pop-up Detail Telur Terdeteksi"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>Detail Telur</span>
            </button>
          </div>
        </div>

        <div class="side-panel-bottom">
          <!-- Info Mode Otomatis -->
          <div class="auto-mode-info">
            <div class="auto-info-head">
              <span class="auto-dot"></span>
              <span class="auto-info-title">Mode Otomatis Aktif</span>
            </div>
            <p class="auto-info-desc">
              Kamera memotret otomatis saat konveyor berhenti dan langsung menjalankan grading AI.
            </p>
          </div>

          <div class="side-panel-footer">
            <span class="footer-key">Camera ID</span>
            <code class="footer-code">ESP32-CAM-01A</code>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel Diagnostik Preprocessing -->
    <transition name="diag-slide">
      <div v-if="props.preprocessedImageUrl" class="preproc-panel">
        <div class="preproc-header">
          <div class="preproc-title-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="preproc-icon">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span class="preproc-title">Diagnostik Preprocessing (Input 640×640 YOLOv8)</span>
          </div>
          <span
            class="lighting-badge"
            :class="{
              'badge-ok': props.lightingAnalysis?.status === 'Pencahayaan Merata',
              'badge-warn': props.lightingAnalysis?.status === 'Terlalu Terang / Silau Flash' || props.lightingAnalysis?.status === 'Overexposed',
              'badge-danger': props.lightingAnalysis?.status === 'Terlalu Gelap'
            }"
          >
            {{ props.lightingAnalysis?.status || 'Tidak Diketahui' }}
          </span>
        </div>
        <div class="preproc-body">
          <img
            :src="props.preprocessedImageUrl"
            class="preproc-img"
            alt="Gambar setelah preprocessing (input 640×640 ke YOLOv8)"
            title="Gambar yang dikirim ke model YOLOv8 setelah segmentasi & normalisasi"
          />
          <div class="preproc-meta" v-if="props.lightingAnalysis">
            <div class="meta-row">
              <span class="meta-label">Kecerahan rata-rata</span>
              <span class="meta-val">{{ props.lightingAnalysis.mean_brightness?.toFixed(1) ?? '-' }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Piksel silau (&gt;230)</span>
              <span class="meta-val">{{ props.lightingAnalysis.glare_pct?.toFixed(1) ?? '-' }}%</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Resolusi input AI</span>
              <span class="meta-val">640 × 640 px</span>
            </div>
            <p class="meta-hint">
              Citra ini merupakan masukan aktual ke YOLOv8-seg setelah segmentasi dan normalisasi. Pastikan pencahayaan merata tanpa silau berlebih.
            </p>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { eggApiService } from '../services/eggApiService'

const emit = defineEmits(['open-detail', 'clear-scan'])
const props = defineProps({
  fps: { type: [Number, String], default: 0 },
  latency: { type: [Number, String], default: 0 },
  inferenceTime: { type: [Number, String], default: 0 },
  isLedOn: { type: Boolean, default: false },
  streamMode: { type: String, default: 'top' },
  currentEgg: { type: Object, default: null },
  scanStatus: { type: String, default: 'idle' },
  sorterCycleStatus: { type: String, default: 'IDLE' },
  firebaseConnected: { type: Boolean, default: false },
  triggerToast: { type: Function, required: true },
  apiOnline: { type: Boolean, default: false },
  apiLoading: { type: Boolean, default: false },
  scanRealEgg: { type: Function, default: null },
  // ── ESP32-CAM Live Stream ──
  esp32Url: { type: String, default: 'http://10.28.92.26' },
  // ── Preprocessing Diagnostik ──
  preprocessedImageUrl: { type: String, default: null },
  lightingAnalysis: { type: Object, default: null }
})

// ── File upload (uji API YOLOv8) ──
const fileInputRef = ref(null)
const triggerFileInput = () => {
  if (fileInputRef.value) fileInputRef.value.click()
}
const onFileSelected = async (event) => {
  const files = event.target.files
  if (!files || !files.length) return
  if (props.scanRealEgg) {
    props.triggerToast(`Mengirim ${files.length} citra ke server YOLOv8-seg...`)
    const previewUrl = URL.createObjectURL(files[0])
    try {
      await props.scanRealEgg(Array.from(files), previewUrl)
    } catch (err) {
      console.error(err)
    }
  } else {
    props.triggerToast('Fungsi scan API belum terhubung.')
  }
  event.target.value = ''
}

// ── ESP32-CAM Snapshot State ──
const currentEsp32Url = ref(localStorage.getItem('eggsort_esp32_url') || props.esp32Url || 'http://10.28.92.26')
const isRealStreamOn  = ref(false)
const hasReceivedFrame = ref(false)
const liveFrameSrc    = ref('')
const streamError     = ref(false)
const streamConnecting = ref(false)
const isEspLedOn      = ref(false)
const isScanningFrame = ref(false)

watch(
  () => props.esp32Url,
  (newUrl) => {
    if (newUrl && newUrl.trim()) {
      currentEsp32Url.value = newUrl.trim()
    }
  }
)

const onFrameLoaded = () => {
  hasReceivedFrame.value = true
  streamError.value = false
}

const toggleEspLed = async () => {
  try {
    const nextState = !isEspLedOn.value
    const res = await fetch(`${currentEsp32Url.value}/led?status=${nextState ? '1' : '0'}`)
    if (res.ok) {
      isEspLedOn.value = nextState
      props.triggerToast(`💡 Lampu Flash ESP32: ${isEspLedOn.value ? 'ON' : 'OFF'}`)
    } else {
      throw new Error(`HTTP ${res.status}`)
    }
  } catch (err) {
    console.warn('[ESP32 LED Error]:', err)
    props.triggerToast(`⚠️ Gagal mengubah status LED Flash (${err.message})`)
  }
}

const updateEsp32Url = async () => {
  const newUrl = prompt('Masukkan URL / IP ESP32-CAM:', currentEsp32Url.value)
  if (newUrl && newUrl.trim()) {
    currentEsp32Url.value = newUrl.trim()
    localStorage.setItem('eggsort_esp32_url', currentEsp32Url.value)
    await eggApiService.setSorterCameraUrl(currentEsp32Url.value)
    props.triggerToast(`IP ESP32 diubah & disinkronkan ke backend: ${currentEsp32Url.value}`)
    if (isRealStreamOn.value) {
      stopEsp32Stream()
      startEsp32Stream()
    }
  }
}

/** Ambil snapshot terkini dari ESP32-CAM lalu kirim ke Flask AI untuk analisis */
const scanCurrentFrame = async () => {
  if (isScanningFrame.value) return
  isScanningFrame.value = true
  props.triggerToast('📸 Mengambil frame dari ESP32-CAM untuk analisis AI...')

  try {
    // 1. Fetch frame JPEG dari ESP32-CAM /capture
    const captureUrl = `${currentEsp32Url.value}/capture?_cb=${Date.now()}`
    const imgResp = await fetch(captureUrl, { mode: 'cors' })
    if (!imgResp.ok) throw new Error(`ESP32-CAM HTTP ${imgResp.status}`)

    const blob = await imgResp.blob()
    const file = new File([blob], `esp32_scan_${Date.now()}.jpg`, { type: 'image/jpeg' })

    // 2. Buat preview URL dari frame yang diambil
    const previewUrl = URL.createObjectURL(blob)
    liveFrameSrc.value = previewUrl
    hasReceivedFrame.value = true

    // 3. Kirim ke Flask API via scanRealEgg (sama seperti Uji Citra Real)
    if (props.scanRealEgg) {
      await props.scanRealEgg([file], previewUrl)
      props.triggerToast('✅ Scan frame selesai! Lihat hasil di panel detail.')
    } else {
      props.triggerToast('⚠️ Fungsi scan API belum terhubung.')
    }
  } catch (err) {
    console.error('[Scan Frame Error]:', err)
    props.triggerToast(`⚠️ Gagal scan frame: ${err.message}`)
  } finally {
    isScanningFrame.value = false
  }
}

/** Hubungkan ke ESP32-CAM dan ambil 1 frame snapshot awal */
const startEsp32Stream = () => {
  if (streamConnecting.value || isRealStreamOn.value) return
  streamConnecting.value = true
  streamError.value      = false
  hasReceivedFrame.value = false

  const initialUrl = `${currentEsp32Url.value}/capture?_cb=${Date.now()}`
  const testImg = new Image()
  testImg.onload = () => {
    streamConnecting.value = false
    isRealStreamOn.value   = true
    hasReceivedFrame.value = true
    liveFrameSrc.value     = initialUrl
    emit('clear-scan')
    props.triggerToast(`📹 ESP32-CAM terhubung (Mode Snapshot): ${currentEsp32Url.value}`)
  }
  testImg.onerror = () => {
    streamConnecting.value = false
    streamError.value      = true
    isRealStreamOn.value   = false
    props.triggerToast(`⚠️ Gagal terhubung ke ESP32-CAM (${currentEsp32Url.value}). Cek apakah satu WiFi.`)
  }
  testImg.src = initialUrl
}

/** Putuskan koneksi kamera */
const stopEsp32Stream = () => {
  isRealStreamOn.value   = false
  hasReceivedFrame.value = false
  liveFrameSrc.value     = ''
  streamError.value      = false
  props.triggerToast('📹 Koneksi ESP32-CAM diputuskan.')
}

const toggleEsp32Stream = () => {
  if (isRealStreamOn.value || streamConnecting.value) stopEsp32Stream()
  else startEsp32Stream()
}

const handleStreamError = () => {
  streamError.value = true
  setTimeout(() => { streamError.value = false }, 2000)
}

// Jangan auto-jepret saat navigasi ke halaman Live Camera;
// Cukup tampilkan foto dari sistem yang sudah berjalan (Firebase / hasil scan terakhir)
watch(
  () => props.currentEgg?.imageUrl,
  (newUrl) => {
    if (!newUrl) return
    liveFrameSrc.value = newUrl
    hasReceivedFrame.value = true
    streamError.value = false
    if (!isRealStreamOn.value) {
      isRealStreamOn.value = true
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.camera-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.camera-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-subtle);
}

.camera-title-box {
  display: flex;
  align-items: center;
  gap: 9px;
}

.cam-icon {
  width: 18px;
  height: 18px;
  color: var(--teal-primary);
  flex-shrink: 0;
}

.camera-card-title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-title);
  letter-spacing: -0.01em;
}

/* Telemetry Readout Strip */
.telemetry-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.status-pill-live,
.status-pill-offline,
.status-pill-connecting {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 9999px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
}

.status-pill-live {
  background-color: var(--teal-light);
  color: var(--teal-primary);
  border: 1px solid var(--teal-border);
}

.live-pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 6px #10b981;
  animation: pulse-dot 1.8s infinite ease-in-out;
}

.status-pill-connecting {
  background-color: var(--bg-card-subtle);
  color: var(--text-body);
  border: 1px solid var(--border-card);
}

.status-pill-offline {
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.offline-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--grade-c);
}

.telemetry-readouts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 5px 12px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
}

.readout-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.readout-key {
  color: var(--text-muted);
  font-weight: 500;
}

.readout-val {
  color: var(--text-title);
  font-weight: 600;
}

.readout-val.val-active {
  color: var(--teal-primary);
}

.readout-val.val-danger {
  color: var(--grade-c);
}

.readout-divider {
  width: 1px;
  height: 12px;
  background-color: var(--border-card);
}

/* Main Camera Layout */
.camera-body-grid {
  display: grid;
  grid-template-columns: 1fr 286px;
  gap: 16px;
  align-items: stretch;
}

@media (max-width: 1080px) {
  .camera-body-grid {
    grid-template-columns: 1fr;
  }
}

/* Viewport Area */
.viewport-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  max-height: 480px;
  background-color: #0b111e;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #1e293b;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 36px rgba(0, 0, 0, 0.8);
  margin: 0 auto;
}

.esp32-live-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  z-index: 6;
  background-color: #0b111e;
}

.stream-status-overlay {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(11, 17, 30, 0.82);
  backdrop-filter: blur(4px);
  color: #cbd5e1;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  padding: 20px;
  text-align: center;
}

.stream-status-overlay small {
  font-size: 0.68rem;
  color: #94a3b8;
}

.stream-error {
  color: #fca5a5;
}

.overlay-err-icon {
  width: 24px;
  height: 24px;
  color: #ef4444;
}

.stream-spinner {
  width: 26px;
  height: 26px;
  border: 2.5px solid rgba(16, 185, 129, 0.25);
  border-top-color: #10b981;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.real-egg-wrapper {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  pointer-events: none;
}

.real-egg-img {
  max-width: 170px;
  max-height: 230px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

/* Standby Placeholder */
.camera-standby-placeholder {
  position: relative;
  z-index: 12;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px 32px;
  max-width: 420px;
  gap: 8px;
}

.standby-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.08);
  border: 1px solid rgba(148, 163, 184, 0.2);
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.standby-icon-warn {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.35);
  color: #ef4444;
}

.standby-icon svg {
  width: 20px;
  height: 20px;
}

.standby-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: #f1f5f9;
}

.standby-title.standby-warn {
  color: #fca5a5;
}

.standby-sub {
  font-size: 0.74rem;
  color: #94a3b8;
  line-height: 1.55;
}

/* Bounding Box HUD */
.bounding-box-stream {
  z-index: 25 !important;
  pointer-events: auto;
  cursor: pointer;
}

.bounding-box {
  position: absolute;
  width: 200px;
  height: 160px;
  border: 1px solid rgba(16, 185, 129, 0.45);
  pointer-events: none;
  transition: border-color 0.25s ease;
  z-index: 15;
}

.bounding-box.grade-a { border-color: rgba(16, 185, 129, 0.65); }
.bounding-box.grade-b { border-color: rgba(59, 130, 246, 0.65); }
.bounding-box.reject  { border-color: rgba(239, 68, 68, 0.8); }

.corner {
  position: absolute;
  width: 12px;
  height: 12px;
  border-color: #10b981;
}

.bounding-box.grade-b .corner { border-color: #3b82f6; }
.bounding-box.reject .corner  { border-color: #ef4444; }

.corner.tl { top: -2px; left: -2px; border-top: 2.5px solid; border-left: 2.5px solid; }
.corner.tr { top: -2px; right: -2px; border-top: 2.5px solid; border-right: 2.5px solid; }
.corner.bl { bottom: -2px; left: -2px; border-bottom: 2.5px solid; border-left: 2.5px solid; }
.corner.br { bottom: -2px; right: -2px; border-bottom: 2.5px solid; border-right: 2.5px solid; }

.hud-label-top {
  position: absolute;
  top: -24px;
  left: -2px;
  background-color: rgba(5, 150, 105, 0.92);
  color: #ffffff;
  font-size: 0.65rem;
  font-family: var(--font-mono);
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  display: flex;
  gap: 6px;
  align-items: center;
}

.bounding-box.grade-b .hud-label-top { background-color: rgba(59, 130, 246, 0.92); }
.bounding-box.reject .hud-label-top  { background-color: rgba(239, 68, 68, 0.92); }

.hud-scale-bar {
  position: absolute;
  right: -36px;
  top: 10px;
  bottom: 10px;
  border-right: 1px dashed rgba(255, 255, 255, 0.35);
  display: flex;
  align-items: center;
  font-size: 0.6rem;
  color: #94a3b8;
  font-family: var(--font-mono);
  padding-right: 4px;
}

.hud-scale-bar span {
  transform: rotate(90deg);
}

.crosshair-h {
  position: absolute;
  top: 50%;
  left: -8px;
  right: -8px;
  height: 1px;
  background: rgba(255, 255, 255, 0.16);
}

.crosshair-v {
  position: absolute;
  left: 50%;
  top: -8px;
  bottom: -8px;
  width: 1px;
  background: rgba(255, 255, 255, 0.16);
}

.chamber-vignette {
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 80px rgba(0, 0, 0, 0.75);
  pointer-events: none;
}

/* Viewport Bottom HUD */
.viewport-hud-bottom {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(11, 17, 30, 0.88);
  padding: 8px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: #cbd5e1;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  z-index: 20;
  font-variant-numeric: tabular-nums;
}

.hud-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.hud-divider {
  width: 1px;
  height: 10px;
  background-color: rgba(148, 163, 184, 0.3);
}

.lock-tag {
  color: #10b981;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.lock-tag.lock-warn {
  color: #fca5a5;
}

.hud-lock-dot {
  width: 6px;
  height: 6px;
  background-color: currentColor;
  border-radius: 50%;
}

/* Side Control Panel */
.camera-side-panel {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}

.side-panel-top {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.side-panel-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-card);
}

.side-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-title);
}

.esp32-ip-btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 10px;
  border-radius: 6px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-body);
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease;
}

.esp32-ip-btn:hover {
  border-color: var(--teal-primary);
  color: var(--teal-primary);
}

.esp32-ip-btn svg {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  color: var(--text-muted);
}

.esp32-ip-btn:hover svg {
  color: var(--teal-primary);
}

.side-panel-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Disciplined Button Hierarchy (DESIGN.md One-Accent Rule) */
.cam-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 12px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.cam-btn svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.cam-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.cam-btn-primary {
  background-color: var(--teal-primary);
  border: 1px solid var(--teal-primary);
  color: #ffffff;
}

.cam-btn-primary:hover:not(:disabled) {
  background-color: var(--teal-dark);
  border-color: var(--teal-dark);
  transform: translateY(-1px);
}

.cam-btn-secondary {
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  color: var(--teal-primary);
}

.cam-btn-secondary:hover:not(:disabled) {
  background-color: var(--teal-primary);
  border-color: var(--teal-primary);
  color: #ffffff;
}

.cam-btn-neutral {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  color: var(--text-body);
}

.cam-btn-neutral:hover:not(:disabled) {
  background-color: var(--bg-card-hover);
  border-color: var(--text-muted);
  color: var(--text-title);
}

.cam-btn-connecting {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  color: var(--text-muted);
}

.cam-btn-disconnect {
  background-color: var(--grade-c-bg);
  border: 1px solid var(--grade-c-border);
  color: var(--grade-c);
}

.cam-btn-disconnect:hover:not(:disabled) {
  background-color: var(--grade-c);
  border-color: var(--grade-c);
  color: #ffffff;
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: currentColor;
  margin-left: auto;
  animation: pulse-dot 1.8s infinite ease-in-out;
}

.led-indicator {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--text-subtle);
  margin-left: auto;
}

.led-indicator.active {
  background-color: var(--teal-primary);
  box-shadow: 0 0 6px #10b981;
}

.side-panel-bottom {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.auto-mode-info {
  padding: 10px 12px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.auto-info-head {
  display: flex;
  align-items: center;
  gap: 7px;
}

.auto-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 6px #10b981;
}

.auto-info-title {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-title);
}

.auto-info-desc {
  font-size: 0.7rem;
  color: var(--text-muted);
  line-height: 1.45;
}

.side-panel-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid var(--border-card);
  font-size: 0.7rem;
}

.footer-key {
  color: var(--text-muted);
  font-weight: 500;
}

.footer-code {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-title);
  font-weight: 600;
}

/* Preprocessing Diagnostic Panel */
.preproc-panel {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preproc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.preproc-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.preproc-icon {
  width: 15px;
  height: 15px;
  color: var(--teal-primary);
}

.preproc-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-title);
}

.lighting-badge {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 9999px;
}

.badge-ok {
  background-color: var(--grade-a-bg);
  color: var(--grade-a);
  border: 1px solid var(--grade-a-border);
}

.badge-warn {
  background-color: var(--grade-b-bg);
  color: var(--grade-b);
  border: 1px solid var(--grade-b-border);
}

.badge-danger {
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.preproc-body {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.preproc-img {
  width: 164px;
  height: 164px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid var(--border-card);
  background: #0b111e;
  flex-shrink: 0;
}

.preproc-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 200px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.76rem;
  padding: 6px 0;
  border-bottom: 1px solid var(--border-subtle);
}

.meta-label {
  color: var(--text-muted);
}

.meta-val {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--text-title);
  font-variant-numeric: tabular-nums;
}

.meta-hint {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 6px;
  line-height: 1.5;
}

.diag-slide-enter-active,
.diag-slide-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.diag-slide-enter-from,
.diag-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 768px) {
  .viewport-hud-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
