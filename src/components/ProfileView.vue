<template>
  <div class="profile-page">
    <!-- Page Header -->
    <div class="profile-page-header">
      <h1 class="page-title">Pengaturan Akun Operator</h1>
      <p class="page-subtitle">
        Informasi identitas akun Firebase dan rincian sesi aktif pada stasiun kerja EggSort-AI.
      </p>
    </div>

    <!-- Unified Operator Workstation Sheet -->
    <div class="profile-sheet">
      <!-- Top Identity Band -->
      <div class="identity-band">
        <div class="identity-left">
          <div class="operator-monogram" aria-hidden="true">
            {{ (formFullName || 'OP').slice(0, 2).toUpperCase() }}
          </div>
          <div class="identity-meta">
            <div class="name-row">
              <h2 class="operator-display-name">{{ formFullName }}</h2>
              <span class="status-chip-active">
                <span class="chip-dot"></span>
                <span>{{ operatorProfile.roleTag }}</span>
              </span>
            </div>
            <div class="email-info-row">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <span>{{ formEmail }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Lower 2-Column Hairline Split -->
      <div class="sheet-split">
        <!-- Left Column: Informasi Pribadi -->
        <section class="sheet-col">
          <div class="col-header">
            <h3 class="col-title">Informasi Pribadi</h3>
            <p class="col-desc">Identitas akun operator yang tersinkronisasi dengan Firebase Authentication.</p>
          </div>

          <div class="form-body">
            <div class="form-group">
              <label class="form-label" for="profile-fullname">Nama lengkap</label>
              <input
                id="profile-fullname"
                type="text"
                :value="formFullName"
                class="form-input"
                readonly
                disabled
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="profile-email">Email institusi</label>
              <input
                id="profile-email"
                type="email"
                :value="formEmail"
                class="form-input form-input-mono"
                readonly
                disabled
              />
            </div>
          </div>
        </section>

        <!-- Right Column: Sesi Login Aktif & Logout -->
        <section class="sheet-col">
          <div class="col-header">
            <h3 class="col-title">Sesi Login Aktif</h3>
            <p class="col-desc">Detail perangkat stasiun pemantauan yang sedang terhubung.</p>
          </div>

          <div class="session-spec-list">
            <div class="session-row">
              <span class="session-key">Stasiun kerja</span>
              <span class="session-val">{{ operatorProfile.workstation }}</span>
            </div>
            <div class="session-row">
              <span class="session-key">Alamat IP</span>
              <span class="session-val mono">{{ operatorProfile.ipAddress }}</span>
            </div>
            <div class="session-row">
              <span class="session-key">Waktu login</span>
              <span class="session-val mono val-active">{{ operatorProfile.loginTime }}</span>
            </div>
          </div>

          <div class="session-footer">
            <div class="footer-desc">
              <div class="footer-desc-title">Keluar dari sesi</div>
              <div class="footer-desc-sub">Akhiri autentikasi operator pada stasiun kerja ini.</div>
            </div>
            <button class="btn-logout" @click="handleLogout">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Keluar</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { logoutFirebase } from '../services/firebase'

const props = defineProps({
  operatorProfile: {
    type: Object,
    required: true
  },
  updateProfile: {
    type: Function,
    required: true
  },
  triggerToast: {
    type: Function,
    required: true
  }
})

// Ambil nama default dari prefix email (misal: operator@gmail.com -> Operator)
const deriveNameFromEmail = (emailStr) => {
  const prefix = (emailStr || '').split('@')[0]?.trim()
  if (!prefix) return 'Operator'
  return prefix.charAt(0).toUpperCase() + prefix.slice(1)
}

// Form Personal State
const formFullName = ref(props.operatorProfile.fullName || deriveNameFromEmail(props.operatorProfile.email))
const formEmail = ref(props.operatorProfile.email)
const formPhone = ref(props.operatorProfile.phone)

watch(
  () => [props.operatorProfile.fullName, props.operatorProfile.email, props.operatorProfile.phone],
  ([newFullName, newEmail, newPhone]) => {
    formEmail.value = newEmail
    formFullName.value = newFullName || deriveNameFromEmail(newEmail)
    formPhone.value = newPhone
  }
)

const resetPersonalForm = () => {
  formFullName.value = props.operatorProfile.fullName || deriveNameFromEmail(props.operatorProfile.email)
  formEmail.value = props.operatorProfile.email
  formPhone.value = props.operatorProfile.phone
  props.triggerToast('Formulir dibatalkan ke data awal.')
}

const savePersonalInfo = () => {
  props.updateProfile({
    fullName: formFullName.value,
    email: formEmail.value,
    phone: formPhone.value
  })
}

const handleLogout = async () => {
  if (confirm('Apakah Anda yakin ingin keluar dari sesi stasiun kerja ini?')) {
    try {
      await logoutFirebase()
      props.triggerToast('Sesi operator berhasil diakhiri.')
    } catch {
      props.triggerToast('Gagal keluar dari sesi Firebase.')
    }
  }
}
</script>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 980px;
}

