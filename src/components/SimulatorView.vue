<template>
  <div class="simulator-wrapper">
    <!-- Header Simulator -->
    <div class="sim-header">
      <div class="sim-header-info">
        <h1 class="sim-title">Kontrol Simulator &amp; Kalibrasi</h1>
        <p class="sim-sub">
          Pengujian citra cangkang YOLOv8-seg, pengukuran geometri OpenCV, dan verifikasi mutu SNI 3926:2023.
        </p>
      </div>

      <!-- Flask API Connection Status -->
      <div class="api-bar">
        <div class="api-status-pill" :class="{ online: apiOnline }">
          <span class="pulse-dot"></span>
          <span>{{ apiOnline ? 'Flask API Online' : 'Flask API Offline' }}</span>
        </div>
        <input
          type="text"
          v-model="apiUrl"
          class="api-input"
          placeholder="http://127.0.0.1:8000"
          @change="updateApiUrl"
          title="Endpoint Flask API"
        />
      </div>
    </div>

    <!-- Main Grid Layout -->
    <div class="sim-grid">
      <!-- Kolom Kiri: Unggah Citra & Pratinjau Telur -->
      <div class="sim-card upload-section">
        <div class="card-head">
          <div class="head-left">
            <svg class="head-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <h2 class="head-title">Unggah Citra Cangkang Telur</h2>
          </div>
          <span class="file-count-badge">{{ selectedFiles.length }} Citra</span>
        </div>

        <!-- Drop Zone -->
        <div
          class="drop-zone"
          :class="{ dragover: isDragging }"
          @click="triggerFileInput"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleDrop"
        >
          <input
            type="file"
            ref="fileInputRef"
            multiple
            accept="image/*"
            style="display: none"
            @change="handleFileInputChange"
          />
          <div class="drop-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div class="drop-prompt">Pilih atau tarik foto telur ke area ini</div>
          <div class="drop-hint">
            Unggah satu atau beberapa sudut citra telur (JPG/PNG) untuk diinspeksi kondisi kerabang dan geometrinya.
          </div>
        </div>

        <!-- Pratinjau Citra Telur -->
        <div class="angles-preview-header">
          <span class="angles-label">Pratinjau Citra Terpilih</span>
          <button v-if="selectedFiles.length > 0" class="clear-btn" @click="resetAll">
            Hapus Semua
          </button>
        </div>

        <div class="angles-grid">
          <div v-if="selectedFiles.length === 0" class="angles-empty">
            Belum ada citra telur yang diunggah. Pilih satu atau beberapa file gambar untuk memulai simulasi.
          </div>

          <div
            v-for="(item, idx) in angleItems"
            :key="idx"
            class="angle-card"
            :class="getBorderClass(item.detectedClass)"
          >
            <div class="angle-card-head">
              <span class="angle-idx">Citra {{ idx + 1 }}</span>
              <span
                class="angle-tag"
                :class="getTagClass(item.detectedClass)"
              >
                {{ item.statusText || 'Siaga' }}
              </span>
            </div>
            <div class="angle-canvas-wrap">
              <canvas :ref="el => setCanvasRef(el, idx)" class="angle-canvas"></canvas>
            </div>
          </div>
        </div>

        <!-- Kontrol Tombol -->
        <div class="btn-actions">
          <button
            class="action-btn btn-analyze"
            :disabled="selectedFiles.length === 0 || isAnalyzing"
            @click="runPrediction"
          >
            <span v-if="isAnalyzing" class="btn-spinner"></span>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>{{ isAnalyzing ? 'Menganalisis via Flask...' : 'Analisis & Tentukan Grade' }}</span>
          </button>
          <button class="action-btn btn-reset" @click="resetAll">
            Reset
          </button>
        </div>
      </div>

      <!-- Kolom Kanan: Hasil Inspeksi & LLM Auditor Mutu -->
      <div class="results-section">
        <!-- Verdict Grade Panel -->
        <div class="hero-grade-card" :class="heroGradeClass">
          <div class="hero-info">
            <div class="action-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="action-icon">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 16 16 12 12 8" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <span class="action-pill">
                {{ finalDecision.hardware_sorting_action || 'Menunggu Analisis Telur' }}
              </span>
            </div>
            <div class="hero-reason">
              {{ finalDecision.reason || 'Unggah foto cangkang telur pada panel kiri lalu jalankan analisis.' }}
            </div>
            <div class="hero-subtext">
              {{ finalDecision.standard_reference || 'Acuan: SNI 3926:2023 (Tabel 1: Kerabang & Bentuk)' }}
            </div>
          </div>
          <div v-if="finalDecision.grade" class="hero-badge-huge" :class="hugeBadgeClass">
            {{ finalDecision.grade }}
          </div>
        </div>

        <!-- Unified Dual Inspection Panel (YOLOv8-seg + OpenCV Geometry) -->
        <div class="inspection-panel">
          <!-- Modul 1: YOLOv8-seg Evaluasi Cangkang -->
          <div class="inspect-col">
            <div class="inspect-col-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="col-icon">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span class="mod-title">YOLOv8-seg Evaluasi Cangkang</span>
            </div>
            <div class="stat-list">
              <div class="stat-row">
                <span class="s-label">Total citra diperiksa</span>
                <span class="s-val mono">{{ inspectionSummary.totalAngles || selectedFiles.length || '-' }}</span>
              </div>
              <div class="stat-row">
                <span class="s-label">Kesimpulan inspeksi</span>
                <span class="s-val">
                  <span v-if="inspectionSummary.dominantDefect" class="defect-pill" :class="inspectionSummary.dominantDefect">
                    {{ inspectionSummary.dominantDefect.toUpperCase() }}
                  </span>
                  <span v-else class="mono">-</span>
                </span>
              </div>
              <div class="stat-row">
                <span class="s-label">Confidence</span>
                <span class="s-val mono">{{ inspectionSummary.confidence ? `${(inspectionSummary.confidence * 100).toFixed(1)}%` : '-' }}</span>
              </div>
              <div class="stat-row">
                <span class="s-label">Catatan cacat</span>
                <span class="s-val s-notes">{{ inspectionSummary.notes || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- Modul 2: OpenCV Geometri & Fisik -->
          <div class="inspect-col">
            <div class="inspect-col-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="col-icon">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
              <span class="mod-title">OpenCV Geometri &amp; Fisik</span>
            </div>
            <div class="stat-list">
              <div class="stat-row">
                <span class="s-label">Dimensi (L × W)</span>
                <span class="s-val mono">{{ geometry.length_mm ? `${geometry.length_mm} × ${geometry.width_mm} mm` : '-' }}</span>
              </div>
              <div class="stat-row">
                <span class="s-label">Indeks bentuk (ESI)</span>
                <span class="s-val mono">{{ geometry.esi_percentage ? `${geometry.esi_percentage}% (${geometry.shape_status})` : '-' }}</span>
              </div>
              <div class="stat-row">
                <span class="s-label">Estimasi bobot</span>
                <span class="s-val mono">{{ geometry.estimated_weight_gram ? `~${geometry.estimated_weight_gram} g` : '-' }}</span>
              </div>
              <div class="stat-row">
                <span class="s-label">Kategori ukuran SNI</span>
                <span class="s-val">{{ geometry.size_category || '-' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Modul 3: LLM Google Gemini (Auditor Mutu SNI) -->
        <div class="llm-card">
          <div class="llm-header">
            <div class="llm-header-left">
              <div class="auditor-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
              </div>
              <div>
                <div class="llm-title">Auditor Mutu AI (Google Gemini)</div>
                <div class="llm-meta-row">
                  <span class="llm-model-tag">gemini-3.5-flash</span>
                  <span class="llm-std-tag">SNI 3926:2023</span>
                </div>
              </div>
            </div>
            <button class="chat-toggle-btn" :class="{ active: showChat }" @click="showChat = !showChat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span>{{ showChat ? 'Tutup Chat Auditor' : 'Tanya Auditor Mutu' }}</span>
            </button>
          </div>

          <!-- Tampilan Narasi Interpretasi Otomatis -->
          <div class="llm-narrative-box">
            <div v-if="llmInterpretation" class="narrative-content">
              {{ llmInterpretation }}
            </div>
            <div v-else class="narrative-placeholder">
              Narasi interpretasi resmi dari Google Gemini akan muncul setelah proses analisis cangkang telur selesai.
            </div>
          </div>

          <!-- Panel Chat Interaktif Tanya-Jawab dengan Gemini -->
          <div v-if="showChat" class="llm-chat-panel">
            <div class="chat-history" ref="chatHistoryRef">
              <div
                v-for="(msg, cIdx) in chatMessages"
                :key="cIdx"
                class="chat-bubble"
                :class="msg.role"
              >
                <div class="bubble-sender">{{ msg.role === 'user' ? 'Operator' : 'Auditor Gemini SNI' }}</div>
                <div class="bubble-text">{{ msg.content }}</div>
              </div>
              <div v-if="isChatLoading" class="chat-bubble assistant typing">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
              </div>
            </div>

            <!-- Quick Prompt Pills -->
            <div class="prompt-pills">
              <button
                class="pill-btn"
                @click="sendQuickPrompt('Mengapa telur ini masuk grade keputusan tersebut menurut SNI?')"
              >
                Mengapa masuk grade ini?
              </button>
              <button
                class="pill-btn"
                @click="sendQuickPrompt('Apakah telur dengan kondisi ini aman untuk konsumsi manusia?')"
              >
                Apakah aman dikonsumsi?
              </button>
              <button
                class="pill-btn"
                @click="sendQuickPrompt('Jelaskan batas toleransi cacat cangkang pada SNI 3926:2023')"
              >
                Batas toleransi SNI 3926
              </button>
            </div>

            <!-- Chat Input -->
            <div class="chat-input-row">
              <input
                type="text"
                v-model="userQuery"
                class="chat-input"
                placeholder="Tanyakan hal teknis seputar mutu telur ini ke Auditor Gemini..."
                @keyup.enter="sendChatMessage"
              />
              <button class="chat-send-btn" :disabled="!userQuery.trim() || isChatLoading" @click="sendChatMessage">
                Kirim
              </button>
            </div>
          </div>
        </div>

        <!-- Technical JSON Accordion -->
        <details class="json-details">
          <summary class="json-summary">
            <span>Respons Mentah API (JSON)</span>
            <span class="json-endpoint">POST /api/v1/predict</span>
          </summary>
          <pre class="json-box">{{ rawJson ? JSON.stringify(rawJson, null, 2) : '// Respons POST /api/v1/predict dari Flask akan tampil di sini.' }}</pre>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { eggApiService } from '../services/eggApiService'

const props = defineProps({
  triggerToast: { type: Function, default: () => {} }
})

// Connection
const apiOnline = ref(false)
const apiUrl = ref(eggApiService.getBaseUrl())

// File handling
const fileInputRef = ref(null)
const isDragging = ref(false)
const selectedFiles = ref([])
const angleItems = ref([])
const canvasRefs = ref({})

// Prediction Results
const isAnalyzing = ref(false)
const rawJson = ref(null)
const finalDecision = ref({})
const inspectionSummary = ref({})
const geometry = ref({})

// LLM
const llmInterpretation = ref('')
const showChat = ref(false)
const userQuery = ref('')
const isChatLoading = ref(false)
const chatHistoryRef = ref(null)
const chatMessages = ref([
  {
    role: 'assistant',
    content: 'Halo! Saya adalah Auditor Mutu SNI 3926:2023 bertenaga Google Gemini. Ada yang ingin Anda konfirmasikan terkait penilaian fisik cangkang atau klasifikasi mutu telur ini?'
  }
])

const setCanvasRef = (el, idx) => {
  if (el) canvasRefs.value[idx] = el
}

// Health check
const checkHealth = async () => {
  const res = await eggApiService.checkHealth()
  apiOnline.value = res.online
}

const updateApiUrl = () => {
  eggApiService.setBaseUrl(apiUrl.value)
  checkHealth()
  props.triggerToast(`Base URL Flask diubah: ${apiUrl.value}`)
}

onMounted(() => {
  checkHealth()
  setInterval(checkHealth, 5000)
})

// Trigger File Input
const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleDrop = (e) => {
  isDragging.value = false
  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    processFiles(Array.from(e.dataTransfer.files))
  }
}

const handleFileInputChange = (e) => {
  if (e.target.files && e.target.files.length > 0) {
    processFiles(Array.from(e.target.files))
  }
}

const processFiles = (files) => {
  const images = files.filter(f => f.type.startsWith('image/'))
  if (images.length === 0) {
    props.triggerToast('Harap pilih file gambar (JPG/PNG)!')
    return
  }

  selectedFiles.value = images
  angleItems.value = images.map((file, idx) => ({
    name: file.name,
    file,
    detectedClass: '',
    confidence: 0,
    statusText: 'Siap Analisis',
    detections: []
  }))

  nextTick(() => {
    images.forEach((file, idx) => {
      const reader = new FileReader()
      reader.onload = (evt) => {
        const img = new Image()
        img.onload = () => {
          const canvas = canvasRefs.value[idx]
          if (canvas) {
            canvas.width = img.naturalWidth || img.width
            canvas.height = img.naturalHeight || img.height
            const ctx = canvas.getContext('2d')
            ctx.drawImage(img, 0, 0)
          }
        }
        img.src = evt.target.result
      }
      reader.readAsDataURL(file)
    })
  })

  props.triggerToast(`Berhasil memilih ${images.length} citra telur.`)
}

// Draw Bounding Boxes on Canvas
const drawDetections = (idx, file, detections) => {
  const canvas = canvasRefs.value[idx]
  if (!canvas) return

  const reader = new FileReader()
  reader.onload = (evt) => {
    const img = new Image()
    img.onload = () => {
      canvas.width = img.naturalWidth || img.width
      canvas.height = img.naturalHeight || img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)

      if (!detections || detections.length === 0) return

      detections.forEach((det) => {
        const [x1, y1, x2, y2] = det.bbox_xyxy
        const w = x2 - x1
        const h = y2 - y1
        const cName = det.class_name
        const conf = (det.confidence * 100).toFixed(1)

        let color = '#10b981' // green good
        if (cName === 'cracked') color = '#ef4444' // red
        if (cName === 'dirt') color = '#3b82f6' // blue Grade B

        ctx.lineWidth = Math.max(3, Math.round(canvas.width * 0.007))
        ctx.strokeStyle = color
        ctx.strokeRect(x1, y1, w, h)

        const label = `${cName.toUpperCase()} ${conf}%`
        const fontSize = Math.max(13, Math.round(canvas.width * 0.038))
        ctx.font = `bold ${fontSize}px sans-serif`
        const textWidth = ctx.measureText(label).width
        const pad = 6

        ctx.fillStyle = color
        ctx.fillRect(x1, Math.max(0, y1 - fontSize - pad * 2), textWidth + pad * 2, fontSize + pad * 2)

        ctx.fillStyle = '#ffffff'
        ctx.fillText(label, x1 + pad, Math.max(fontSize, y1 - pad))
      })
    }
    img.src = evt.target.result
  }
  reader.readAsDataURL(file)
}

// Run Prediction to Flask API
const runPrediction = async () => {
  if (selectedFiles.value.length === 0) return

  isAnalyzing.value = true
  try {
    const data = await eggApiService.predictEgg(selectedFiles.value)
    rawJson.value = data

    if (data.is_egg === false || data.status === 'not_egg') {
      finalDecision.value = {
        grade: '',
        grade_code: 'NOT_EGG',
        reason: data.final_grading_decision?.reason || 'Objek pada citra bukan telur ayam valid.',
        hardware_sorting_action: 'Bukan Objek Telur — Keputusan Mutu Dikosongkan',
        standard_reference: 'SNI 3926:2023 (Tabel 1: Kerabang & Bentuk)'
      }
      summary360.value = {}
      geometry.value = {}
      llmInterpretation.value = ''
    } else {
      // Summary & Decisions
      finalDecision.value = data.final_grading_decision || {}
      summary360.value = {
        totalAngles: data.total_angles,
        dominantDefect: data.summary_360?.dominant_defect,
        confidence: data.summary_360?.confidence,
        notes: data.summary_360?.notes
      }
      geometry.value = data.opencv_geometry_inspection || {}
      llmInterpretation.value = data.llm_interpretation || ''
    }

    // Update angle items
    const angles = data.angles || []
    angles.forEach((ang, idx) => {
      if (angleItems.value[idx]) {
        angleItems.value[idx].detectedClass = ang.detected_class
        angleItems.value[idx].confidence = ang.confidence
        const statusLabel = ang.detected_class === 'not_egg'
          ? 'BUKAN TELUR'
          : `${ang.detected_class.toUpperCase()} (${(ang.confidence * 100).toFixed(0)}%)`
        angleItems.value[idx].statusText = statusLabel
        angleItems.value[idx].detections = ang.detections || []

        drawDetections(idx, selectedFiles.value[idx], ang.detections || [])
      }
    })

    if (data.is_egg === false || data.status === 'not_egg') {
      props.triggerToast('⚠️ Objek bukan telur ayam valid. Semua metrik dikosongkan.')
    } else {
      props.triggerToast('Analisis & Audit SNI berhasil diselesaikan!')
    }
  } catch (err) {
    console.error(err)
    props.triggerToast(`Gagal analisis: ${err.message || 'Server error'}`)
  } finally {
    isAnalyzing.value = false
  }
}

// Send Chat Message to Gemini
const sendChatMessage = async () => {
  const query = userQuery.value.trim()
  if (!query || isChatLoading.value) return

  chatMessages.value.push({ role: 'user', content: query })
  userQuery.value = ''
  isChatLoading.value = true

  // Scroll to bottom
  nextTick(() => {
    if (chatHistoryRef.value) chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
  })

  try {
    const historyPayload = chatMessages.value.slice(-6).map(m => ({
      role: m.role,
      content: m.content
    }))

    const replyData = await eggApiService.chatWithLLM(query, historyPayload, rawJson.value)
    chatMessages.value.push({
      role: 'assistant',
      content: replyData.reply || 'Tidak ada balasan dari model auditor.'
    })
  } catch (err) {
    chatMessages.value.push({
      role: 'assistant',
      content: `⚠️ Maaf, terjadi kesalahan saat menghubungi auditor: ${err.message || 'Network error'}`
    })
  } finally {
    isChatLoading.value = false
    nextTick(() => {
      if (chatHistoryRef.value) chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
    })
  }
}

const sendQuickPrompt = (promptText) => {
  userQuery.value = promptText
  sendChatMessage()
}

// Reset
const resetAll = () => {
  selectedFiles.value = []
  angleItems.value = []
  canvasRefs.value = {}
  rawJson.value = null
  finalDecision.value = {}
  inspectionSummary.value = {}
  geometry.value = {}
  llmInterpretation.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
  props.triggerToast('Simulator telah di-reset ke kondisi awal.')
}

// Styling Helpers
const getBorderClass = (cName) => {
  if (cName === 'cracked') return 'border-cracked'
  if (cName === 'dirt') return 'border-dirt'
  if (cName === 'good') return 'border-good'
  if (cName === 'not_egg') return 'border-not-egg'
  return ''
}

const getTagClass = (cName) => {
  if (cName === 'cracked') return 'tag-cracked'
  if (cName === 'dirt') return 'tag-dirt'
  if (cName === 'good') return 'tag-good'
  if (cName === 'not_egg') return 'tag-not-egg'
  return 'tag-idle'
}

const heroGradeClass = computed(() => {
  const code = finalDecision.value?.grade_code
  if (code === 'NOT_EGG') return 'hero-grade-not-egg'
  if (code === 'MUTU_I') return 'hero-grade-a'
  if (code === 'MUTU_II') return 'hero-grade-b'
  if (code === 'MUTU_III' || code === 'REJECT') return 'hero-grade-reject'
  return ''
})

const hugeBadgeClass = computed(() => {
  const code = finalDecision.value?.grade_code
  if (code === 'NOT_EGG') return 'badge-not-egg'
  if (code === 'MUTU_I') return 'badge-a'
  if (code === 'MUTU_II') return 'badge-b'
  return 'badge-reject'
})
</script>

<style scoped>
.simulator-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Page Header */
.sim-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.sim-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.sim-sub {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 4px;
}

.api-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.api-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  border-radius: 9999px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.api-status-pill.online {
  background-color: var(--teal-light);
  color: var(--teal-primary);
  border-color: var(--teal-border);
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: currentColor;
  box-shadow: 0 0 6px currentColor;
  animation: pulse-dot 1.8s infinite ease-in-out;
}

.api-input {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 6px;
  padding: 7px 11px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-title);
  outline: none;
  width: 186px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.api-input:focus {
  border-color: var(--teal-primary);
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
}

/* Main Split Grid */
.sim-grid {
  display: grid;
  grid-template-columns: 1fr 1.32fr;
  gap: 20px;
  align-items: start;
}

@media (max-width: 1080px) {
  .sim-grid {
    grid-template-columns: 1fr;
  }
}

.sim-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.head-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.head-icon {
  width: 17px;
  height: 17px;
  color: var(--teal-primary);
  flex-shrink: 0;
}

.head-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-title);
}

