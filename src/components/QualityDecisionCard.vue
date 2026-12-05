<template>
  <div class="quality-card">
    <!-- Header -->
    <div class="card-header">
      <div class="title-with-icon">
        <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
        <h3 class="card-title">Keputusan Mutu (YOLOv8-seg)</h3>
      </div>
      <button class="btn-popup-head" :disabled="!currentEgg" @click="$emit('open-detail')" title="Buka Pop-up Detail">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>Detail Inspeksi</span>
      </button>
    </div>

    <template v-if="currentEgg">
      <!-- Grade Verdict Panel (Clickable to open pop-up) -->
      <div
        class="hero-decision-box"
        :class="currentEgg.grade.toLowerCase().replace(' ', '-')"
        @click="$emit('open-detail')"
        title="Klik untuk membuka pop-up detail"
      >
        <div class="decision-left">
          <div class="grade-big-name">{{ currentEgg.grade }}</div>
          <div class="grade-status-pill">
            <span class="pill-dot"></span>
            <span>{{ currentEgg.gradeLabel }}</span>
          </div>
        </div>

        <div class="decision-right">
          <div class="score-meta">Confidence Score</div>
          <div class="score-value">{{ currentEgg.confidence }}%</div>
          <div class="yolo-prob-row">
            <span>Probabilitas</span>
            <strong>{{ currentEgg.yoloProbability }}</strong>
          </div>
        </div>
      </div>

      <!-- Routing Actuator Row -->
      <div class="routing-actuator-box">
        <div class="actuator-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="16 3 21 3 21 8" />
            <line x1="4" y1="20" x2="21" y2="3" />
            <polyline points="21 16 21 21 16 21" />
            <line x1="15" y1="15" x2="21" y2="21" />
            <line x1="4" y1="4" x2="9" y2="9" />
          </svg>
        </div>
        <div class="actuator-text-box">
          <div class="actuator-label">
            Routing Aktuator: {{ currentEgg.grade === 'GRADE A' ? 'Gate 1' : (currentEgg.grade === 'GRADE B' ? 'Gate 2' : 'Reject Ejector') }}
          </div>
          <div class="actuator-detail">{{ currentEgg.actuator }}</div>
        </div>
        <div class="trig-time-badge">
          {{ currentEgg.triggerTime }}
        </div>
      </div>

      <!-- Algorithm Decision Criteria Checklist -->
      <div class="algorithm-reasons-box">
        <div class="reasons-header">Kriteria Keputusan Algoritma</div>
        <div class="criteria-list">
          <div
            v-for="(crit, index) in currentEgg.criteria"
            :key="index"
            class="criteria-item"
            :class="{ passed: crit.passed, failed: !crit.passed }"
          >
            <div class="crit-icon-box" :class="crit.passed ? 'icon-pass' : 'icon-fail'">
              <svg v-if="crit.passed" class="crit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <svg v-else class="crit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <div class="crit-content">
              <span class="crit-title">{{ crit.title }}</span>
              <span class="crit-desc">{{ crit.desc }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Empty / Not-Egg State -->
    <div v-else class="empty-decision-box" :class="{ 'is-not-egg': scanStatus === 'not_egg' }">
      <div class="empty-icon" :class="{ 'empty-icon-reject': scanStatus === 'not_egg' }">
        <svg v-if="scanStatus === 'not_egg'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M12 2C8 2 4.5 7 4.5 13.5C4.5 18 7.8 22 12 22C16.2 22 19.5 18 19.5 13.5C19.5 7 16 2 12 2Z" />
          <circle cx="12" cy="13.5" r="3" stroke-dasharray="2 2" />
        </svg>
      </div>
      <div class="empty-decision-title">
        {{ scanStatus === 'not_egg' ? 'Objek Bukan Telur Valid' : 'Menunggu Hasil Pemindaian' }}
      </div>
      <div class="empty-decision-sub">
        {{ scanStatus === 'not_egg'
          ? 'Objek pada frame tidak terdeteksi sebagai telur ayam valid. Keputusan mutu dan routing dikosongkan.'
          : 'Belum ada frame kamera yang dipindai atau citra telur yang diunggah.' }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  currentEgg: {
    type: Object,
    default: null
  },
  scanStatus: {
    type: String,
    default: 'idle'
  }
})

defineEmits(['open-detail'])
</script>

<style scoped>
.quality-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.title-with-icon {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  width: 17px;
  height: 17px;
  color: var(--teal-primary);
  flex-shrink: 0;
}

.card-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-title);
}

