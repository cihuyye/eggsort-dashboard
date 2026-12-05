<template>
  <div class="extra-view-wrapper">
    <!-- View 1: Riwayat & Analitik (Fallback) -->
    <div v-if="activeTab === 'history'" class="tab-view-card">
      <div class="view-header">
        <div>
          <h2 class="view-title">Riwayat &amp; Analisis Telemetri Produksi</h2>
          <p class="view-sub">Agregasi performa pemilahan mutu telur dan efisiensi konveyor</p>
        </div>
        <button class="primary-btn" @click="exportCSV">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Unduh Rekap Laporan (.CSV)</span>
        </button>
      </div>

      <div class="stats-overview-grid">
        <div class="stat-box">
          <div class="stat-label">Rasio Grade A (Mutu I SNI)</div>
          <div class="stat-val text-green">{{ gradeAPercent }}%</div>
          <div class="stat-desc">Target industri: &gt; 70%</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Rasio Grade B (Mutu II SNI)</div>
          <div class="stat-val text-blue">{{ gradeBPercent }}%</div>
          <div class="stat-desc">Diarahkan ke jalur Grade B / komersial</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Tingkat Grade C (Reject)</div>
          <div class="stat-val text-red">{{ rejectPercent }}%</div>
          <div class="stat-desc">Mencakup Mutu III SNI &amp; kerabang retak</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Kecepatan Pemindaian Rata-Rata</div>
          <div class="stat-val">{{ speedPerMin }} butir/menit</div>
          <div class="stat-desc">Kapasitas optimum conveyor</div>
        </div>
      </div>

      <div class="distribution-card">
        <div class="dist-title">Distribusi Proporsi Grade Telur Sesi Ini</div>
        <div class="progress-bar-stacked">
          <div class="bar-segment bar-a" :style="{ width: `${gradeAPercent}%` }" :title="`Grade A (Mutu I): ${gradeAPercent}%`"></div>
          <div class="bar-segment bar-b" :style="{ width: `${gradeBPercent}%` }" :title="`Grade B (Mutu II): ${gradeBPercent}%`"></div>
          <div class="bar-segment bar-c" :style="{ width: `${rejectPercent}%` }" :title="`Grade C (Reject): ${rejectPercent}%`"></div>
        </div>
        <div class="progress-legend">
          <span class="legend-item"><span class="dot dot-a"></span> Grade A / Mutu I ({{ gradeACount }} butir)</span>
          <span class="legend-item"><span class="dot dot-b"></span> Grade B / Mutu II ({{ gradeBCount }} butir)</span>
          <span class="legend-item"><span class="dot dot-c"></span> Grade C / Reject ({{ rejectCount }} butir)</span>
        </div>
      </div>
    </div>

    <!-- View 2: Kontrol Simulator & Kalibrasi -->
    <div v-else-if="activeTab === 'calibration'">
      <SimulatorView :triggerToast="triggerToast" />
    </div>

    <!-- View 3: Parameter Mutu & Info Sistem (SNI 3926:2023 Specification Sheet) -->
    <div v-else-if="activeTab === 'settings'" class="sni-page">
      <!-- Page Header -->
      <div class="sni-page-header">
        <div>
          <h1 class="sni-page-title">Standar Mutu SNI 3926:2023</h1>
          <p class="sni-page-sub">
            Acuan Badan Standardisasi Nasional untuk telur ayam konsumsi: mutu fisik kerabang, bobot, mikrobiologi, kemasan, dan pemetaan sensor AI.
          </p>
        </div>
        <span class="sni-ref-code">SNI 3926:2023</span>
      </div>

      <!-- Specification Sheet Container -->
      <div class="sni-sheet-card">
        <!-- Integrated Underline Tab Bar -->
        <div class="sni-tabs-bar" role="tablist">
          <button
            role="tab"
            class="sni-tab-btn"
            :class="{ active: sniSubTab === 'physical' }"
            @click="sniSubTab = 'physical'"
          >
            Tabel 1: Mutu Fisik
          </button>
          <button
            role="tab"
            class="sni-tab-btn"
            :class="{ active: sniSubTab === 'bobot_mikro' }"
            @click="sniSubTab = 'bobot_mikro'"
          >
            Bobot &amp; Mikrobiologi
          </button>
          <button
            role="tab"
            class="sni-tab-btn"
            :class="{ active: sniSubTab === 'regulasi' }"
            @click="sniSubTab = 'regulasi'"
          >
            Kemasan, Label &amp; Simpan
          </button>
          <button
            role="tab"
            class="sni-tab-btn"
            :class="{ active: sniSubTab === 'sensor_mapping' }"
            @click="sniSubTab = 'sensor_mapping'"
          >
            Integrasi AI &amp; Sensor
          </button>
        </div>

        <div class="sni-sheet-body">
          <!-- SUB-TAB 1: TABEL 1 PERSYARATAN MUTU FISIK LENGKAP -->
          <div v-if="sniSubTab === 'physical'" class="sni-content-section">
            <div class="sni-callout">
              <svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <div class="callout-text">
                <strong>Acuan Pasal 5 &amp; Pemetaan 3-Jalur:</strong> Seluruh tingkatan mutu resmi SNI (Mutu I, II, dan III) mensyaratkan kerabang <strong>utuh</strong>. Telur retak/tidak utuh berada di luar syarat mutu (Afkir). Pada sistem sortir 3-jalur ini: <strong>Grade A = Mutu I</strong>, <strong>Grade B = Mutu II</strong>, dan <strong>Mutu III SNI beserta telur retak masuk Grade C (Reject)</strong>.
              </div>
            </div>

            <div class="sni-table-wrapper">
              <table class="sni-table">
                <thead>
                  <tr>
                    <th style="width: 20%;">Faktor Mutu &amp; Parameter</th>
                    <th style="width: 20%;">
                      <div class="col-badge badge-mutu-1">Grade A (Mutu I)</div>
                      <span class="th-sub">Gate 1 / Kualitas Prima</span>
                    </th>
                    <th style="width: 20%;">
                      <div class="col-badge badge-mutu-2">Grade B (Mutu II)</div>
                      <span class="th-sub">Gate 2 / Komersial</span>
                    </th>
                    <th style="width: 20%;">
                      <div class="col-badge badge-reject">Mutu III SNI (Grade C)</div>
                      <span class="th-sub">Dialihkan ke Jalur Reject</span>
                    </th>
                    <th style="width: 20%;">
                      <div class="col-badge badge-reject">Afkir / Reject (Grade C)</div>
                      <span class="th-sub">Gate 3 / Di Luar Syarat SNI</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="group-header-row">
                    <td colspan="5">Kondisi Kerabang (Shell) — Diinspeksi Kamera AI &amp; YOLOv8-seg</td>
                  </tr>
                  <tr>
                    <td><strong>a. Bentuk (Shape Index)</strong></td>
                    <td class="mono-cell">Normal (SI 72–76%)</td>
                    <td class="mono-cell">Normal (SI 72–76%)</td>
                    <td>Abnormal (<span class="mono-inline">SI &lt; 72%</span> atau <span class="mono-inline">&gt; 76%</span>)</td>
                    <td><span class="text-tag-reject">Deformasi ekstrem / rusak berat</span></td>
                  </tr>
                  <tr>
                    <td><strong>b. Kehalusan</strong></td>
                    <td>Halus</td>
                    <td>Halus</td>
                    <td>Boleh sedikit kasar</td>
                    <td><span class="text-tag-reject">Berkapur tebal / rapuh keropos</span></td>
                  </tr>
                  <tr>
                    <td><strong>c. Ketebalan</strong></td>
                    <td class="mono-cell">Tebal (0,39–0,41 mm)</td>
                    <td class="mono-cell">Sedang (0,30–0,36 mm)</td>
                    <td class="mono-cell">Tipis (0,28–0,30 mm)</td>
                    <td><span class="text-tag-reject">Sangat tipis (&lt; 0,28 mm) / lunak</span></td>
                  </tr>
                  <tr>
                    <td><strong>d. Keutuhan</strong></td>
                    <td><span class="text-tag-ok">Utuh</span></td>
                    <td><span class="text-tag-ok">Utuh</span></td>
                    <td><span class="text-tag-ok">Utuh</span></td>
                    <td><span class="text-tag-reject font-bold">Tidak utuh / retak (halus, kasar, pecah)</span></td>
                  </tr>
                  <tr>
                    <td><strong>e. Kebersihan</strong></td>
                    <td>Bersih (bebas noda &amp; kotoran)</td>
                    <td>Sedikit noda (maks. 1/32 luas, tanpa kotoran)</td>
                    <td>Banyak noda (maks. 1/16 luas, tanpa kotoran)</td>
                    <td><span class="text-tag-reject">Noda &gt; 1/16 luas atau ditemukan kotoran</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SUB-TAB 2: PASAL 4.2 BOBOT & TABEL 2 MIKROBIOLOGI -->
          <div v-else-if="sniSubTab === 'bobot_mikro'" class="sni-content-section">
            <div class="spec-two-col">
              <!-- Column 1: Klasifikasi Bobot SNI 3926:2023 Pasal 4.2 -->
              <div class="spec-col">
                <div class="spec-col-head">
                  <h3 class="spec-h3">Klasifikasi Bobot Telur (Pasal 4.2)</h3>
                  <p class="spec-sub">Tiga kategori bobot resmi telur ayam konsumsi berdasarkan SNI 3926:2023.</p>
                </div>

                <div class="weight-table-box">
                  <table class="spec-table">
                    <thead>
                      <tr>
                        <th>Kategori</th>
                        <th>Rentang Bobot</th>
                        <th>Keterangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><span class="weight-tag">Kecil</span></td>
                        <td class="mono-cell">&lt; 50 g</td>
                        <td>Telur pullet / ayam usia muda (Pasal 4.2.a).</td>
                      </tr>
                      <tr>
                        <td><span class="weight-tag tag-teal">Sedang</span></td>
                        <td class="mono-cell">50–60 g</td>
                        <td>Ukuran standar komersial pasar ritel (Pasal 4.2.b).</td>
                      </tr>
                      <tr>
                        <td><span class="weight-tag">Besar</span></td>
                        <td class="mono-cell">&gt; 60 g</td>
                        <td>Kategori bobot besar resmi (Pasal 4.2.c).</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="tech-formula-box">
                  <div class="formula-label">Metode Estimasi OpenCV Kamera</div>
                  <p class="formula-text">
                    Volume dihitung dengan pendekatan ellipsoid: <code>V = (π / 6) × L × W²</code> (cm³).
                    Estimasi bobot: <code>V × 1,035 g/cm³</code> (massa jenis rata-rata telur segar).
                  </p>
                </div>
              </div>

              <!-- Column 2: Mutu Mikrobiologi SNI 3926:2023 Tabel 2 -->
              <div class="spec-col">
                <div class="spec-col-head">
                  <h3 class="spec-h3">Persyaratan Mutu Mikrobiologi (Tabel 2 &amp; Pasal 7.2)</h3>
                  <p class="spec-sub">Batas maksimum cemaran mikroba telur ayam konsumsi (n = 5).</p>
                </div>

                <div class="weight-table-box">
                  <table class="spec-table">
                    <thead>
                      <tr>
                        <th>Cemaran Mikroba</th>
                        <th>Batas SNI (m / M)</th>
                        <th>Metode Uji</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <strong>Angka Lempeng Total (ALT)</strong>
                          <div class="param-sub">n=5, c=2 | cfu/g</div>
                        </td>
                        <td><span class="mono-badge">m: 1×10³ | M: 1×10⁵</span></td>
                        <td class="mono-cell">SNI 2897</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Enterobacteriaceae</strong>
                          <div class="param-sub">n=5, c=2 | cfu/g</div>
                        </td>
                        <td><span class="mono-badge">m: 1×10¹ | M: 1×10²</span></td>
                        <td class="mono-cell">SNI ISO 21528-2</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Salmonella spp.</strong>
                          <div class="param-sub">n=5, c=0 | Per 25 g</div>
                        </td>
                        <td><span class="mono-badge danger">Negatif / 25 g</span></td>
                        <td class="mono-cell">SNI 2897 / ISO 6579-1</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="sni-note-box danger-note">
                  <svg class="note-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <div>
                    <span class="note-bold">Risiko Kerabang Retak:</span> Kerabang retak menghilangkan proteksi fisik terhadap cemaran <em>Salmonella spp.</em> dan <em>Enterobacteriaceae</em>. YOLOv8-seg otomatis mengarahkan kerabang retak ke jalur Grade C (Reject).
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- SUB-TAB 3: PENGEMASAN, PELABELAN & PENYIMPANAN (PASAL 8-10) -->
          <div v-else-if="sniSubTab === 'regulasi'" class="sni-content-section">
            <div class="reg-three-col">
              <!-- Col 1: Pengemasan -->
              <div class="reg-col">
                <div class="reg-pasal">Pasal 8</div>
                <h3 class="reg-title">Pengemasan</h3>
                <ul class="reg-list">
                  <li>Telur dikemas dalam wadah yang <strong>tidak mengakibatkan kerusakan telur selama penyimpanan dan pengangkutan</strong> (ketentuan resmi Pasal 8 SNI 3926:2023).</li>
                  <li>Sekat wadah memisahkan tiap butir telur agar aman dari benturan fisik selama distribusi konveyor dan transportasi.</li>
                </ul>
              </div>

              <!-- Col 2: Pelabelan Resmi NKV -->
              <div class="reg-col">
                <div class="reg-pasal">Pasal 9</div>
                <h3 class="reg-title">Pelabelan Resmi (9 Item Wajib)</h3>
                <p class="reg-desc">Informasi pada label kemasan minimal mencantumkan:</p>
                <ol class="label-ordered-list">
                  <li>Nama produk</li>
                  <li>Merk dagang</li>
                  <li>Tanggal produksi</li>
                  <li>Baik digunakan sebelum (Best Before)</li>
                  <li>Nama &amp; alamat produsen</li>
                  <li>Jumlah butir</li>
                  <li class="item-highlight">NKV (Nomor Kontrol Veteriner)</li>
                  <li class="item-highlight">No. registrasi produk hewan</li>
                  <li class="item-highlight">Tingkatan mutu</li>
                </ol>
              </div>

              <!-- Col 3: Penyimpanan -->
              <div class="reg-col">
                <div class="reg-pasal">Pasal 10</div>
                <h3 class="reg-title">Penyimpanan</h3>
                <div class="storage-metrics">
                  <div class="storage-metric-cell">
                    <span class="storage-val">≤ 30°C</span>
                    <span class="storage-label">Suhu ruang maks.</span>
                  </div>
                  <div class="storage-metric-cell">
                    <span class="storage-val">≤ 90%</span>
                    <span class="storage-label">Kelembaban maks.</span>
                  </div>
                </div>
                <ul class="reg-list">
                  <li>Ruang penyimpanan bersih, kering, dan bersirkulasi udara baik agar suhu tetap di bawah ambang 30°C.</li>
                  <li>Hindari paparan sinar matahari langsung dan simpan dengan posisi bagian tumpul di atas.</li>
                </ul>
              </div>
            </div>
          </div>

          <!-- SUB-TAB 4: PEMETAAN SENSOR SISTEM KE SNI -->
          <div v-else-if="sniSubTab === 'sensor_mapping'" class="sni-content-section">
            <div class="sni-table-wrapper">
              <table class="sni-table">
                <thead>
                  <tr>
                    <th style="width: 22%;">Modul Sistem EggSort-AI</th>
                    <th style="width: 24%;">Parameter yang Diukur</th>
                    <th style="width: 22%;">Klausul Acuan SNI 3926:2023</th>
                    <th style="width: 32%;">Logika Keputusan 3-Jalur</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Model YOLOv8-seg</strong></td>
                    <td>Integritas &amp; kebersihan kerabang (<span class="mono-inline">good</span>, <span class="mono-inline">dirt</span>, <span class="mono-inline">cracked</span>)</td>
                    <td>Pasal 5 Tabel 1 Poin 1.d (Keutuhan) &amp; 1.e (Kebersihan)</td>
                    <td>
                      <div class="logic-lines">
                        <div><span class="logic-tag tag-a">Grade A</span> Good + SI Normal</div>
                        <div><span class="logic-tag tag-b">Grade B</span> Dirt ≤ 1/32 + SI Normal</div>
                        <div><span class="logic-tag tag-c">Grade C</span> Cracked atau Dirt &gt; 1/32</div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>OpenCV Ellipse Fitting</strong></td>
                    <td>Panjang (L), Lebar (W), Shape Index (<span class="mono-inline">SI = W/L × 100%</span>)</td>
                    <td>Pasal 5 Tabel 1 Poin 1.a (Bentuk) &amp; Lampiran A.1.1.3.1</td>
                    <td>
                      <div class="logic-lines">
                        <div><span class="logic-tag tag-a">Normal</span> SI 72% – 76% (Grade A &amp; B)</div>
                        <div><span class="logic-tag tag-c">Abnormal</span> SI &lt; 72% atau &gt; 76% (Grade C)</div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Estimasi Massa Jenis OpenCV</strong></td>
                    <td>Volume ellipsoid dan estimasi bobot (gram)</td>
                    <td>Pasal 4.2 (Klasifikasi Bobot)</td>
                    <td class="mono-cell">&lt; 50 g (Kecil); 50–60 g (Sedang); &gt; 60 g (Besar)</td>
                  </tr>
                  <tr>
                    <td><strong>Inspeksi Kamera Eksternal</strong></td>
                    <td>Analisis cangkang luar: bentuk, kebersihan, keutuhan, kecerahan</td>
                    <td>Pasal 5 Tabel 1 Poin 1 (Kondisi Kerabang)</td>
                    <td>Utuh dan bersih masuk Mutu I/II; retak, bocor, atau kotor berat dialihkan ke Reject.</td>
                  </tr>
                  <tr>
                    <td><strong>Google Gemini LLM Auditor</strong></td>
                    <td>Analisis naratif kepatuhan standar komprehensif</td>
                    <td>Pasal 4.2, Tabel 1, Tabel 2, Pasal 8–10</td>
                    <td>Menyusun penjelasan audit dan menjawab pertanyaan teknis operator secara grounded.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import SimulatorView from './SimulatorView.vue'