.profile-page-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 0.82rem;
  color: var(--text-muted);
}

/* Unified Workstation Sheet */
.profile-sheet {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.identity-band {
  padding: 20px 24px;
  background-color: var(--bg-card-subtle);
  border-bottom: 1px solid var(--border-card);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.identity-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.operator-monogram {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background-color: #0f1c2e;
  color: #10b981;
  font-family: var(--font-mono);
  font-size: 0.92rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.identity-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.operator-display-name {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.01em;
}

.status-chip-active {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.68rem;
  font-weight: 600;
  background-color: var(--teal-light);
  color: var(--teal-primary);
  border: 1px solid var(--teal-border);
  padding: 3px 10px;
  border-radius: 9999px;
  font-family: var(--font-mono);
}

.chip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 6px #10b981;
  animation: pulse-dot 1.8s infinite ease-in-out;
}

.email-info-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.email-info-row svg {
  width: 14px;
  height: 14px;
  color: var(--text-subtle);
}

/* 2-Column Hairline Split */
.sheet-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.sheet-col {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.sheet-col:first-child {
  border-right: 1px solid var(--border-card);
}

.col-header {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.col-title {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text-title);
}

.col-desc {
  font-size: 0.75rem;
  color: var(--text-muted);
  line-height: 1.45;
}

/* Form Inputs */
.form-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-body);
}

.form-input {
  width: 100%;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 6px;
  padding: 9px 12px;
  font-size: 0.84rem;
  color: var(--text-title);
  font-family: var(--font-sans);
  cursor: default;
}

.form-input-mono {
  font-family: var(--font-mono);
  font-size: 0.78rem;
}

/* Session Spec List */
.session-spec-list {
  border: 1px solid var(--border-card);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--bg-card-subtle);
}

.session-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.78rem;
}

.session-row:last-child {
  border-bottom: none;
}

.session-key {
  color: var(--text-muted);
  font-weight: 500;
}

.session-val {
  color: var(--text-title);
  font-weight: 700;
  text-align: right;
}

.session-val.mono {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 600;
}

.session-val.val-active {
  color: var(--teal-primary);
}

/* Logout Row */
.session-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 16px;
  margin-top: auto;
  border-top: 1px solid var(--border-subtle);
}

.footer-desc-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-title);
}

.footer-desc-sub {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.btn-logout {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 6px;
  background-color: var(--grade-c-bg);
  border: 1px solid var(--grade-c-border);
  color: var(--grade-c);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.btn-logout svg {
  width: 15px;
  height: 15px;
}

.btn-logout:hover {
  background-color: var(--grade-c);
  border-color: var(--grade-c);
  color: #ffffff;
}

@media (max-width: 780px) {
  .sheet-split {
    grid-template-columns: 1fr;
  }

  .sheet-col:first-child {
    border-right: none;
    border-bottom: 1px solid var(--border-card);
  }
}
</style>
