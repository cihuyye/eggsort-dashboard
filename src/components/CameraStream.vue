<template>
  <div class="camera-card">
    <!-- Camera Card Header -->
    <div class="camera-header">
      <div class="camera-title-box">
        <svg class="cam-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        <span class="camera-card-title">Monitoring Camera Feed — ESP32-CAM</span>
      </div>

      <!-- Telemetry Tags -->
      <div class="telemetry-tags">
        <span class="tag-online">{{ isRealStreamOn ? 'MODE: AUTO-CAPTURE' : 'CAM: STANDBY' }}</span>
        <span :class="apiOnline ? 'tag-api-online' : 'tag-api-offline'">
          API: {{ apiOnline ? 'ONLINE (Port 8000)' : 'OFFLINE' }}
        </span>
        <span
          class="tag-metric"
          :class="{ 'tag-metric-highlight': sorterCycleStatus === 'READY_TO_CAPTURE' || sorterCycleStatus === 'PROCESSING' }"
          title="Status State Machine Konveyor & Firebase /sorter/status"
        >
          SIKLUS: {{ sorterCycleStatus }}
        </span>
        <!-- Status ESP32-CAM Stream -->
        <span v-if="isRealStreamOn" class="tag-esp32-live">
          <span class="tag-live-dot"></span>ESP32-CAM ONLINE (Auto)
        </span>
        <span v-else-if="streamConnecting" class="tag-esp32-connecting">
          ESP32-CAM CONNECTING…
        </span>
        <span v-else class="tag-esp32-offline">
          ESP32-CAM OFFLINE
        </span>
        <span class="tag-metric">Lat: {{ latency ? latency + 'ms' : '-' }}</span>
        <span class="tag-metric" :class="{ 'tag-metric-highlight': isEspLedOn }">
          LED: {{ isRealStreamOn ? (isEspLedOn ? 'ON' : 'OFF') : 'OFF' }}
        </span>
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

        <!-- ═══ ESP32-CAM REAL LIVESTREAM (4:3 Rill) ═══ -->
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
          <span>⚠️ Frame Drop / Terputus — Menyambung ulang ke {{ currentEsp32Url }}…</span>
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
            <div class="standby-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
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
                : 'Sistem akan memotret & menganalisis otomatis saat konveyor berhenti, atau klik "Uji Citra Real (API)" untuk mengunggah foto telur.' }}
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
            <span class="hud-tag">Model: YOLOv8-seg</span>
            <span class="hud-sep">•</span>
            <span class="hud-tag">Inf: {{ inferenceTime ? inferenceTime + 'ms' : '-' }}</span>
            <span class="hud-sep">•</span>
            <span class="hud-tag">Pipeline: Auto-Capture → AI</span>
          </div>
          <div class="hud-right">
            <span class="hud-tag lock-tag">
              <span class="hud-lock-dot"></span> {{ currentEgg ? 'Telur Terdeteksi' : (scanStatus === 'not_egg' ? 'Bukan Telur' : 'Menunggu Konveyor') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Right: Side Action Controls Panel -->
      <div class="camera-side-panel">
        <div class="side-panel-header">
          <span class="side-title">Kontrol Kamera & AI</span>
          <span
            class="esp32-ip-badge"
            @click="updateEsp32Url"
            title="Klik untuk mengubah URL/IP ESP32-CAM"
            style="cursor: pointer;"
          >
            {{ currentEsp32Url }} ✎
          </span>
        </div>

        <div class="side-panel-buttons">
          <!-- ═══ Tombol ESP32-CAM LIVESTREAM ═══ -->
          <button
            class="cam-btn side-btn"
            :class="{
              'cam-btn-esp32-on':  isRealStreamOn,
              'cam-btn-esp32-off': !isRealStreamOn && !streamConnecting,
              'cam-btn-esp32-connecting': streamConnecting
            }"
            @click="toggleEsp32Stream"
            :title="isRealStreamOn ? `Hentikan stream ESP32-CAM (${currentEsp32Url})` : `Hubungkan ke ESP32-CAM (${currentEsp32Url})`"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M23 7l-7 5 7 5V7z"/>
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
            </svg>
            <span v-if="streamConnecting">Menghubungkan…</span>
            <span v-else-if="isRealStreamOn">🔌 Putuskan Kamera</span>
            <span v-else>📹 Hubungkan Stream</span>
            <span v-if="isRealStreamOn" class="live-dot"></span>
          </button>

          <!-- ═══ Tombol KONTROL LAMPU FLASH ESP32-CAM (GPIO 4) ═══ -->
          <button
            v-if="isRealStreamOn"
            class="cam-btn side-btn"
            :class="{ 'cam-btn-led-on': isEspLedOn, 'cam-btn-led-off': !isEspLedOn }"
            @click="toggleEspLed"
            :title="isEspLedOn ? 'Matikan Lampu Flash LED (GPIO 4)' : 'Nyalakan Lampu Flash LED (GPIO 4)'"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v1m0 18v1M4.22 4.22l.71.71m14.14 14.14l.71.71M1 12h1m18 0h1M4.22 19.78l.71-.71m14.14-14.14l.71-.71M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>
            </svg>
            <span>{{ isEspLedOn ? '💡 Flash LED: ON' : '💡 Flash LED: OFF' }}</span>
          </button>

          <!-- ═══ Tombol SCAN FRAME INI (Ambil frame ESP32 → kirim ke AI) ═══ -->
          <button
            v-if="isRealStreamOn"
            class="cam-btn side-btn cam-btn-scan-frame"
            :disabled="isScanningFrame || apiLoading"
            @click="scanCurrentFrame"
            title="Ambil snapshot dari ESP32-CAM saat ini dan kirim ke Flask AI untuk analisis"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4l3 3" />
            </svg>
            <span>{{ isScanningFrame ? '🔄 Memproses...' : '📸 Scan Frame Ini' }}</span>
          </button>

          <!-- ═══ Tombol Unggah Citra Real untuk Uji API YOLOv8-seg & OpenCV ═══ -->
          <button
            class="cam-btn side-btn cam-btn-api"
            :disabled="apiLoading"
            @click="triggerFileInput"
            title="Unggah foto telur asli untuk dianalisis langsung oleh model YOLOv8-seg & OpenCV"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>{{ apiLoading ? 'Memproses API...' : '⚡ Uji Citra Real (API)' }}</span>
          </button>
          <input
            type="file"
            ref="fileInputRef"
            accept="image/*"
            multiple
            style="display: none;"
            @change="onFileSelected"
          />

          <!-- ═══ Tombol Detail Telur ═══ -->
          <button class="cam-btn side-btn cam-btn-inspect" :disabled="!currentEgg" @click="$emit('open-detail')" title="Buka Pop-up Detail Telur Terdeteksi">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Detail Telur</span>
          </button>

          <!-- ═══ Info Mode Otomatis ═══ -->
          <div class="auto-mode-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="auto-info-icon">
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/>
            </svg>
            <div class="auto-info-text">
              <span class="auto-info-title">🤖 Mode Otomatis Aktif</span>
              <span class="auto-info-desc">Kamera auto-capture saat konveyor berhenti. Grading AI otomatis tanpa tombol manual.</span>
            </div>
          </div>
        </div>

        <div class="side-panel-footer">
          <span>Camera ID: <code>ESP32-CAM-01A</code></span>
        </div>
      </div>
    </div>

    <!-- ── Panel Diagnostik Preprocessing ── -->
    <transition name="diag-slide">
      <div v-if="props.preprocessedImageUrl" class="preproc-panel">
        <div class="preproc-header">
          <span class="preproc-title">🔬 Hasil Preprocessing (Input AI Model)</span>
          <span
            class="lighting-badge"
            :class="{
              'badge-ok':     props.lightingAnalysis?.status === 'Pencahayaan Merata',
              'badge-warn':   props.lightingAnalysis?.status === 'Terlalu Terang / Silau Flash' || props.lightingAnalysis?.status === 'Overexposed',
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
              <span class="meta-label">Kecerahan Rata-rata</span>
              <span class="meta-val">{{ props.lightingAnalysis.mean_brightness?.toFixed(1) ?? '-' }}</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Pixel Silau (>230)</span>
              <span class="meta-val">{{ props.lightingAnalysis.glare_pct?.toFixed(1) ?? '-' }}%</span>
            </div>
            <div class="meta-row">
              <span class="meta-label">Resolusi Input AI</span>
              <span class="meta-val">640 × 640 px</span>
            </div>
            <p class="meta-hint">
              💡 Gambar ini adalah yang dikirim ke YOLOv8-seg. Pastikan telur terlihat jelas, tidak gelap atau silau.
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
  transition: all 0.2s ease;
}