.file-count-badge {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 6px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

/* Drop Zone */
.drop-zone {
  border: 1.5px dashed var(--border-card);
  border-radius: 10px;
  padding: 26px 18px;
  text-align: center;
  cursor: pointer;
  background-color: var(--bg-card-subtle);
  transition: border-color 0.18s ease, background-color 0.18s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.drop-zone:hover,
.drop-zone.dragover {
  border-color: var(--teal-primary);
  background-color: var(--teal-light);
}

.drop-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  color: var(--teal-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.drop-icon svg {
  width: 20px;
  height: 20px;
}

.drop-prompt {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text-title);
}

.drop-hint {
  font-size: 0.74rem;
  color: var(--text-muted);
  line-height: 1.5;
  max-width: 44ch;
}

/* Preview Grid */
.angles-preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.76rem;
}

.angles-label {
  font-weight: 700;
  color: var(--text-body);
}

.clear-btn {
  background: none;
  border: none;
  color: var(--grade-c);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 700;
  cursor: pointer;
}

.clear-btn:hover {
  text-decoration: underline;
}

.angles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
  gap: 10px;
  max-height: 280px;
  overflow-y: auto;
}

.angles-empty {
  grid-column: 1 / -1;
  text-align: center;
  font-size: 0.75rem;
  color: var(--text-muted);
  padding: 24px 16px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  line-height: 1.5;
}