const props = defineProps({
  activeTab: { type: String, required: true },
  gradeAPercent: { type: String, default: '0.0' },
  gradeBPercent: { type: String, default: '0.0' },
  rejectPercent: { type: String, default: '0.0' },
  gradeACount: { type: Number, default: 0 },
  gradeBCount: { type: Number, default: 0 },
  rejectCount: { type: Number, default: 0 },
  speedPerMin: { type: Number, default: 0 },
  exportCSV: { type: Function, required: true },
  triggerToast: { type: Function, required: true }
})

const sniSubTab = ref('physical') // 'physical', 'bobot_mikro', 'regulasi', 'sensor_mapping'

// Kembalikan sub-tab SNI ke posisi awal (Tabel 1 Fisik) saat menu dibuka
watch(
  () => props.activeTab,
  (newTab) => {
    if (newTab === 'settings') {
      sniSubTab.value = 'physical'
    }
  }
)
const pxToMm = ref(0.135)
const fileInput = ref(null)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileUpload = (e) => {
  const file = e.target.files[0]
  if (file) {
    props.triggerToast(`Foto "${file.name}" berhasil dimuat dan dianalisis oleh AI.`)
  }
}
</script>

<style scoped>
.extra-view-wrapper {
  margin-bottom: 24px;
}