.camera-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.camera-title-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cam-icon {
  width: 18px;
  height: 18px;
  color: var(--teal-primary);
}

.camera-card-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-title);
}

.telemetry-tags {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
}

.tag-online {
  color: var(--teal-primary);
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  padding: 2px 8px;
  border-radius: 4px;
}

.tag-metric {
  color: var(--text-muted);
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  padding: 2px 8px;
  border-radius: 4px;
}

.tag-api-online {
  color: #10b981;
  background-color: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.35);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 700;
}

.tag-api-offline {
  color: #ef4444;
  background-color: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.35);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 700;
}

/* ── ESP32-CAM telemetry tags ── */
.tag-esp32-live {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #34d399;
  background-color: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.35);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 700;
}

.tag-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 5px #34d399;
  animation: blink-dot 1s ease-in-out infinite;
  flex-shrink: 0;
}

.tag-esp32-connecting {
  color: #fbbf24;
  background-color: rgba(251, 191, 36, 0.12);
  border: 1px solid rgba(251, 191, 36, 0.35);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 700;
  animation: pulse-connecting 1s ease-in-out infinite;
}

.tag-esp32-offline {
  color: #64748b;
  background-color: rgba(100, 116, 139, 0.1);
  border: 1px solid rgba(100, 116, 139, 0.25);
  padding: 2px 8px;
  border-radius: 4px;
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
  border-radius: 50% 50% 45% 45% / 60% 60% 40% 40%;
  box-shadow: 0 0 35px rgba(0, 0, 0, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.cam-btn-api {
  background: linear-gradient(135deg, #10b981, #059669) !important;
  color: #ffffff !important;
  border: none !important;
  font-weight: 700 !important;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.cam-btn-api:hover:not(:disabled) {
  background: linear-gradient(135deg, #059669, #047857) !important;
  transform: translateY(-1px);
}

.cam-btn-api svg {
  color: #ffffff !important;
}

/* ═══ Tombol Scan Frame Ini ═══ */
.cam-btn-scan-frame {
  background: linear-gradient(135deg, #f59e0b, #d97706) !important;
  color: #ffffff !important;
  border: none !important;
  font-weight: 700 !important;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.35);
}

.cam-btn-scan-frame:hover:not(:disabled) {
  background: linear-gradient(135deg, #d97706, #b45309) !important;
  transform: translateY(-1px);
}

.cam-btn-scan-frame:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cam-btn-scan-frame svg {
  color: #ffffff !important;
}

/* ═══ Main Camera Layout ═══ */
.camera-body-grid {
  display: grid;
  grid-template-columns: 1fr 290px;
  gap: 18px;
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
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #1e293b;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.85);
  margin: 0 auto;
}

/* ═══ Side Action Controls Panel ═══ */
.camera-side-panel {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}

.side-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-card);
}

.side-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-title);
  letter-spacing: 0.3px;
  text-transform: uppercase;
}

.side-panel-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.side-btn {
  width: 100%;
  justify-content: flex-start;
  padding: 8px 12px;
  font-size: 0.78rem;
}

.side-panel-footer {
  padding-top: 8px;
  border-top: 1px solid var(--border-card);
  font-size: 0.7rem;
  color: var(--text-muted);
  text-align: center;
}

.side-panel-footer code {
  color: var(--teal-primary);
  font-weight: 700;
}

/* ═══ ESP32-CAM REAL STREAM STYLES ═══ */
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
  background: rgba(10, 15, 26, 0.75);
  backdrop-filter: blur(4px);
  color: #94a3b8;
  font-family: var(--font-mono);
  font-size: 0.78rem;
}

.stream-status-overlay small {
  font-size: 0.65rem;
  color: #475569;
}

.stream-error {
  color: #f87171;
}

.stream-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(16, 185, 129, 0.2);
  border-top-color: #10b981;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Tombol ESP32 — state OFF */
.cam-btn-esp32-off {
  background-color: rgba(99, 102, 241, 0.1) !important;
  border-color: rgba(99, 102, 241, 0.4) !important;
  color: #818cf8 !important;
}
.cam-btn-esp32-off svg {
  color: #818cf8 !important;
}
.cam-btn-esp32-off:hover {
  background-color: rgba(99, 102, 241, 0.2) !important;
}

/* Tombol ESP32 — state LIVE ON */
.cam-btn-esp32-on {
  background: linear-gradient(135deg, #dc2626, #b91c1c) !important;
  border-color: #ef4444 !important;
  color: #ffffff !important;
  box-shadow: 0 0 10px rgba(239, 68, 68, 0.35);
}
.cam-btn-esp32-on svg {
  color: #ffffff !important;
}

/* Tombol Flash LED */
.cam-btn-led-on {
  background: linear-gradient(135deg, #f59e0b, #d97706) !important;
  color: #ffffff !important;
  border-color: #f59e0b !important;
  box-shadow: 0 0 10px rgba(245, 158, 11, 0.4);
  font-weight: 700;
}
.cam-btn-led-on svg {
  color: #ffffff !important;
  filter: drop-shadow(0 0 4px #fef08a);
}

.cam-btn-led-off {
  background-color: rgba(245, 158, 11, 0.08) !important;
  border-color: rgba(245, 158, 11, 0.3) !important;
  color: #f59e0b !important;
}

/* Tombol ESP32 — state CONNECTING */
.cam-btn-esp32-connecting {
  background-color: rgba(234, 179, 8, 0.12) !important;
  border-color: rgba(234, 179, 8, 0.4) !important;
  color: #fbbf24 !important;
  animation: pulse-connecting 1s ease-in-out infinite;
}
.cam-btn-esp32-connecting svg {
  color: #fbbf24 !important;
}
@keyframes pulse-connecting {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.6; }
}

/* Dot merah berkedip saat LIVE */
.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff4757;
  box-shadow: 0 0 6px #ff4757;
  animation: blink-dot 1s ease-in-out infinite;
  flex-shrink: 0;
}
@keyframes blink-dot {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.2; }
}

/* Badge IP */
.esp32-ip-badge {
  margin-left: 8px;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: #f87171;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  padding: 1px 6px;
  border-radius: 4px;
}

/* Bounding Box — saat real stream */
.bounding-box-stream {
  z-index: 25 !important;
  pointer-events: auto;
  cursor: pointer;
}

/* Bounding Box HUD */
.bounding-box {
  position: absolute;
  width: 200px;
  height: 160px;
  border: 1px solid rgba(16, 185, 129, 0.4);
  pointer-events: none;
  transition: all 0.3s ease;
  z-index: 15;
}

.bounding-box.grade-a {
  border-color: rgba(16, 185, 129, 0.6);
}

.bounding-box.grade-b {
  border-color: rgba(59, 130, 246, 0.6);
}

.bounding-box.reject {
  border-color: rgba(239, 68, 68, 0.8);
}

.corner {
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: #10b981;
}

.bounding-box.grade-b .corner {
  border-color: #3b82f6;
}

.bounding-box.reject .corner {
  border-color: #ef4444;
}

.corner.tl {
  top: -2px;
  left: -2px;
  border-top: 3px solid;
  border-left: 3px solid;
}

.corner.tr {
  top: -2px;
  right: -2px;
  border-top: 3px solid;
  border-right: 3px solid;
}

.corner.bl {
  bottom: -2px;
  left: -2px;
  border-bottom: 3px solid;
  border-left: 3px solid;
}

.corner.br {
  bottom: -2px;
  right: -2px;
  border-bottom: 3px solid;
  border-right: 3px solid;
}

.hud-label-top {
  position: absolute;
  top: -24px;
  left: -2px;
  background-color: rgba(16, 185, 129, 0.85);
  color: #ffffff;
  font-size: 0.65rem;
  font-family: var(--font-mono);
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 3px;
  display: flex;
  gap: 6px;
  align-items: center;
}

.bounding-box.grade-b .hud-label-top {
  background-color: rgba(59, 130, 246, 0.85);
}

.bounding-box.reject .hud-label-top {
  background-color: rgba(239, 68, 68, 0.85);
}

.hud-scale-bar {
  position: absolute;
  right: -36px;
  top: 10px;
  bottom: 10px;
  border-right: 1.5px dashed rgba(255, 255, 255, 0.4);
  display: flex;
  align-items: center;
  font-size: 0.58rem;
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
  background: rgba(255, 255, 255, 0.15);
}

.crosshair-v {
  position: absolute;
  left: 50%;
  top: -8px;
  bottom: -8px;
  width: 1px;
  background: rgba(255, 255, 255, 0.15);
}

.chamber-vignette {
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 90px rgba(0, 0, 0, 0.85);
  pointer-events: none;
}

/* Viewport Bottom Overlay Bar */
.viewport-hud-bottom {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(10, 15, 26, 0.85);
  backdrop-filter: blur(4px);
  padding: 8px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: #cbd5e1;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  z-index: 20;
}

.hud-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hud-sep {
  color: #475569;
}

.lock-tag {
  color: #34d399;
  display: flex;
  align-items: center;
  gap: 5px;
}

.hud-lock-dot {
  width: 5px;
  height: 5px;
  background-color: #34d399;
  border-radius: 50%;
}

/* Camera Button Base Styles */
.cam-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  padding: 7px 12px;
  border-radius: 7px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-body);
  cursor: pointer;
  transition: all 0.2s ease;
}

