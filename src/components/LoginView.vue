<template>
  <div class="login-shell">
    <!-- Left Panel: Industrial Vision Telemetry Anchor -->
    <aside class="login-stage" aria-hidden="true">
      <div class="stage-top">
        <div class="stage-brand">
          <div class="stage-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2C8 2 4.5 7 4.5 13.5C4.5 18 7.8 22 12 22C16.2 22 19.5 18 19.5 13.5C19.5 7 16 2 12 2Z" />
              <circle cx="12" cy="13.5" r="3.2" stroke-dasharray="2 2" />
            </svg>
          </div>
          <div class="stage-brand-text">
            <span class="stage-brand-name">EggSort-AI</span>
            <span class="stage-brand-sub">Industrial Vision AI System</span>
          </div>
        </div>

        <div class="stage-pill">
          <span class="stage-pill-dot"></span>
          <span>SNI 3926:2023</span>
        </div>
      </div>

      <!-- Precision Optical Inspection Reticle Geometry -->
      <div class="stage-diagram-wrap">
        <svg class="reticle-svg" viewBox="0 0 360 260" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Reference axes -->
          <line x1="36" y1="130" x2="324" y2="130" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />
          <line x1="180" y1="24" x2="180" y2="236" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />

          <!-- Outer bounding reticle frame -->
          <rect x="88" y="38" width="184" height="184" stroke="rgba(16, 185, 129, 0.22)" stroke-width="1" />
          <!-- Reticle corner brackets -->
          <path d="M88 56V38H106" stroke="#10b981" stroke-width="2" />
          <path d="M254 38H272V56" stroke="#10b981" stroke-width="2" />
          <path d="M88 204V222H106" stroke="#10b981" stroke-width="2" />
          <path d="M254 222H272V204" stroke="#10b981" stroke-width="2" />

          <!-- Precision Egg Contour Geometry -->
          <path
            d="M180 58C152 58 128 96 128 142C128 176 151 202 180 202C209 202 232 176 232 142C232 96 208 58 180 58Z"
            fill="rgba(16, 185, 129, 0.06)"
            stroke="#10b981"
            stroke-width="1.5"
          />

          <!-- Major axis (Length L) measurement line -->
          <line x1="180" y1="58" x2="180" y2="202" stroke="rgba(148, 163, 184, 0.45)" stroke-width="1" />
          <line x1="174" y1="58" x2="186" y2="58" stroke="#94a3b8" stroke-width="1.2" />
          <line x1="174" y1="202" x2="186" y2="202" stroke="#94a3b8" stroke-width="1.2" />

          <!-- Minor axis (Width W) measurement line -->
          <line x1="128" y1="142" x2="232" y2="142" stroke="rgba(148, 163, 184, 0.45)" stroke-width="1" />
          <line x1="128" y1="136" x2="128" y2="148" stroke="#94a3b8" stroke-width="1.2" />
          <line x1="232" y1="136" x2="232" y2="148" stroke="#94a3b8" stroke-width="1.2" />

          <!-- Center optical target -->
          <circle cx="180" cy="142" r="4" fill="#0f1c2e" stroke="#10b981" stroke-width="1.5" />

          <!-- Technical annotations -->
          <text x="282" y="50" fill="#10b981" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="600">YOLOv8-seg</text>
          <text x="282" y="64" fill="#94a3b8" font-family="'JetBrains Mono', monospace" font-size="9">FOV 640x640</text>
          <text x="282" y="145" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="9.5">W 43.1 mm</text>
          <text x="190" y="218" fill="#cbd5e1" font-family="'JetBrains Mono', monospace" font-size="9.5">L 58.2 mm</text>
          <text x="20" y="218" fill="#64748b" font-family="'JetBrains Mono', monospace" font-size="9">ESI 72-76%</text>
        </svg>

        <div class="stage-caption">
          <h2 class="stage-headline">Sistem sortir mutu telur otomatis berbasis computer vision.</h2>
          <p class="stage-desc">
            Inspeksi integritas kerabang YOLOv8-seg, pengukuran indeks bentuk OpenCV, dan pencatatan telemetri produksi real-time.
          </p>
        </div>
      </div>

      <!-- Grade Semantics Legend Strip -->
      <div class="stage-specs">
        <div class="spec-cell">
          <span class="spec-dot dot-a"></span>
          <div>
            <div class="spec-name">Grade A</div>
            <div class="spec-meta">Mutu I / Gate 1</div>
          </div>
        </div>
        <div class="spec-cell">
          <span class="spec-dot dot-b"></span>
          <div>
            <div class="spec-name">Grade B</div>
            <div class="spec-meta">Mutu II / Gate 2</div>
          </div>
        </div>
        <div class="spec-cell">
          <span class="spec-dot dot-c"></span>
          <div>
            <div class="spec-name">Grade C</div>
            <div class="spec-meta">Reject / Gate 3</div>
          </div>
        </div>
      </div>
    </aside>

    <!-- Right Panel: Operator Authentication Form -->
    <main class="login-main">
      <div class="login-panel">
        <!-- Mobile-only brand header -->
        <div class="mobile-brand">
          <div class="stage-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2C8 2 4.5 7 4.5 13.5C4.5 18 7.8 22 12 22C16.2 22 19.5 18 19.5 13.5C19.5 7 16 2 12 2Z" />
              <circle cx="12" cy="13.5" r="3.2" stroke-dasharray="2 2" />
            </svg>
          </div>
          <div>
            <div class="mobile-brand-title">EggSort-AI</div>
            <div class="mobile-brand-sub">Industrial Vision AI System</div>
          </div>
        </div>

        <header class="login-header">
          <h1 class="login-heading">Masuk Operator</h1>
          <p class="login-desc">
            Gunakan akun operator yang terdaftar di Firebase Authentication untuk mengakses stasiun pemantauan.
          </p>
        </header>

        <form class="login-form" @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="login-email">Email</label>
            <input
              id="login-email"
              v-model.trim="email"
              type="email"
              placeholder="operator@gmail.com"
              autocomplete="email"
              required
            />
          </div>

          <div class="form-group">
            <label for="login-password">Kata Sandi</label>
            <div class="password-wrap">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Masukkan kata sandi"
                autocomplete="current-password"
                required
              />
              <button
                type="button"
                class="toggle-pw-btn"
                @click="showPassword = !showPassword"
                :title="showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'"
              >
                {{ showPassword ? 'Sembunyikan' : 'Lihat' }}
              </button>
            </div>
          </div>

          <div v-if="errorMsg" class="login-error" role="alert">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{{ errorMsg }}</span>
          </div>

          <button type="submit" class="login-submit-btn" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="btn-spinner"></span>
            <span>{{ isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard' }}</span>
          </button>
        </form>

        <footer class="login-footnote">
          <span class="footnote-mono">Firebase Auth</span>
          <span class="footnote-divider"></span>
          <span>Standar Acuan SNI 3926:2023</span>
        </footer>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { loginWithEmail } from '../services/firebase'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false)
const errorMsg = ref('')

const mapFirebaseError = (code) => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi salah. Periksa kembali akun Firebase Anda.'
    case 'auth/invalid-email':
      return 'Format email tidak valid.'
    case 'auth/user-disabled':
      return 'Akun ini dinonaktifkan di Firebase Authentication.'
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login gagal. Coba beberapa saat lagi.'
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Tidak dapat menghubungi Firebase.'
    default:
      return 'Gagal masuk. Pastikan akun sudah terdaftar di Firebase Authentication.'
  }
}