/* Fallback History View Styles (kept intact) */
.tab-view-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 24px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.view-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.view-title { font-size: 1.2rem; font-weight: 800; color: var(--text-title); }
.view-sub { font-size: 0.8rem; color: var(--text-muted); }

.primary-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--teal-primary);
  color: #ffffff;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 0.78rem;
  cursor: pointer;
}
.primary-btn svg { width: 15px; height: 15px; }
.primary-btn:hover { background-color: var(--teal-dark); }

.stats-overview-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.stat-box { background-color: var(--bg-card-subtle); border: 1px solid var(--border-card); border-radius: 10px; padding: 16px; }
.stat-label { font-size: 0.72rem; font-weight: 700; color: var(--text-muted); }
.stat-val { font-size: 1.6rem; font-weight: 800; margin: 6px 0; font-family: var(--font-mono); color: var(--text-title); }
.text-green { color: var(--grade-a); }
.text-blue { color: var(--grade-b); }
.text-red { color: var(--grade-c); }
.stat-desc { font-size: 0.7rem; color: var(--text-subtle); }
.distribution-card { background-color: var(--bg-card-subtle); border: 1px solid var(--border-card); border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.dist-title { font-size: 0.82rem; font-weight: 700; color: var(--text-title); }
.progress-bar-stacked { height: 14px; border-radius: 9999px; overflow: hidden; display: flex; background-color: var(--bg-card); border: 1px solid var(--border-card); }
.bar-segment { height: 100%; transition: width 0.4s ease; }
.bar-a { background-color: var(--grade-a); }
.bar-b { background-color: var(--grade-b); }
.bar-c { background-color: var(--grade-c); }
.progress-legend { display: flex; align-items: center; gap: 20px; font-size: 0.74rem; color: var(--text-muted); flex-wrap: wrap; }
.legend-item { display: flex; align-items: center; gap: 6px; }
.dot { width: 8px; height: 8px; border-radius: 50%; }
.dot-a { background-color: var(--grade-a); }
.dot-b { background-color: var(--grade-b); }
.dot-c { background-color: var(--grade-c); }

/* ======================================================
   SNI 3926:2023 SPECIFICATION SHEET (Active Settings View)
   ====================================================== */
.sni-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sni-page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.sni-page-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.sni-page-sub {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 4px;
  max-width: 72ch;
}

.sni-ref-code {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--teal-primary);
  background-color: var(--teal-light);
  border: 1px solid var(--teal-border);
  padding: 5px 12px;
  border-radius: 6px;
}