.btn-popup-head {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  color: var(--teal-primary);
  padding: 5px 11px;
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.btn-popup-head svg {
  width: 13px;
  height: 13px;
}

.btn-popup-head:hover:not(:disabled) {
  background-color: var(--teal-primary);
  border-color: var(--teal-primary);
  color: #ffffff;
}

.btn-popup-head:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* Verdict Banner */
.hero-decision-box {
  border-radius: 10px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border: 1px solid var(--border-card);
  cursor: pointer;
  transition: box-shadow 0.18s ease, border-color 0.18s ease;
}

.hero-decision-box:hover {
  box-shadow: var(--shadow-md);
}

.hero-decision-box.grade-a {
  background-color: var(--grade-a-bg);
  border-color: var(--grade-a-border);
}

.hero-decision-box.grade-b {
  background-color: var(--grade-b-bg);
  border-color: var(--grade-b-border);
}

.hero-decision-box.reject {
  background-color: var(--grade-c-bg);
  border-color: var(--grade-c-border);
}

.grade-big-name {
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.hero-decision-box.grade-a .grade-big-name { color: var(--grade-a); }
.hero-decision-box.grade-b .grade-big-name { color: var(--grade-b); }
.hero-decision-box.reject .grade-big-name  { color: var(--grade-c); }

.grade-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 700;
  margin-top: 8px;
  color: #ffffff;
}

.hero-decision-box.grade-a .grade-status-pill { background-color: var(--teal-primary); }
.hero-decision-box.grade-b .grade-status-pill { background-color: var(--grade-b); }
.hero-decision-box.reject .grade-status-pill  { background-color: var(--grade-c); }

.pill-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: #ffffff;
}

.decision-right {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.score-meta {
  font-size: 0.7rem;
  color: var(--text-muted);
  font-weight: 600;
}

.score-value {
  font-size: 1.55rem;
  font-weight: 800;
  color: var(--text-title);
  font-family: var(--font-mono);
  line-height: 1.15;
  margin-top: 2px;
}

.yolo-prob-row {
  font-size: 0.68rem;
  color: var(--text-muted);
  font-family: var(--font-mono);
  margin-top: 4px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.yolo-prob-row strong {
  color: var(--text-title);
}

/* Actuator Routing */
.routing-actuator-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  padding: 10px 14px;
  border-radius: 10px;
}

.actuator-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background-color: var(--teal-light);
  color: var(--teal-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.actuator-icon svg {
  width: 15px;
  height: 15px;
}

.actuator-text-box {
  flex: 1;
  min-width: 0;
}

.actuator-label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-title);
}

.actuator-detail {
  font-size: 0.7rem;
  color: var(--text-muted);
  margin-top: 1px;
}

.trig-time-badge {
  font-size: 0.68rem;
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--text-body);
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  padding: 3px 8px;
  border-radius: 6px;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

/* Algorithm Criteria Checklist (Flat Hairline List) */
.algorithm-reasons-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.reasons-header {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-muted);
}

.criteria-list {
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card-subtle);
}

.criteria-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  font-size: 0.76rem;
  line-height: 1.45;
  border-bottom: 1px solid var(--border-subtle);
}

.criteria-item:last-child {
  border-bottom: none;
}

.crit-icon-box {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.crit-icon-box.icon-pass {
  background-color: var(--grade-a-bg);
  color: var(--grade-a);
  border: 1px solid var(--grade-a-border);
}

.crit-icon-box.icon-fail {
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.crit-icon {
  width: 11px;
  height: 11px;
}

.crit-content {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.crit-title {
  font-weight: 700;
  color: var(--text-title);
}

.crit-desc {
  color: var(--text-muted);
  font-size: 0.72rem;
}

/* Empty / Not-Egg State */
.empty-decision-box {
  background-color: var(--bg-card-subtle);
  border: 1px dashed var(--border-card);
  border-radius: 10px;
  padding: 32px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
  justify-content: center;
}

.empty-decision-box.is-not-egg {
  border-style: solid;
  border-color: var(--grade-c-border);
  background-color: var(--grade-c-bg);
}

.empty-icon {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}

.empty-icon.empty-icon-reject {
  background-color: var(--bg-card);
  border-color: var(--grade-c-border);
  color: var(--grade-c);
}

.empty-icon svg {
  width: 18px;
  height: 18px;
}

.empty-decision-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-title);
}

.empty-decision-sub {
  font-size: 0.75rem;
  color: var(--text-muted);
  line-height: 1.5;
  max-width: 44ch;
}
</style>