.angle-card {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.angle-card.border-good    { border-color: var(--grade-a); }
.angle-card.border-dirt    { border-color: var(--grade-b); }
.angle-card.border-cracked,
.angle-card.border-not-egg { border-color: var(--grade-c); }

.angle-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 8px;
  font-size: 0.65rem;
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--border-subtle);
}

.angle-idx {
  font-weight: 700;
  color: var(--text-muted);
}

.angle-tag {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
}

.tag-idle    { background-color: var(--bg-card-subtle); color: var(--text-muted); border: 1px solid var(--border-card); }
.tag-good    { background-color: var(--grade-a-bg); color: var(--grade-a); }
.tag-dirt    { background-color: var(--grade-b-bg); color: var(--grade-b); }
.tag-cracked,
.tag-not-egg { background-color: var(--grade-c-bg); color: var(--grade-c); }

.angle-canvas-wrap {
  width: 100%;
  aspect-ratio: 1;
  background-color: #0b111e;
  display: flex;
  align-items: center;
  justify-content: center;
}

.angle-canvas {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Action Buttons */
.btn-actions {
  display: flex;
  gap: 10px;
  padding-top: 4px;
}

.action-btn {
  padding: 9px 16px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
}

.btn-icon {
  width: 14px;
  height: 14px;
}

.btn-analyze {
  flex: 1;
  background-color: var(--teal-primary);
  border: 1px solid var(--teal-primary);
  color: #ffffff;
}

.btn-analyze:hover:not(:disabled) {
  background-color: var(--teal-dark);
  border-color: var(--teal-dark);
  transform: translateY(-1px);
}

.btn-analyze:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.btn-reset {
  background-color: var(--bg-card);
  color: var(--text-body);
  border: 1px solid var(--border-card);
}

.btn-reset:hover {
  background-color: var(--bg-card-hover);
  border-color: var(--text-muted);
  color: var(--text-title);
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Results Column */
.results-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Verdict Panel */
.hero-grade-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 18px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--shadow-sm);
  gap: 16px;
}