/* Sheet Surface */
.sni-sheet-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

/* Integrated Underline Tabs */
.sni-tabs-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 24px;
  border-bottom: 1px solid var(--border-card);
  background-color: var(--bg-card-subtle);
  overflow-x: auto;
}

.sni-tab-btn {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 14px 2px;
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.16s ease, border-color 0.16s ease;
}

.sni-tab-btn:hover {
  color: var(--text-title);
}

.sni-tab-btn.active {
  color: var(--teal-primary);
  border-bottom-color: var(--teal-primary);
  font-weight: 700;
}

.sni-sheet-body {
  padding: 22px 24px;
}

.sni-content-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Info Callout */
.sni-callout {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  font-size: 0.78rem;
  color: var(--text-body);
  line-height: 1.55;
}

.callout-icon {
  width: 17px;
  height: 17px;
  color: var(--teal-primary);
  flex-shrink: 0;
  margin-top: 2px;
}

/* Main Specification Tables */
.sni-table-wrapper {
  overflow-x: auto;
  border-radius: 10px;
  border: 1px solid var(--border-card);
}

.sni-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.78rem;
}

.sni-table th,
.sni-table td {
  padding: 11px 14px;
  border-bottom: 1px solid var(--border-subtle);
  border-right: 1px solid var(--border-subtle);
  text-align: left;
  vertical-align: top;
}

