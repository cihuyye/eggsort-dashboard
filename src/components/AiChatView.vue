<template>
  <div class="ai-chat-page-wrapper">
    <!-- Unified Auditor Consultation Console -->
    <div class="chat-console-frame">
      <!-- Top Console Header Bar -->
      <div class="console-header">
        <div class="header-left">
          <div class="ai-avatar-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
          </div>
          <div class="header-text">
            <div class="title-row">
              <h1 class="main-title">Auditor Mutu AI</h1>
              <span class="api-status-pill" :class="apiOnline ? 'pill-online' : 'pill-offline'">
                <span class="status-dot"></span>
                <span>{{ apiOnline ? 'API Terhubung' : 'Offline' }}</span>
              </span>
            </div>
            <p class="header-tagline">Konsultasi mutu dan standardisasi telur ayam konsumsi (SNI 3926:2023)</p>
          </div>
        </div>

        <!-- Action Toolbar -->
        <div class="header-actions">
          <button class="header-btn btn-info-highlight" @click="showInfoModal = true" title="Tentang Auditor AI, Guardrail, & Standar SNI">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span>Info &amp; Standar</span>
          </button>

          <button class="header-btn" :class="{ 'btn-key-active': !!savedApiKey }" @click="openKeyModal" title="Atur Google Gemini API Key">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 2l-2 2m-1.5 1.5L14 9l-1.5-1.5-7 7a2 2 0 0 0 0 3l2 2a2 2 0 0 0 3 0l7-7L19 11l3.5-3.5a2 2 0 0 0 0-3L21 2z" />
            </svg>
            <span>{{ savedApiKey ? 'Gemini Key (Aktif)' : 'Setel API Key' }}</span>
          </button>

          <button class="header-btn" @click="copyConversation" title="Salin riwayat percakapan">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Salin</span>
          </button>

          <button class="header-btn btn-danger-subtle" @click="clearChat" title="Reset percakapan dari awal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span>Bersihkan</span>
          </button>
        </div>
      </div>

      <!-- Context Inspection Strip -->
      <div class="context-bar" :class="{ 'context-active': useContext && hasValidEgg }">
        <div class="context-left">
          <svg class="context-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2C8 2 4.5 7 4.5 13.5C4.5 18 7.8 22 12 22C16.2 22 19.5 18 19.5 13.5C19.5 7 16 2 12 2Z" />
          </svg>
          <div v-if="hasValidEgg" class="context-compact-info">
            <span class="egg-id-badge">{{ currentEgg.eggId }}</span>
            <span class="grade-pill" :class="gradePillClass">{{ currentEgg.gradeLabel || currentEgg.grade }}</span>
            <span class="meta-divider"></span>
            <span class="meta-tag">Cangkang: <strong>{{ currentEgg.shellIntegrity }}</strong></span>
            <span class="meta-divider"></span>
            <span class="meta-tag">ESI: <strong class="mono">{{ currentEgg.shapeIndex }}%</strong></span>
            <span class="meta-divider"></span>
            <span class="meta-tag">Bobot: <strong class="mono">{{ currentEgg.weight || currentEgg.estimatedWeight || '56.4' }}g</strong></span>
          </div>
          <div v-else class="context-compact-info context-idle">
            <span>Mode Bebas aktif — konsultasi regulasi SNI 3926:2023 tanpa konteks telur spesifik.</span>
          </div>
        </div>

        <div class="context-toggle-wrap">
          <label class="toggle-label" :class="{ disabled: !hasValidEgg }" title="Sertakan data telur hasil inspeksi aktif ke dalam konteks tanya-jawab AI">
            <input type="checkbox" v-model="useContext" :disabled="!hasValidEgg" />
            <span class="toggle-slider"></span>
            <span class="toggle-text">Kaitkan Data Telur</span>
          </label>
        </div>
      </div>

      <!-- Chat Messages Scroll Area -->
      <div class="chat-messages-area" ref="chatAreaRef">
        <div
          v-for="(msg, idx) in chatMessages"
          :key="idx"
          class="chat-row"
          :class="msg.role"
        >
          <!-- Assistant Avatar -->
          <div v-if="msg.role === 'assistant'" class="msg-avatar assistant">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>

          <!-- Message Bubble -->
          <div class="msg-bubble-wrap">
            <div class="msg-header">
              <span class="msg-sender">{{ msg.role === 'user' ? 'Operator' : 'Auditor Mutu SNI' }}</span>
              <span class="msg-time">{{ msg.time }}</span>
            </div>

            <div
              class="msg-bubble"
              :class="{
                'bubble-user': msg.role === 'user',
                'bubble-assistant': msg.role === 'assistant',
                'bubble-warning': msg.isWarning
              }"
            >
              <div class="msg-content-html" v-html="renderMessage(msg.content)"></div>

              <div v-if="idx === 0 && msg.role === 'assistant'" class="greeting-action-row">
                <button class="greeting-info-btn" @click="showInfoModal = true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <span>Pelajari Standar SNI &amp; Aturan Mutu</span>
                </button>
              </div>
            </div>
          </div>

          <!-- User Avatar -->
          <div v-if="msg.role === 'user'" class="msg-avatar user">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="isChatLoading" class="chat-row assistant">
          <div class="msg-avatar assistant">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div class="msg-bubble-wrap">
            <div class="msg-header">
              <span class="msg-sender">Auditor Mutu SNI</span>
              <span class="msg-time">Menganalisis…</span>
            </div>
            <div class="msg-bubble bubble-assistant typing-bubble">
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-text">Menyusun jawaban berbasis SNI 3926:2023…</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Suggestion Chips -->
      <div class="quick-chips-bar">
        <span class="chips-label">Topik Cepat</span>
        <div class="chips-scroll">
          <button
            v-for="(chip, cIdx) in quickChips"
            :key="cIdx"
            class="chip-btn"
            @click="sendQuickChip(chip.prompt)"
            :disabled="isChatLoading"
          >
            {{ chip.label }}
          </button>
        </div>
      </div>

      <!-- Input Composer -->
      <div class="chat-input-container">
        <div class="input-box-wrapper">
          <textarea
            v-model="userQuery"
            class="chat-textarea"
            rows="1"
            placeholder="Tanyakan regulasi mutu telur, batas toleransi noda, retak, atau ESI... (Tekan Enter)"
            @keydown.enter.exact.prevent="sendChatMessage"
            :disabled="isChatLoading"
          ></textarea>
          <button
            class="send-btn"
            @click="sendChatMessage"
            :disabled="!userQuery.trim() || isChatLoading"
            title="Kirim Pesan (Enter)"
          >
            <svg v-if="!isChatLoading" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
            <span v-else class="btn-spinner"></span>
            <span>Kirim</span>
          </button>
        </div>

        <div class="chat-footer-notes">
          <button class="footer-info-link" @click="showInfoModal = true">
            <span>Berbasis SNI 3926:2023 &amp; Google Gemini</span>
            <span class="footer-sep"></span>
            <span class="link-underline">Info Sistem &amp; Standar</span>
          </button>
          <span class="note-item mono">Shift + Enter untuk baris baru</span>
        </div>
      </div>
    </div>

    <!-- Modal Informasi & Standar SNI -->
    <div v-if="showInfoModal" class="modal-backdrop" @click.self="showInfoModal = false">
      <div class="modal-card modal-card-lg">
        <div class="modal-header">
          <div class="modal-title-row">
            <div class="modal-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <div>
              <h3>Tentang Auditor Mutu AI &amp; Regulasi SNI</h3>
              <p class="modal-subtitle">Panduan sistem, standar acuan mutu, dan mekanisme pengendali integritas</p>
            </div>
          </div>
          <button class="modal-close-btn" @click="showInfoModal = false" aria-label="Tutup modal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <!-- Navigation Tabs Modal -->
        <div class="modal-tabs">
          <button
            class="modal-tab-btn"
            :class="{ active: infoActiveTab === 'standar' }"
            @click="infoActiveTab = 'standar'"
          >
            Standar SNI 3926:2023
          </button>
          <button
            class="modal-tab-btn"
            :class="{ active: infoActiveTab === 'guardrail' }"
            @click="infoActiveTab = 'guardrail'"
          >
            Guardrail Anti-Halusinasi
          </button>
          <button
            class="modal-tab-btn"
            :class="{ active: infoActiveTab === 'model' }"
            @click="infoActiveTab = 'model'"
          >
            Model AI &amp; Arsitektur
          </button>
        </div>

        <div class="modal-body-scroll">
          <!-- TAB 1: STANDAR SNI 3926:2023 -->
          <div v-if="infoActiveTab === 'standar'" class="info-section">
            <h4 class="section-title">Klasifikasi Mutu Sistem 3-Jalur Berbasis SNI 3926:2023 (Tabel 1)</h4>
            <div class="grade-spec-list">
              <div class="grade-spec-row">
                <div class="box-header">
                  <span class="grade-badge badge-a">Grade A (Mutu I SNI)</span>
                  <span class="grade-market">Jalur Gate 1 / Ritel Prima</span>
                </div>
                <ul class="grade-specs-list">
                  <li><strong>Kerabang:</strong> Utuh, halus, tebal, dan bersih bebas noda maupun kotoran.</li>
                  <li><strong>Indeks Bentuk (ESI):</strong> Normal proporsional antara 72% – 76%.</li>
                  <li><strong>Aksi Mekanik:</strong> Gate 1 mengarahkan ke wadah Grade A (Mutu I).</li>
                </ul>
              </div>

              <div class="grade-spec-row">
                <div class="box-header">
                  <span class="grade-badge badge-b">Grade B (Mutu II SNI)</span>
                  <span class="grade-market">Jalur Gate 2 / Komersial</span>
                </div>
                <ul class="grade-specs-list">
                  <li><strong>Kerabang:</strong> Utuh, halus, sedikit noda maks. 1/32 (≤ 3,125%) tanpa kotoran.</li>
                  <li><strong>Indeks Bentuk (ESI):</strong> Tetap Normal pada rentang 72% – 76% (SNI Tabel 1).</li>
                  <li><strong>Aksi Mekanik:</strong> Gate 2 mengarahkan ke wadah Grade B (Mutu II).</li>
                </ul>
              </div>

              <div class="grade-spec-row">
                <div class="box-header">
                  <span class="grade-badge badge-c">Grade C (Reject — Mutu III SNI &amp; Afkir)</span>
                  <span class="grade-market">Jalur Gate 3 / Reject</span>
                </div>
                <ul class="grade-specs-list">
                  <li><strong>Kerabang:</strong> Retak/tidak utuh, noda &gt; 1/32 (&gt; 3,125%), atau ditemukan kotoran.</li>
                  <li><strong>Indeks Bentuk (ESI):</strong> Abnormal (&lt;72% atau &gt;76%, masuk Mutu III SNI).</li>
                  <li><strong>Aksi Mekanik:</strong> Gate 3 / Reject Ejector mengalihkan ke jalur Grade C (Reject).</li>
                </ul>
              </div>
            </div>

            <h4 class="section-title mt-4">Klasifikasi Bobot Telur (Pasal 4.2 SNI 3926:2023)</h4>
            <div class="weight-table-wrap">
              <table class="simple-table">
                <thead>
                  <tr>
                    <th>Kategori Ukuran</th>
                    <th>Bobot per Butir</th>
                    <th>Acuan Resmi Pasal 4.2</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Besar</strong></td>
                    <td class="mono">&gt; 60 gram</td>
                    <td>Pasal 4.2.c SNI 3926:2023</td>
                  </tr>
                  <tr>
                    <td><strong>Sedang</strong></td>
                    <td class="mono">50 – 60 gram</td>
                    <td>Pasal 4.2.b SNI 3926:2023 (50 g s/d 60 g)</td>
                  </tr>
                  <tr>
                    <td><strong>Kecil</strong></td>
                    <td class="mono">&lt; 50 gram</td>
                    <td>Pasal 4.2.a SNI 3926:2023</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB 2: GUARDRAIL ANTI-HALUSINASI -->
          <div v-if="infoActiveTab === 'guardrail'" class="info-section">
            <h4 class="section-title">Mekanisme Pengendali Integritas Data (Anti-Halusinasi)</h4>
            <div class="guardrail-matrix">
              <div class="guardrail-cell">
                <h5>Grounding Data Ketat</h5>
                <p>AI hanya diperbolehkan merujuk pada data numerik hasil inspeksi sensor (YOLOv8 &amp; OpenCV) dan dilarang mengarang angka di luar input.</p>
              </div>
              <div class="guardrail-cell">
                <h5>Konsistensi Vonis Mutu</h5>
                <p>Keputusan Grade dari Decision Engine SNI bersifat mutlak. AI dilarang mengubah atau menyarankan grade berbeda.</p>
              </div>
              <div class="guardrail-cell">
                <h5>Suhu Deterministik (Temp: 0.2)</h5>
                <p>Parameter generasi disetel rendah (temperature 0.2, top_p 0.8) agar respon bersifat faktual, ilmiah, dan tidak bias kreatif.</p>
              </div>
              <div class="guardrail-cell">
                <h5>Pembatas Topik (Negative Keywords)</h5>
                <p>Prompt di luar telur (pemrograman, politik, resep umum, dll) otomatis ditolak dengan peringatan batasan sistem.</p>
              </div>
              <div class="guardrail-cell">
                <h5>Post-Filter Keamanan Pangan</h5>
                <p>Memastikan telur retak tidak pernah direkomendasikan untuk dikonsumsi mentah/setengah matang karena bahaya patogen.</p>
              </div>
              <div class="guardrail-cell">
                <h5>History Limiter</h5>
                <p>Riwayat percakapan dibatasi 10 turn terakhir untuk mencegah context drift (penyimpangan konteks percakapan).</p>
              </div>
            </div>
          </div>

          <!-- TAB 3: MODEL & ARSITEKTUR -->
          <div v-if="infoActiveTab === 'model'" class="info-section">
            <h4 class="section-title">Arsitektur Integrasi AI</h4>
            <div class="tech-spec-list">
              <div class="tech-spec-row">
                <span class="spec-label">Model Utama</span>
                <span class="spec-value mono">Google Gemini (gemini-3.5-flash)</span>
              </div>
              <div class="tech-spec-row">
                <span class="spec-label">Auto-Fallback Chain</span>
                <span class="spec-value mono">gemini-3.5-flash → gemini-3.5-flash-lite → gemini-3.6-flash</span>
              </div>
              <div class="tech-spec-row">
                <span class="spec-label">SDK Driver</span>
                <span class="spec-value mono">google-genai v3.6.1 (Official SDK via v1beta)</span>
              </div>
              <div class="tech-spec-row">
                <span class="spec-label">Fallback Offline</span>
                <span class="spec-value">SNI Rule-based Knowledge Engine (Aktif otomatis saat offline)</span>
              </div>
              <div class="tech-spec-row">
                <span class="spec-label">Computer Vision</span>
                <span class="spec-value">YOLOv8-seg (Inspeksi Cangkang) + OpenCV (Dimensi &amp; ESI)</span>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="modal-btn btn-primary" @click="showInfoModal = false">Tutup Panduan</button>
        </div>
      </div>
    </div>

    <!-- Modal Pengaturan API Key -->
    <div v-if="showKeyModal" class="modal-backdrop" @click.self="showKeyModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title-row">
            <div class="modal-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 2l-2 2m-1.5 1.5L14 9l-1.5-1.5-7 7a2 2 0 0 0 0 3l2 2a2 2 0 0 0 3 0l7-7L19 11l3.5-3.5a2 2 0 0 0 0-3L21 2z" />
              </svg>
            </div>
            <div>
              <h3>Konfigurasi Google Gemini API Key</h3>
              <p class="modal-subtitle">Aktifkan koneksi langsung ke Google AI Studio</p>
            </div>
          </div>
          <button class="modal-close-btn" @click="showKeyModal = false" aria-label="Tutup modal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <p class="modal-desc">
            Masukkan <strong>Google Gemini API Key</strong> Anda untuk mengaktifkan penalaran penuh Gemini AI.
            Jika tidak disetel, sistem tetap beroperasi menggunakan <strong>Engine Mutu SNI 3926:2023 (Offline Fallback)</strong>.
          </p>
          <div class="key-input-wrap">
            <label for="gemini-key-input">Gemini API Key</label>
            <input
              id="gemini-key-input"
              type="password"
              v-model="tempApiKey"
              placeholder="AIzaSy..."
              class="key-text-input"
            />
          </div>
          <div class="key-help">
            Dapatkan API Key gratis di <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio</a>.
          </div>
        </div>
        <div class="modal-footer">
          <button class="modal-btn btn-danger-outline" @click="removeApiKey" v-if="savedApiKey">Hapus Key</button>
          <button class="modal-btn btn-secondary" @click="showKeyModal = false">Batal</button>
          <button class="modal-btn btn-primary" @click="saveApiKey">Simpan Key</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { eggApiService } from '../services/eggApiService'