.hero-grade-card.hero-grade-a {
  background-color: var(--grade-a-bg);
  border-color: var(--grade-a-border);
}

.hero-grade-card.hero-grade-b {
  background-color: var(--grade-b-bg);
  border-color: var(--grade-b-border);
}

.hero-grade-card.hero-grade-reject,
.hero-grade-card.hero-grade-not-egg {
  background-color: var(--grade-c-bg);
  border-color: var(--grade-c-border);
}

.action-row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--teal-primary);
  margin-bottom: 6px;
}

.hero-grade-card.hero-grade-b .action-row { color: var(--grade-b); }
.hero-grade-card.hero-grade-reject .action-row,
.hero-grade-card.hero-grade-not-egg .action-row { color: var(--grade-c); }

.action-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.action-pill {
  font-size: 0.78rem;
  font-weight: 700;
}

.hero-reason {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-title);
  line-height: 1.45;
}

.hero-subtext {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
  margin-top: 6px;
}

.hero-badge-huge {
  font-size: 1rem;
  font-weight: 800;
  padding: 10px 16px;
  border-radius: 8px;
  letter-spacing: -0.01em;
  text-align: center;
  white-space: nowrap;
}

.badge-a {
  background-color: var(--grade-a);
  color: #ffffff;
}

.badge-b {
  background-color: var(--grade-b);
  color: #ffffff;
}

