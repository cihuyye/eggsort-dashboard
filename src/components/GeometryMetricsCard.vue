<template>
  <div class="metrics-card">
    <!-- Header -->
    <div class="card-header">
      <div class="title-with-icon">
        <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        <h3 class="card-title">Parameter Citra &amp; Metrik Geometri</h3>
      </div>
      <span class="badge-subtle">FOV Kamera Eksternal</span>
    </div>

    <!-- Focal Optical Gauge: Shape Index (ESI) -->
    <div class="esi-panel">
      <div class="esi-top">
        <div>
          <div class="esi-label">Indeks Bentuk Telur (Shape Index)</div>
          <div class="esi-formula">SI = W / L × 100</div>
        </div>
        <div class="esi-reading">
          <span
            class="esi-value"
            :class="{
              'val-ideal': currentEgg && Number(currentEgg.shapeIndex) >= 72 && Number(currentEgg.shapeIndex) <= 76,
              'val-out': currentEgg && (Number(currentEgg.shapeIndex) < 72 || Number(currentEgg.shapeIndex) > 76)
            }"
          >
            {{ currentEgg ? `${currentEgg.shapeIndex}%` : '-' }}
          </span>
          <span class="esi-target">Ideal SNI 72–76%</span>
        </div>
      </div>

      <!-- Calibrated 60%–85% Visual Track -->
      <div class="esi-track-wrap">
        <div class="esi-track">
          <!-- Ideal 72–76% band: (72-60)/25 = 48%, width (76-72)/25 = 16% -->
          <div class="esi-ideal-band" title="Rentang Normal SNI 3926:2023 (72–76%)"></div>
          <div
            v-if="currentEgg && currentEgg.shapeIndex"
            class="esi-marker"
            :class="{
              'marker-ideal': Number(currentEgg.shapeIndex) >= 72 && Number(currentEgg.shapeIndex) <= 76,
              'marker-out': Number(currentEgg.shapeIndex) < 72 || Number(currentEgg.shapeIndex) > 76
            }"
            :style="{
              left: `${Math.max(2, Math.min(98, ((Number(currentEgg.shapeIndex) - 60) / 25) * 100))}%`
            }"
          ></div>
        </div>
        <div class="esi-scale-labels">
          <span>60%</span>
          <span class="scale-ideal">72–76%</span>
          <span>85%</span>
        </div>
      </div>
    </div>

    <!-- Balanced 2x2 Hairline Instrument Readout Table -->
    <div class="metrics-matrix">
      <!-- Cell 1: Panjang (L) -->
      <div class="matrix-cell">
        <div class="cell-label">Panjang (L)</div>
        <div class="cell-val-row">
          <span class="cell-val">{{ currentEgg ? currentEgg.length : '-' }}</span>
          <span v-if="currentEgg" class="cell-unit">mm</span>
        </div>
        <div class="cell-foot">
          <span class="cell-sub">{{ currentEgg ? `${currentEgg.lengthPx} px` : 'Belum ada data' }}</span>
          <span class="cell-std">55–62 mm</span>
        </div>
      </div>

      <!-- Cell 2: Lebar (W) -->
      <div class="matrix-cell">
        <div class="cell-label">Lebar (W)</div>
        <div class="cell-val-row">
          <span class="cell-val">{{ currentEgg ? currentEgg.width : '-' }}</span>
          <span v-if="currentEgg" class="cell-unit">mm</span>
        </div>
        <div class="cell-foot">
          <span class="cell-sub">{{ currentEgg ? `${currentEgg.widthPx} px` : 'Belum ada data' }}</span>
          <span class="cell-std">40–46 mm</span>
        </div>
      </div>

      <!-- Cell 3: Mean Brightness -->
      <div class="matrix-cell">
        <div class="cell-label">Mean Brightness</div>
        <div class="cell-val-row">
          <span class="cell-val">{{ currentEgg ? currentEgg.meanBrightness : '-' }}</span>
        </div>
        <div class="cell-foot">
          <span class="cell-sub">Kecerahan rata-rata citra</span>
          <span class="cell-std">110–185</span>
        </div>
      </div>

      <!-- Cell 4: Integritas Cangkang -->
      <div class="matrix-cell">
        <div class="cell-label">Integritas Cangkang</div>
        <div class="cell-val-row">
          <span
            class="cell-val cell-val-text"
            :class="{
              'status-danger': currentEgg && currentEgg.shellIntegrity?.includes('Retak'),
              'status-good': currentEgg && currentEgg.shellIntegrity?.includes('Bersih')
            }"
          >
            {{ currentEgg ? currentEgg.shellIntegrity : '-' }}
          </span>
        </div>
        <div class="cell-foot">
          <span class="cell-sub">
            {{ currentEgg ? currentEgg.shellIntegritySub : (scanStatus === 'not_egg' ? 'Objek bukan telur' : 'Menunggu pemindaian') }}
          </span>
          <span class="cell-std">SNI Tabel 1</span>
        </div>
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
</script>

<style scoped>
.metrics-card {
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

.badge-subtle {
  font-size: 0.68rem;
  font-weight: 600;
  font-family: var(--font-mono);
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  color: var(--text-muted);
  padding: 3px 8px;
  border-radius: 6px;
}

/* Focal ESI Gauge */
.esi-panel {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.esi-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.esi-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-title);
}

.esi-formula {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.esi-reading {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-variant-numeric: tabular-nums;
}

.esi-value {
  font-family: var(--font-mono);
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text-title);
}

.esi-value.val-ideal { color: var(--grade-a); }
.esi-value.val-out   { color: var(--grade-c); }

.esi-target {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  color: var(--teal-primary);
  margin-top: 2px;
}

.esi-track-wrap {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.esi-track {
  position: relative;
  height: 8px;
  border-radius: 9999px;
  background-color: var(--border-card);
}

.esi-ideal-band {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 48%;
  width: 16%;
  background-color: var(--teal-border);
  border-left: 1.5px solid var(--teal-primary);
  border-right: 1.5px solid var(--teal-primary);
}

.esi-marker {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  border: 2px solid var(--bg-card);
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.25);
  transition: left 0.25s ease;
}

.marker-ideal { background-color: var(--grade-a); }
.marker-out   { background-color: var(--grade-c); }

.esi-scale-labels {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  color: var(--text-subtle);
}

.scale-ideal {
  color: var(--teal-primary);
  font-weight: 600;
}

/* 2x2 Hairline Instrument Matrix */
.metrics-matrix {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card);
}

.matrix-cell {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  border-right: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
}

.matrix-cell:nth-child(2n) {
  border-right: none;
}

.matrix-cell:nth-last-child(-n + 2) {
  border-bottom: none;
}

.cell-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-muted);
}

.cell-val-row {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-variant-numeric: tabular-nums;
}

.cell-val {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-title);
  line-height: 1.2;
}

.cell-val-text {
  font-family: var(--font-sans);
  font-size: 0.96rem;
  font-weight: 700;
}

.cell-unit {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 600;
}

.cell-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-subtle);
  font-size: 0.68rem;
}

.cell-sub {
  color: var(--text-muted);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell-std {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  color: var(--text-subtle);
  flex-shrink: 0;
}

.status-good {
  color: var(--grade-a);
}

.status-danger {
  color: var(--grade-c);
}

@media (max-width: 560px) {
  .metrics-matrix {
    grid-template-columns: 1fr;
  }
  .matrix-cell {
    border-right: none;
    border-bottom: 1px solid var(--border-subtle);
  }
  .matrix-cell:last-child {
    border-bottom: none;
  }
}
</style>