const handleSubmit = async () => {
  errorMsg.value = ''
  if (!email.value || !password.value) {
    errorMsg.value = 'Email dan kata sandi wajib diisi.'
    return
  }
  isSubmitting.value = true
  try {
    await loginWithEmail(email.value, password.value)
  } catch (err) {
    errorMsg.value = mapFirebaseError(err?.code)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.login-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(420px, 1.05fr) 1fr;
  background-color: var(--bg-app);
}

/* Left Command-Center Stage */
.login-stage {
  background-color: #0f1c2e;
  border-right: 1px solid #1e293b;
  padding: 36px 44px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
  color: #f8fafc;
}

.stage-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.stage-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stage-logo {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background-color: #059669;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stage-logo svg {
  width: 19px;
  height: 19px;
}

.stage-brand-text {
  display: flex;
  flex-direction: column;
}

.stage-brand-name {
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #ffffff;
  line-height: 1.2;
}

.stage-brand-sub {
  font-size: 0.7rem;
  color: #94a3b8;
  font-weight: 500;
}

.stage-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 9999px;
  background-color: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #10b981;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
}

.stage-pill-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 6px #10b981;
  animation: pulse-dot 1.8s infinite ease-in-out;
}

.stage-diagram-wrap {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 480px;
}

.reticle-svg {
  width: 100%;
  max-width: 380px;
  height: auto;
  display: block;
  border-radius: 10px;
  background-color: #0a1423;
  border: 1px solid #1e293b;
}