.badge-reject,
.badge-not-egg {
  background-color: var(--grade-c);
  color: #ffffff;
}

/* Unified Dual Inspection Panel */
.inspection-panel {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  box-shadow: var(--shadow-sm);
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
}

@media (max-width: 700px) {
  .inspection-panel {
    grid-template-columns: 1fr;
  }
}

.inspect-col {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.inspect-col:first-child {
  border-right: 1px solid var(--border-card);
}

@media (max-width: 700px) {
  .inspect-col:first-child {
    border-right: none;
    border-bottom: 1px solid var(--border-card);
  }
}

.inspect-col-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
}

.col-icon {
  width: 15px;
  height: 15px;
  color: var(--teal-primary);
  flex-shrink: 0;
}

.mod-title {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-title);
}

.stat-list {
  display: flex;
  flex-direction: column;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 0.76rem;
  gap: 12px;
  padding: 7px 0;
  border-bottom: 1px solid var(--border-subtle);
}

.stat-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.s-label {
  color: var(--text-muted);
  flex-shrink: 0;
}

.s-val {
  font-weight: 600;
  color: var(--text-title);
  text-align: right;
}

.s-val.mono {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
}

.s-notes {
  font-size: 0.72rem;
  max-width: 210px;
  line-height: 1.4;
}