.cam-btn:hover {
  background-color: var(--bg-card-hover);
  border-color: var(--text-muted);
}

.cam-btn svg {
  width: 14px;
  height: 14px;
  color: var(--text-muted);
}

.mode-switch-btn {
  background-color: var(--teal-light);
  border-color: var(--teal-border);
  color: var(--teal-primary);
}

.mode-switch-btn svg {
  color: var(--teal-primary);
}

.cam-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .viewport-hud-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}

/* ── Auto Mode Info Box ── */
.auto-mode-info {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(16, 185, 129, 0.08);
  border: 1px solid rgba(16, 185, 129, 0.25);
  border-radius: 8px;
  margin-top: 4px;
}

.auto-info-icon {
  width: 18px;
  height: 18px;
  color: #10b981;
  flex-shrink: 0;
  margin-top: 1px;
  animation: spin 4s linear infinite;
}

.auto-info-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.auto-info-title {
  font-size: 0.76rem;
  font-weight: 700;
  color: #10b981;
}

.auto-info-desc {
  font-size: 0.68rem;
  color: var(--text-muted);
  line-height: 1.4;
}

/* ── Preprocessing Diagnostic Panel ── */
.preproc-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--shadow-sm);
  margin-top: 4px;
}

.preproc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.preproc-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.01em;
}