const props = defineProps({
  currentEgg: {
    type: Object,
    default: () => ({})
  },
  apiOnline: {
    type: Boolean,
    default: true
  },
  triggerToast: {
    type: Function,
    default: () => {}
  }
})

// State chat
const userQuery = ref('')
const isChatLoading = ref(false)
const chatAreaRef = ref(null)
const useContext = ref(false) // Default ke Mode Bebas

// Modal Info & Standar SNI
const showInfoModal = ref(false)
const infoActiveTab = ref('standar') // 'standar' | 'guardrail' | 'model'

// Modal Pengaturan API Key Gemini
const showKeyModal = ref(false)
const savedApiKey = ref(localStorage.getItem('gemini_api_key') || '')
const tempApiKey = ref('')

const openKeyModal = () => {
  tempApiKey.value = savedApiKey.value
  showKeyModal.value = true
}

const saveApiKey = () => {
  const val = tempApiKey.value.trim()
  savedApiKey.value = val
  if (val) {
    localStorage.setItem('gemini_api_key', val)
    props.triggerToast('Google Gemini API Key berhasil disimpan!')
  } else {
    localStorage.removeItem('gemini_api_key')
    props.triggerToast('Beralih ke Engine Mutu SNI 3926:2023 (Offline Fallback).')
  }
  showKeyModal.value = false
}

