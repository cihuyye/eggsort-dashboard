<template>
  <div class="sub-header">
    <div class="sub-header-left">
      <div class="title-row">
        <h1 class="page-title">Dashboard Monitoring Real-Time</h1>
        <span class="node-live-tag">NODE-01 LIVE</span>
      </div>
      <p class="page-subtitle">
        Pemantauan langsung proses klasifikasi dan deteksi mutu telur berbasis Computer Vision &amp; AI
      </p>
    </div>

    <!-- Action Controls -->
    <div class="sub-header-actions">
      <!-- Machine Master Switch Toggle -->
      <div class="machine-switch-card" :class="{ active: isAutoMode }" @click="toggleAutoMode" title="Klik untuk Mulai / Hentikan Sistem">
        <div class="switch-info">
          <span class="switch-title">SISTEM SORTIR</span>
          <span class="switch-status-text">{{ isAutoMode ? 'RUNNING / AKTIF' : 'STOP / STANDBY' }}</span>
        </div>
        <div class="switch-track" :class="{ on: isAutoMode }">
          <div class="switch-thumb">
            <span v-if="isAutoMode" class="switch-pulse-dot"></span>
          </div>
        </div>
      </div>

      <!-- Reset Session Button -->
      <button class="action-btn reset-btn" @click="showResetModal = true" title="Reset penghitungan sesi">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
          <path d="M3 21v-5h5" />
        </svg>
        <span>Reset Sesi</span>
      </button>
    </div>

    <!-- Reset Confirmation Modal -->
    <ResetSessionModal
      :show="showResetModal"
      @confirm="handleResetConfirm"
      @cancel="showResetModal = false"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ResetSessionModal from './ResetSessionModal.vue'

const props = defineProps({
  isAutoMode: {
    type: Boolean,
    default: true
  },
  toggleAutoMode: {
    type: Function,
    required: true
  },
  resetSession: {
    type: Function,
    required: true
  }
})

const showResetModal = ref(false)

const handleResetConfirm = () => {
  showResetModal.value = false
  // Call parent's resetSession after modal closes
  setTimeout(() => {
    props.resetSession()
  }, 100)
}
</script>

<style scoped>
.sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 20px;
  flex-wrap: wrap;
}

.sub-header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  font-size: 1.55rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
}

.node-live-tag {
  font-size: 0.68rem;
  font-weight: 700;
  background-color: var(--teal-light);
  color: var(--teal-primary);
  border: 1px solid var(--teal-border);
  padding: 3px 8px;
  border-radius: 6px;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.page-subtitle {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.sub-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.22s ease;
  user-select: none;
  box-shadow: var(--shadow-sm);
}

/* Machine Master Switch Toggle */
.machine-switch-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--bg-card);
  border: 1.5px solid var(--border-card);
  padding: 6px 14px 6px 16px;
  border-radius: 12px;
  cursor: pointer;
  user-select: none;
  transition: all 0.25s ease;
  box-shadow: var(--shadow-sm);
}

.machine-switch-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.machine-switch-card.active {
  border-color: rgba(16, 185, 129, 0.45);
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%);
}

.switch-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.switch-title {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  font-weight: 700;
  color: var(--text-muted);
}

.switch-status-text {
  font-size: 0.78rem;
  font-weight: 800;
  color: #ef4444;
  letter-spacing: 0.02em;
  transition: color 0.2s ease;
}

.machine-switch-card.active .switch-status-text {
  color: #10b981;
}

.switch-track {
  width: 44px;
  height: 24px;
  background-color: #334155;
  border-radius: 20px;
  padding: 2px;
  position: relative;
  transition: background-color 0.25s ease, box-shadow 0.25s ease;
}

.switch-track.on {
  background-color: #10b981;
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.4);
}

.switch-thumb {
  width: 20px;
  height: 20px;
  background-color: #ffffff;
  border-radius: 50%;
  position: absolute;
  top: 2px;
  left: 2px;
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
}

.switch-track.on .switch-thumb {
  transform: translateX(20px);
}

.switch-pulse-dot {
  width: 6px;
  height: 6px;
  background-color: #10b981;
  border-radius: 50%;
}

/* Reset Session Button */
.reset-btn {
  background-color: var(--bg-card);
  color: var(--text-body);
  border: 1px solid var(--border-card);
}

.reset-btn svg {
  width: 15px;
  height: 15px;
  color: var(--text-muted);
}

.reset-btn:hover {
  background-color: var(--bg-card-hover);
  border-color: var(--text-muted);
  transform: translateY(-1px);
}

@media (max-width: 900px) {
  .sub-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