.sni-table th:last-child,
.sni-table td:last-child {
  border-right: none;
}

.sni-table tr:last-child td {
  border-bottom: none;
}

.sni-table th {
  background-color: var(--bg-card-subtle);
  font-weight: 700;
  color: var(--text-title);
  border-bottom: 1px solid var(--border-card);
}

.sni-table td {
  color: var(--text-body);
  line-height: 1.5;
}

.col-badge {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  margin-bottom: 4px;
}

.badge-mutu-1 {
  background-color: var(--grade-a-bg);
  color: var(--grade-a);
  border: 1px solid var(--grade-a-border);
}

.badge-mutu-2 {
  background-color: var(--grade-b-bg);
  color: var(--grade-b);
  border: 1px solid var(--grade-b-border);
}

.badge-reject {
  background-color: var(--grade-c-bg);
  color: var(--grade-c);
  border: 1px solid var(--grade-c-border);
}

.th-sub {
  display: block;
  font-size: 0.68rem;
  font-weight: 500;
  color: var(--text-muted);
}

.group-header-row td {
  background-color: var(--bg-card-subtle);
  font-weight: 700;
  color: var(--text-title);
  font-size: 0.76rem;
  border-bottom: 1px solid var(--border-card);
}

.mono-cell {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
}

.mono-inline {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-title);
}