.stage-caption {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stage-headline {
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: #f8fafc;
}

.stage-desc {
  font-size: 0.84rem;
  line-height: 1.6;
  color: #94a3b8;
  max-width: 48ch;
}

/* Bottom Grade Semantics Strip */
.stage-specs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid #1e293b;
  padding-top: 20px;
  gap: 16px;
}

.spec-cell {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.spec-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.dot-a { background-color: #10b981; }
.dot-b { background-color: #3b82f6; }
.dot-c { background-color: #ef4444; }

.spec-name {
  font-size: 0.8rem;
  font-weight: 700;
  color: #f1f5f9;
}

.spec-meta {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: #94a3b8;
  margin-top: 2px;
}

/* Right Authentication Surface */
.login-main {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px 28px;
  background-color: var(--bg-app);
}

.login-panel {
  width: 100%;
  max-width: 416px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 32px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.mobile-brand {
  display: none;
  align-items: center;
  gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-subtle);
}

.mobile-brand-title {
  font-size: 1rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
}

.mobile-brand-sub {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.login-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.login-heading {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.login-desc {
  font-size: 0.82rem;
  color: var(--text-muted);
  line-height: 1.55;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-body);
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-card);
  border-radius: 6px;
  font-family: var(--font-sans);
  font-size: 0.86rem;
  color: var(--text-title);
  background-color: var(--bg-card-subtle);
  transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
}

.form-group input::placeholder {
  color: var(--text-subtle);
}

.form-group input:focus {
  outline: none;
  border-color: var(--teal-primary);
  background-color: var(--bg-card);
  box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.12);
}

.password-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrap input {
  padding-right: 96px;
}

.toggle-pw-btn {
  position: absolute;
  right: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  background: transparent;
  border: none;
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--teal-primary);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.toggle-pw-btn:hover {
  background-color: var(--teal-light);
}

.login-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 6px;
  background-color: var(--grade-c-bg);
  border: 1px solid var(--grade-c-border);
  color: var(--grade-c);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.45;
}

.login-error svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  margin-top: 1px;
}

.login-submit-btn {
  margin-top: 4px;
  width: 100%;
  padding: 11px 16px;
  border: 1px solid var(--teal-primary);
  border-radius: 6px;
  background-color: var(--teal-primary);
  color: #ffffff;
  font-family: var(--font-sans);
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}

.login-submit-btn:hover:not(:disabled) {
  background-color: var(--teal-dark);
  border-color: var(--teal-dark);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.login-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-spinner {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.login-footnote {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid var(--border-subtle);
  font-size: 0.72rem;
  color: var(--text-muted);
}

.footnote-mono {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--text-body);
}

.footnote-divider {
  width: 1px;
  height: 12px;
  background-color: var(--border-card);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 960px) {
  .login-shell {
    grid-template-columns: 1fr;
  }

  .login-stage {
    display: none;
  }

  .mobile-brand {
    display: flex;
  }
}

@media (max-width: 480px) {
  .login-main {
    padding: 20px 16px;
  }

  .login-panel {
    padding: 24px 20px;
  }
}
</style>