const removeApiKey = () => {
  savedApiKey.value = ''
  tempApiKey.value = ''
  localStorage.removeItem('gemini_api_key')
  showKeyModal.value = false
  props.triggerToast('API Key dihapus. Menggunakan Engine Mutu SNI Offline.')
}

// Format waktu sekarang
const getNowTime = () => {
  const d = new Date()
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

// Pesan awal yang bersih dan ringkas (tidak memakan ruang layar)
const initialGreeting = {
  role: 'assistant',
  content: `Halo! Saya adalah **Auditor Mutu AI** berbasis standar **SNI 3926:2023** dan Google Gemini.

Silakan ajukan pertanyaan seputar kriteria sortir 3 jalur (**Grade A / Mutu I**, **Grade B / Mutu II**, dan **Grade C / Reject** yang mencakup Mutu III SNI & telur retak), toleransi noda, rumus Indeks Bentuk (ESI 72%–76%), bobot (Pasal 4.2), atau audit telur yang sedang diinspeksi.`,
  time: getNowTime(),
  isWarning: false
}

const chatMessages = ref([{ ...initialGreeting }])

// Validasi keberadaan data telur saat ini
const hasValidEgg = computed(() => {
  return props.currentEgg && props.currentEgg.grade && props.currentEgg.grade !== 'BUKAN TELUR'
})

// Class pill grade untuk context bar
const gradePillClass = computed(() => {
  const g = (props.currentEgg.grade || '').toUpperCase()
  if (g.includes('GRADE A') || (g.includes('MUTU I') && !g.includes('MUTU II') && !g.includes('MUTU III'))) return 'pill-grade-a'
  if (g.includes('GRADE B') || (g.includes('MUTU II') && !g.includes('MUTU III'))) return 'pill-grade-b'
  return 'pill-grade-c'
})

// Daftar Quick Chips
const quickChips = computed(() => {
  const chips = [
    {
      label: 'Syarat Grade A, B & C (Reject)',
      prompt: 'Jelaskan perbedaan spesifik antara Grade A (Mutu I), Grade B (Mutu II), dan Grade C (Reject yang mencakup Mutu III SNI & telur retak) berdasarkan SNI 3926:2023.'
    },
    {
      label: 'Standar Egg Shape Index (ESI)',
      prompt: 'Berapa nilai standar Egg Shape Index (ESI) Normal menurut SNI 3926:2023, bagaimana cara menghitungnya, dan bagaimana pemetaannya ke Grade A, Grade B, dan Grade C (Reject)?'
    },
    {
      label: 'Toleransi Noda Kotoran (Dirt)',
      prompt: 'Bagaimana batas toleransi luas noda kotoran cangkang telur untuk Grade A (Mutu I), Grade B (Mutu II), dan kapan harus masuk Grade C (Reject) menurut SNI?'
    },
    {
      label: 'Bahaya Cangkang Retak',
      prompt: 'Mengapa telur retak (cracked) maupun kondisi Mutu III SNI langsung masuk jalur Grade C (Reject) dan bagaimana risiko bakteri Salmonella?'
    }
  ]

  if (hasValidEgg.value) {
    chips.unshift({
      label: `Audit Telur Terkini (${props.currentEgg.eggId})`,
      prompt: `Tolong audit secara komprehensif data telur saat ini (${props.currentEgg.eggId}): jelaskan alasan penetapan grade ${props.currentEgg.gradeLabel || props.currentEgg.grade}, kondisi cangkang, nilai ESI, dan tindakan penanganan yang harus dilakukan!`
    })
  }

  return chips
})

// Susun payload context telur yang kompatibel dengan inspection_context backend
const buildInspectionContextPayload = () => {
  if (!useContext.value || !hasValidEgg.value) return null

  const egg = props.currentEgg
  const isCrack = (egg.yoloDefectClass === 'cracked') || (egg.shellIntegrity || '').toLowerCase().includes('retak')
  const isDirt = (egg.yoloDefectClass === 'dirt') || (egg.shellIntegrity || '').toLowerCase().includes('noda') || (egg.shellIntegrity || '').toLowerCase().includes('kotor')
  const estWeight = Number(egg.weight || egg.estimatedWeight || 56.4)
  const sizeCat = estWeight < 50 ? 'Kecil (< 50g)' : (estWeight <= 60 ? 'Sedang (50g - 60g)' : 'Besar (> 60g)')

  return {
    inspection_summary: {
      dominant_defect: egg.yoloDefectClass || 'good',
      confidence: ((egg.confidence || 98) / 100),
      has_crack: isCrack,
      has_dirt: isDirt,
      notes: egg.shellIntegritySub || egg.shellIntegrity || 'Inspeksi cangkang normal'
    },
    opencv_geometry_inspection: {
      length_mm: egg.length || 58.2,
      width_mm: egg.width || 43.1,
      esi_percentage: egg.shapeIndex || 74.0,
      shape_status: (egg.shapeIndex >= 72 && egg.shapeIndex <= 76) ? 'Normal (72-76%)' : (egg.shapeIndex < 72 ? 'Abnormal / Lonjong (< 72%)' : 'Abnormal / Bulat (> 76%)'),
      estimated_weight_gram: estWeight,
      size_category: sizeCat
    },
    final_grading_decision: {
      grade: egg.gradeLabel || egg.grade || 'Grade A (Mutu I)',
      grade_code: egg.grade === 'GRADE B' ? 'MUTU_II' : (egg.grade === 'REJECT' ? 'REJECT' : 'MUTU_I'),
      yolo_primary_factor: egg.shellIntegrity || 'Cangkang utuh dan bersih',
      reason: egg.sniAction || 'Sesuai dengan ketentuan SNI 3926:2023',
      hardware_sorting_action: egg.actuator || 'Gate 1: Kemas ke jalur Grade A (Mutu I)',
      standard_reference: 'SNI 3926:2023'
    }
  }
}

// Auto-scroll chat area
const scrollToBottom = () => {
  nextTick(() => {
    if (chatAreaRef.value) {
      chatAreaRef.value.scrollTop = chatAreaRef.value.scrollHeight
    }
  })
}

// Kirim pesan chat
const sendChatMessage = async () => {
  const query = userQuery.value.trim()
  if (!query || isChatLoading.value) return

  chatMessages.value.push({
    role: 'user',
    content: query,
    time: getNowTime(),
    isWarning: false
  })

  userQuery.value = ''
  isChatLoading.value = true
  scrollToBottom()

  try {
    const historyPayload = chatMessages.value
      .slice(-8)
      .map(m => ({
        role: m.role,
        content: m.content
      }))

    const inspectionContext = buildInspectionContextPayload()

    const replyData = await eggApiService.chatWithLLM(
      query,
      historyPayload,
      inspectionContext,
      savedApiKey.value || null
    )

    const isWarn = replyData.is_warning || (replyData.reply || '').includes('PERINGATAN: TOPIK DI LUAR KONTEKS')

    chatMessages.value.push({
      role: 'assistant',
      content: replyData.reply || 'Tidak ada balasan dari Auditor Mutu AI.',
      time: getNowTime(),
      isWarning: isWarn
    })
  } catch (err) {
    chatMessages.value.push({
      role: 'assistant',
      content: `Terjadi kendala saat menghubungi Auditor Mutu AI: ${err.message || 'Gagal terhubung ke API backend (Port 8000)'}. Pastikan server Flask aktif.`,
      time: getNowTime(),
      isWarning: true
    })
  } finally {
    isChatLoading.value = false
    scrollToBottom()
  }
}

// Kirim quick suggestion chip
const sendQuickChip = (promptText) => {
  if (promptText.includes('Audit Telur Terkini') || promptText.includes('telur saat ini')) {
    useContext.value = true
  }
  userQuery.value = promptText
  sendChatMessage()
}

// Reset chat
const clearChat = () => {
  chatMessages.value = [{ ...initialGreeting, time: getNowTime() }]
  props.triggerToast('Riwayat percakapan auditor telah direset.')
}

// Salin percakapan ke clipboard
const copyConversation = async () => {
  try {
    const text = chatMessages.value
      .map(m => `[${m.time}] ${m.role === 'user' ? 'Operator' : 'Auditor SNI'}:\n${m.content}\n`)
      .join('\n---\n\n')
    await navigator.clipboard.writeText(text)
    props.triggerToast('Riwayat percakapan berhasil disalin ke clipboard!')
  } catch (e) {
    props.triggerToast('Gagal menyalin percakapan.')
  }
}

// Helper render Markdown sederhana tanpa dependencies luar
const renderMessage = (rawText) => {
  if (!rawText) return ''
  let html = rawText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code class="chat-inline-code">$1</code>')
    .replace(/^• (.*$)/gim, '<li class="chat-li">$1</li>')
    .replace(/^[*-] (.*$)/gim, '<li class="chat-li">$1</li>')
    .replace(/^(\d+)\. (.*$)/gim, '<li class="chat-li-num"><span class="num">$1.</span> $2</li>')
    .replace(/\n\n/g, '<div class="chat-p-gap"></div>')
    .replace(/\n/g, '<br/>')

  return html
}

onMounted(() => {
  scrollToBottom()
})
</script>

<style scoped>
.ai-chat-page-wrapper {
  width: 100%;
  max-width: 1320px;
  margin: 0 auto;
}

/* Unified Console Surface */
.chat-console-frame {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  height: calc(100vh - 124px);
  min-height: 580px;
  overflow: hidden;
}

/* Header Bar */
.console-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-card);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  background-color: var(--bg-card);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ai-avatar-badge {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  color: var(--teal-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-avatar-badge svg {
  width: 18px;
  height: 18px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.main-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.header-tagline {
  font-size: 0.76rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.api-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 4px 11px;
  border-radius: 9999px;
}

.pill-online {
  background-color: var(--teal-light);
  color: var(--teal-primary);
  border: 1px solid var(--teal-border);
}

.pill-offline {
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: currentColor;
  box-shadow: 0 0 6px currentColor;
  animation: pulse-dot 1.8s infinite ease-in-out;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.header-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 700;
  border-radius: 6px;
  border: 1px solid var(--border-card);
  background-color: var(--bg-card);
  color: var(--text-body);
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.header-btn:hover {
  background-color: var(--bg-card-hover);
  border-color: var(--text-muted);
  color: var(--text-title);
}

.header-btn svg {
  width: 14px;
  height: 14px;
}

.btn-info-highlight {
  background-color: var(--teal-light);
  border-color: var(--teal-border);
  color: var(--teal-primary);
}

.btn-info-highlight:hover {
  background-color: var(--teal-primary);
  border-color: var(--teal-primary);
  color: #ffffff;
}

.btn-key-active {
  background-color: var(--grade-a-bg);
  color: var(--grade-a);
  border-color: var(--grade-a-border);
}

.btn-danger-subtle:hover {
  background-color: var(--grade-c-bg);
  border-color: var(--grade-c-border);
  color: var(--grade-c);
}

/* Context Telemetry Strip */
.context-bar {
  background-color: var(--bg-card-subtle);
  border-bottom: 1px solid var(--border-card);
  padding: 10px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.context-bar.context-active {
  background-color: var(--teal-light);
  border-bottom-color: var(--teal-border);
}

.context-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.context-svg-icon {
  width: 16px;
  height: 16px;
  color: var(--teal-primary);
  flex-shrink: 0;
}

.context-compact-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.76rem;
  color: var(--text-body);
  flex-wrap: wrap;
}

.context-idle {
  color: var(--text-muted);
}

.egg-id-badge {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  color: var(--text-title);
  padding: 2px 7px;
  border-radius: 4px;
}

.grade-pill {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
}

.pill-grade-a {
  background-color: var(--grade-a-bg);
  color: var(--grade-a);
  border: 1px solid var(--grade-a-border);
}

.pill-grade-b {
  background-color: var(--grade-b-bg);
  color: var(--grade-b);
  border: 1px solid var(--grade-b-border);
}

.pill-grade-c {
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.meta-divider {
  width: 1px;
  height: 12px;
  background-color: var(--border-card);
}

.meta-tag strong {
  color: var(--text-title);
}

.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* Switch Toggle */
.context-toggle-wrap {
  flex-shrink: 0;
}

.toggle-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-body);
  user-select: none;
}

.toggle-label.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toggle-label input {
  display: none;
}

.toggle-slider {
  width: 32px;
  height: 18px;
  background-color: var(--border-card);
  border-radius: 9999px;
  position: relative;
  transition: background-color 0.2s ease;
}

.toggle-slider::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #ffffff;
  top: 3px;
  left: 3px;
  transition: transform 0.2s ease;
}

.toggle-label input:checked + .toggle-slider {
  background-color: var(--teal-primary);
}

.toggle-label input:checked + .toggle-slider::after {
  transform: translateX(14px);
}

/* Chat Messages Area */
.chat-messages-area {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
  scroll-behavior: smooth;
  background-color: var(--bg-card);
}

.chat-row {
  display: flex;
  gap: 10px;
  max-width: min(82%, 72ch);
}

.chat-row.user {
  align-self: flex-end;
  flex-direction: row;
}

.chat-row.assistant {
  align-self: flex-start;
}

.msg-avatar {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}

.msg-avatar.assistant {
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  color: var(--teal-primary);
}

.msg-avatar.user {
  background-color: #0f1c2e;
  color: #f8fafc;
}

.msg-avatar svg {
  width: 15px;
  height: 15px;
}

.msg-bubble-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.msg-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-row.user .msg-header {
  justify-content: flex-end;
}

.msg-sender {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-muted);
}

.msg-time {
  font-size: 0.66rem;
  color: var(--text-subtle);
  font-family: var(--font-mono);
}

.msg-bubble {
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 0.84rem;
  line-height: 1.6;
}

.bubble-user {
  background-color: #0f1c2e;
  color: #f8fafc;
  border-bottom-right-radius: 4px;
}

.bubble-assistant {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  color: var(--text-body);
  border-bottom-left-radius: 4px;
}

.bubble-warning {
  border-color: var(--grade-c-border) !important;
  background-color: var(--grade-c-bg) !important;
  color: var(--grade-c) !important;
}

.greeting-action-row {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
}

.greeting-info-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  color: var(--teal-primary);
  padding: 5px 10px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.greeting-info-btn:hover {
  background-color: var(--teal-primary);
  border-color: var(--teal-primary);
  color: #ffffff;
}

.greeting-info-btn svg {
  width: 13px;
  height: 13px;
}

/* HTML Inside Bubble */
.msg-content-html :deep(strong) {
  font-weight: 700;
  color: inherit;
}

.msg-content-html :deep(.chat-inline-code) {
  font-family: var(--font-mono);
  font-size: 0.8em;
  background: rgba(148, 163, 184, 0.18);
  padding: 2px 5px;
  border-radius: 4px;
}

.bubble-user .msg-content-html :deep(.chat-inline-code) {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

.msg-content-html :deep(.chat-li) {
  margin-left: 18px;
  list-style: disc;
  margin-top: 3px;
}

.msg-content-html :deep(.chat-li-num) {
  margin-left: 4px;
  margin-top: 4px;
  display: block;
}

.msg-content-html :deep(.chat-li-num .num) {
  font-weight: 700;
  margin-right: 4px;
}

.msg-content-html :deep(.chat-p-gap) {
  height: 8px;
}

/* Typing Bubble */
.typing-bubble {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
}

.typing-dot {
  width: 6px;
  height: 6px;
  background-color: var(--teal-primary);
  border-radius: 50%;
  animation: typingBounce 1.2s infinite ease-in-out;
}

.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingBounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-4px); opacity: 1; }
}