.text-tag-ok {
  color: var(--grade-a);
  font-weight: 700;
}

.text-tag-reject {
  color: var(--grade-c);
}

.font-bold {
  font-weight: 700;
}

/* Sub-tab 2: Two-Column Hairline Specification Sheet */
.spec-two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card);
}

.spec-col {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.spec-col:first-child {
  border-right: 1px solid var(--border-card);
}

.spec-h3 {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text-title);
}

.spec-sub {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 3px;
}

.weight-table-box {
  border: 1px solid var(--border-card);
  border-radius: 8px;
  overflow: hidden;
}

.spec-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
}

.spec-table th,
.spec-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
}

.spec-table tr:last-child td {
  border-bottom: none;
}

.spec-table th {
  background-color: var(--bg-card-subtle);
  color: var(--text-title);
  font-weight: 700;
  border-bottom: 1px solid var(--border-card);
}

.spec-table td {
  color: var(--text-body);
}

.weight-tag {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  color: var(--text-title);
}

.weight-tag.tag-teal {
  background-color: var(--teal-light);
  border-color: var(--teal-border);
  color: var(--teal-primary);
}

.param-sub {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.mono-badge {
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.7rem;
  padding: 3px 7px;
  border-radius: 4px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  color: var(--text-title);
  display: inline-block;
}

.mono-badge.danger {
  color: var(--grade-c);
  background-color: var(--grade-c-bg);
  border-color: var(--grade-c-border);
}

.tech-formula-box {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 14px;
  font-size: 0.76rem;
}

.formula-label {
  font-weight: 700;
  color: var(--text-title);
  margin-bottom: 5px;
}

.formula-text {
  color: var(--text-body);
  line-height: 1.55;
}

.formula-text code {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--teal-primary);
}