.lighting-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 10px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.badge-ok     { background: rgba(52,211,153,.15); color: #34d399; border: 1px solid rgba(52,211,153,.3); }
.badge-warn   { background: rgba(251,191,36,.15);  color: #fbbf24; border: 1px solid rgba(251,191,36,.3); }
.badge-danger { background: rgba(239,68,68,.15);   color: #ef4444; border: 1px solid rgba(239,68,68,.3); }

.preproc-body {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.preproc-img {
  width: 180px;
  height: 180px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid var(--border-card);
  background: #0a0a0a;
  flex-shrink: 0;
}

.preproc-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 160px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
  padding: 4px 0;
  border-bottom: 1px solid var(--border-card);
}

.meta-label { color: var(--text-secondary); }
.meta-val   { font-weight: 600; color: var(--text-primary); }

.meta-hint {
  font-size: 0.72rem;
  color: var(--text-secondary);
  margin-top: 4px;
  line-height: 1.4;
  opacity: 0.75;
}

/* ── Slide-in transition ── */
.diag-slide-enter-active, .diag-slide-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.diag-slide-enter-from, .diag-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ── Standby Placeholder ── */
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
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid rgba(148, 163, 184, 0.2);
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.standby-icon svg {
  width: 24px;
  height: 24px;
}

.standby-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: #e2e8f0;
}

.standby-title.standby-warn {
  color: #fbbf24;
}

.standby-sub {
  font-size: 0.74rem;
  color: #94a3b8;
  line-height: 1.5;
}

.tag-metric-highlight {
  color: #fbbf24 !important;
  background-color: rgba(251, 191, 36, 0.12) !important;
  border-color: rgba(251, 191, 36, 0.35) !important;
  font-weight: 700;
}

.cam-btn-inspect {
  background-color: rgba(99, 102, 241, 0.08) !important;
  border-color: rgba(99, 102, 241, 0.3) !important;
  color: #818cf8 !important;
}
.cam-btn-inspect:hover:not(:disabled) {
  background-color: rgba(99, 102, 241, 0.15) !important;
}
</style>