.typing-text {
  font-size: 0.76rem;
  margin-left: 4px;
}

/* Quick Suggestion Chips */
.quick-chips-bar {
  padding: 9px 20px;
  background-color: var(--bg-card-subtle);
  border-top: 1px solid var(--border-card);
  border-bottom: 1px solid var(--border-card);
  display: flex;
  align-items: center;
  gap: 10px;
}

.chips-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-muted);
  flex-shrink: 0;
}

.chips-scroll {
  display: flex;
  align-items: center;
  gap: 7px;
  overflow-x: auto;
  white-space: nowrap;
}

.chip-btn {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 600;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  padding: 5px 10px;
  border-radius: 6px;
  color: var(--text-body);
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
  flex-shrink: 0;
}

.chip-btn:hover:not(:disabled) {
  border-color: var(--teal-border);
  color: var(--teal-primary);
  background-color: var(--teal-light);
}

.chip-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Composer */
.chat-input-container {
  padding: 14px 20px;
  background-color: var(--bg-card);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-box-wrapper {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.chat-textarea {
  flex: 1;
  border: 1px solid var(--border-card);
  border-radius: 6px;
  padding: 10px 14px;
  font-family: var(--font-sans);
  font-size: 0.84rem;
  color: var(--text-title);
  background-color: var(--bg-card-subtle);
  resize: none;
  min-height: 42px;
  max-height: 110px;
  line-height: 1.5;
  outline: none;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.chat-textarea:focus {
  border-color: var(--teal-primary);
  background-color: var(--bg-card);
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
}

.send-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  background-color: var(--teal-primary);
  color: #ffffff;
  border: 1px solid var(--teal-primary);
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  height: 42px;
  transition: background-color 0.16s ease;
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background-color: var(--teal-dark);
  border-color: var(--teal-dark);
}

.send-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.send-btn svg {
  width: 14px;
  height: 14px;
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

.chat-footer-notes {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.7rem;
  color: var(--text-muted);
  gap: 10px;
  flex-wrap: wrap;
}

.footer-info-link {
  background: none;
  border: none;
  padding: 0;
  font-family: var(--font-sans);
  font-size: 0.7rem;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.footer-sep {
  width: 1px;
  height: 10px;
  background-color: var(--border-card);
}

.link-underline {
  color: var(--teal-primary);
  font-weight: 600;
}

.footer-info-link:hover .link-underline {
  text-decoration: underline;
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(5, 10, 20, 0.78);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
}

.modal-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  width: 100%;
  max-width: 480px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-card-lg {
  max-width: 720px;
  max-height: calc(100vh - 32px);
}

.modal-header {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-card);
  background-color: var(--bg-card-subtle);
}

.modal-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-icon-box {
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

.modal-icon-box svg {
  width: 16px;
  height: 16px;
}

.modal-title-row h3 {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text-title);
}

.modal-subtitle {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.modal-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.modal-close-btn:hover {
  background-color: var(--bg-card-hover);
  color: var(--text-title);
}

.modal-close-btn svg {
  width: 16px;
  height: 16px;
}

/* Modal Tabs */
.modal-tabs {
  display: flex;
  border-bottom: 1px solid var(--border-card);
  background-color: var(--bg-card);
  padding: 0 20px;
  gap: 16px;
}

.modal-tab-btn {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 11px 2px;
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: color 0.16s ease, border-color 0.16s ease;
}

.modal-tab-btn:hover {
  color: var(--text-title);
}

.modal-tab-btn.active {
  color: var(--teal-primary);
  border-bottom-color: var(--teal-primary);
  font-weight: 700;
}

.modal-body {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal-body-scroll {
  padding: 18px 20px;
  overflow-y: auto;
  max-height: 520px;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-title);
}

.mt-4 {
  margin-top: 8px;
}

/* Grade Spec List (Hairline-divided, no nested pastel cards) */
.grade-spec-list {
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card-subtle);
}

.grade-spec-row {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-card);
}

.grade-spec-row:last-child {
  border-bottom: none;
}

.box-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.grade-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
}

.badge-a { background-color: var(--grade-a-bg); color: var(--grade-a); border: 1px solid var(--grade-a-border); }
.badge-b { background-color: var(--grade-b-bg); color: var(--grade-b); border: 1px solid var(--grade-b-border); }
.badge-c { background-color: var(--grade-c-bg); color: var(--grade-c); border: 1px solid var(--grade-c-border); }

.grade-market {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
}

.grade-specs-list {
  padding-left: 16px;
  font-size: 0.76rem;
  color: var(--text-body);
  display: flex;
  flex-direction: column;
  gap: 4px;
  line-height: 1.5;
}

/* Weight Table */
.weight-table-wrap {
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
}

.simple-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
}