.sni-note-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 0.75rem;
  line-height: 1.55;
}

.danger-note {
  background-color: var(--grade-c-bg);
  border: 1px solid var(--grade-c-border);
  color: var(--text-body);
}

.note-icon {
  width: 16px;
  height: 16px;
  color: var(--grade-c);
  flex-shrink: 0;
  margin-top: 2px;
}

.note-bold {
  font-weight: 700;
  color: var(--grade-c);
}

/* Sub-tab 3: 3-Column Hairline Regulation Sheet */
.reg-three-col {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card);
}

.reg-col {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-right: 1px solid var(--border-card);
}

.reg-col:last-child {
  border-right: none;
}

.reg-pasal {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--teal-primary);
}

.reg-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-title);
}

.reg-desc {
  font-size: 0.74rem;
  color: var(--text-muted);
}

.reg-list {
  font-size: 0.76rem;
  color: var(--text-body);
  padding-left: 16px;
  line-height: 1.55;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label-ordered-list {
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.75rem;
  color: var(--text-body);
  line-height: 1.45;
}

.label-ordered-list li.item-highlight {
  color: var(--teal-primary);
  font-weight: 700;
}

.storage-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 2px 0 4px;
}

.storage-metric-cell {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.storage-val {
  font-family: var(--font-mono);
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-title);
}

.storage-label {
  font-size: 0.68rem;
  color: var(--text-muted);
}

/* Sub-tab 4: Sensor Mapping Logic Tags */
.logic-lines {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.logic-tag {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  margin-right: 6px;
}

.logic-tag.tag-a { background-color: var(--grade-a-bg); color: var(--grade-a); border: 1px solid var(--grade-a-border); }
.logic-tag.tag-b { background-color: var(--grade-b-bg); color: var(--grade-b); border: 1px solid var(--grade-b-border); }
.logic-tag.tag-c { background-color: var(--grade-c-bg); color: var(--grade-c); border: 1px solid var(--grade-c-border); }

@media (max-width: 960px) {
  .stats-overview-grid,
  .spec-two-col,
  .reg-three-col {
    grid-template-columns: 1fr;
  }

  .spec-col:first-child,
  .reg-col {
    border-right: none;
    border-bottom: 1px solid var(--border-card);
  }

  .reg-col:last-child {
    border-bottom: none;
  }
}
</style>