.defect-pill {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
}

.defect-pill.good    { background-color: var(--grade-a-bg); color: var(--grade-a); border: 1px solid var(--grade-a-border); }
.defect-pill.dirt    { background-color: var(--grade-b-bg); color: var(--grade-b); border: 1px solid var(--grade-b-border); }
.defect-pill.cracked { background-color: var(--grade-c-bg); color: var(--grade-c); border: 1px solid var(--grade-c-border); }

/* LLM Auditor Panel */
.llm-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 18px 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.llm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.llm-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.auditor-icon-box {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  color: var(--teal-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.auditor-icon-box svg {
  width: 16px;
  height: 16px;
}

.llm-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-title);
}

.llm-meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}

.llm-model-tag {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  color: var(--teal-primary);
}

.llm-std-tag {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--text-muted);
}

.chat-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  padding: 7px 12px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-body);
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.chat-toggle-btn:hover,
.chat-toggle-btn.active {
  background-color: var(--teal-light);
  border-color: var(--teal-border);
  color: var(--teal-primary);
}

.chat-toggle-btn svg {
  width: 14px;
  height: 14px;
}

.llm-narrative-box {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 14px 16px;
  font-size: 0.8rem;
  line-height: 1.6;
  color: var(--text-body);
}

.narrative-placeholder {
  color: var(--text-muted);
}