.simple-table th,
.simple-table td {
  padding: 9px 14px;
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
}

.simple-table tr:last-child td {
  border-bottom: none;
}

.simple-table th {
  background-color: var(--bg-card-subtle);
  color: var(--text-title);
  font-weight: 700;
}

.simple-table td {
  color: var(--text-body);
}

/* Guardrail Hairline Matrix */
.guardrail-matrix {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card-subtle);
}

.guardrail-cell {
  padding: 14px 16px;
  border-right: 1px solid var(--border-card);
  border-bottom: 1px solid var(--border-card);
}

.guardrail-cell:nth-child(2n) {
  border-right: none;
}

.guardrail-cell:nth-last-child(-n + 2) {
  border-bottom: none;
}

.guardrail-cell h5 {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-title);
  margin-bottom: 4px;
}

.guardrail-cell p {
  font-size: 0.73rem;
  color: var(--text-muted);
  line-height: 1.5;
}

/* Tech Spec List */
.tech-spec-list {
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card-subtle);
}

.tech-spec-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.76rem;
}

.tech-spec-row:last-child {
  border-bottom: none;
}

.spec-label {
  color: var(--text-muted);
  font-weight: 600;
  flex-shrink: 0;
}

.spec-value {
  color: var(--text-title);
  font-weight: 600;
  text-align: right;
}

/* API Key Modal Body */
.modal-desc {
  font-size: 0.8rem;
  color: var(--text-body);
  line-height: 1.55;
}

.key-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.key-input-wrap label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-body);
}

.key-text-input {
  width: 100%;
  padding: 9px 12px;
  border-radius: 6px;
  border: 1px solid var(--border-card);
  background-color: var(--bg-card-subtle);
  color: var(--text-title);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  outline: none;
}

.key-text-input:focus {
  border-color: var(--teal-primary);
  background-color: var(--bg-card);
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
}

.key-help {
  font-size: 0.74rem;
  color: var(--text-muted);
}

.key-help a {
  color: var(--teal-primary);
  font-weight: 600;
  text-decoration: none;
}

.key-help a:hover {
  text-decoration: underline;
}

.modal-footer {
  padding: 12px 20px;
  border-top: 1px solid var(--border-card);
  background-color: var(--bg-card-subtle);
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.modal-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.btn-primary {
  background-color: var(--teal-primary);
  border: 1px solid var(--teal-primary);
  color: #ffffff;
}

.btn-primary:hover {
  background-color: var(--teal-dark);
}

.btn-secondary {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  color: var(--text-body);
}

.btn-secondary:hover {
  background-color: var(--bg-card-hover);
  color: var(--text-title);
}

.btn-danger-outline {
  background-color: var(--grade-c-bg);
  border: 1px solid var(--grade-c-border);
  color: var(--grade-c);
  margin-right: auto;
}

.btn-danger-outline:hover {
  background-color: var(--grade-c);
  color: #ffffff;
}

@media (max-width: 768px) {
  .chat-console-frame {
    height: calc(100vh - 104px);
  }
  .chat-row {
    max-width: 94%;
  }
  .guardrail-matrix {
    grid-template-columns: 1fr;
  }
  .guardrail-cell {
    border-right: none;
    border-bottom: 1px solid var(--border-card);
  }
  .guardrail-cell:last-child {
    border-bottom: none;
  }
  .tech-spec-row {
    flex-direction: column;
    gap: 4px;
  }
  .spec-value {
    text-align: left;
  }
}
</style>