/* LLM Inline Chat */
.llm-chat-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 1px solid var(--border-subtle);
  padding-top: 14px;
}

.chat-history {
  max-height: 220px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 4px;
}

.chat-bubble {
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 0.78rem;
  line-height: 1.5;
  max-width: 85%;
}

.chat-bubble.user {
  align-self: flex-end;
  background-color: #0f1c2e;
  color: #f8fafc;
}

.chat-bubble.assistant {
  align-self: flex-start;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  color: var(--text-body);
}

.bubble-sender {
  font-size: 0.66rem;
  font-weight: 700;
  margin-bottom: 3px;
  opacity: 0.75;
}

.prompt-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pill-btn {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 6px;
  padding: 5px 10px;
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-body);
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
}

.pill-btn:hover {
  border-color: var(--teal-border);
  background-color: var(--teal-light);
  color: var(--teal-primary);
}

.chat-input-row {
  display: flex;
  gap: 8px;
}

.chat-input {
  flex: 1;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 6px;
  padding: 8px 12px;
  font-family: var(--font-sans);
  font-size: 0.8rem;
  color: var(--text-title);
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.chat-input:focus {
  border-color: var(--teal-primary);
  background-color: var(--bg-card);
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
}

.chat-send-btn {
  background-color: var(--teal-primary);
  color: #ffffff;
  border: 1px solid var(--teal-primary);
  padding: 8px 16px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.chat-send-btn:hover:not(:disabled) {
  background-color: var(--teal-dark);
}

.chat-send-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.typing-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--teal-primary);
  margin-right: 4px;
  animation: blink 1.2s infinite;
}

.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

/* JSON Accordion */
.json-details {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 12px 16px;
}

.json-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-body);
  cursor: pointer;
  list-style: none;
}

.json-summary::-webkit-details-marker {
  display: none;
}

.json-endpoint {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-muted);
}

.json-box {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  padding: 12px;
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-body);
  max-height: 220px;
  overflow-y: auto;
  line-height: 1.5;
}
</style>
