<template>
  <div class="profile-page">
    <!-- Top Header & Breadcrumb -->
    <div class="profile-page-header">
      <div class="header-titles">
        <div class="category-tag font-mono">
          AKUN OPERATOR // PENGATURAN PROFIL
        </div>
        <h1 class="page-title">Pengaturan Akun Operator</h1>
        <p class="page-subtitle">
          Kelola data informasi personal dan sesi aktif akun Anda di stasiun kerja EggSort-AI.
        </p>
      </div>
    </div>

    <!-- Hero Profile Identity Card (Tanpa Foto) -->
    <div class="hero-profile-card">
      <div class="hero-left">
        <div class="hero-identity-text">
          <div class="name-badge-row">
            <h2 class="operator-display-name">
              {{ formFullName }}
            </h2>
            <span class="status-chip-active">
              <span class="chip-dot"></span>
              {{ operatorProfile.roleTag }}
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

    <!-- Main Content 2-Column Grid -->
    <div class="profile-grid">
      <!-- Left Column: Informasi Pribadi Form -->
      <div class="card-section form-card">
        <div class="card-section-header">
          <div class="header-icon-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div class="header-text-block">
            <h3 class="card-title">Informasi Pribadi</h3>
            <p class="card-desc">Identitas akun operator yang terhubung dengan Firebase Authentication.</p>
          </div>
        </div>

        <div class="form-body">
          <!-- Nama Lengkap (Read-only) -->
          <div class="form-group">
            <label class="form-label">NAMA LENGKAP</label>
            <input
              type="text"
              :value="formFullName"
              class="form-input form-input-readonly"
              readonly
              disabled
            />
          </div>

          <!-- Email Institusi (Read-only) -->
          <div class="form-group">
            <label class="form-label">EMAIL INSTITUSI</label>
            <input
              type="email"
              :value="formEmail"
              class="form-input form-input-readonly"
              readonly
              disabled
            />
          </div>
        </div>
      </div>

      <!-- Right Column: Active Session -->
      <div class="right-column-stack">
        <!-- Sesi Login Aktif Card -->
        <div class="card-section session-card">
          <div class="card-section-header">
            <div class="header-icon-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </div>
            <div class="header-text-block">
              <h3 class="card-title">Sesi Login Aktif</h3>
            </div>
          </div>

          <div class="session-box">
            <div class="session-icon-circle">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </div>
            <div class="session-details">
              <div class="workstation-name">{{ operatorProfile.workstation }}</div>
              <div class="workstation-ip font-mono">{{ operatorProfile.ipAddress }}</div>
              <div class="workstation-time">Login {{ operatorProfile.loginTime }}</div>
            </div>
          </div>

          <div class="session-footer">
            <div class="footer-desc">
              <div class="footer-desc-title">Keluar Dari Sesi</div>
              <div class="footer-desc-sub">Akhiri sesi ini dari sistem konsol</div>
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
        </div>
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
  gap: 22px;
}

/* Page Header */
.profile-page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.category-tag {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--teal-primary);
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}

.page-title {
  font-size: 1.6rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.02em;
}

.page-subtitle {
  font-size: 0.84rem;
  color: var(--text-muted);
  margin-top: 4px;
}

.header-action-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  padding: 4px;
  border-radius: 9px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 7px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn svg {
  width: 15px;
  height: 15px;
}

.tab-btn:hover {
  color: var(--text-title);
}

.tab-btn.active {
  background-color: var(--bg-card-subtle);
  color: var(--text-title);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

html.dark .tab-btn.active {
  background-color: #1e293b;
  color: #38bdf8;
}

/* Hero Profile Card */
.hero-profile-card {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--shadow-sm);
  flex-wrap: wrap;
  gap: 16px;
  transition: all 0.2s ease;
}

.hero-left {
  display: flex;
  align-items: center;
  gap: 18px;
}

.avatar-container {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 14px;
  overflow: visible;
}

.operator-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 14px;
  border: 2px solid var(--border-card);
  background-color: #1e293b;
}

.avatar-online-badge {
  position: absolute;
  bottom: -3px;
  right: -3px;
  width: 14px;
  height: 14px;
  background-color: #10b981;
  border: 2.5px solid var(--bg-card);
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
}

.name-badge-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.operator-display-name {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-title);
  letter-spacing: -0.01em;
}

.degree-text {
  color: var(--text-muted);
  font-weight: 600;
}

.status-chip-active {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.68rem;
  font-weight: 700;
  background-color: var(--teal-light);
  color: var(--teal-primary);
  border: 1px solid var(--teal-border);
  padding: 2px 8px;
  border-radius: 9999px;
  font-family: var(--font-mono);
}

.chip-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: #10b981;
}

.email-info-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 4px;
  font-family: var(--font-mono);
}

.email-info-row svg {
  width: 14px;
  height: 14px;
  color: var(--teal-primary);
}

.hero-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-upload-photo {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-body);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-upload-photo:hover {
  background-color: var(--bg-card-hover);
  border-color: var(--text-muted);
}

.btn-upload-photo svg {
  width: 15px;
  height: 15px;
  color: var(--text-muted);
}

.btn-remove-photo {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-remove-photo:hover {
  color: var(--grade-c);
  border-color: var(--grade-c-border);
  background-color: var(--grade-c-bg);
}

.btn-remove-photo svg {
  width: 16px;
  height: 16px;
}

/* 2-Column Grid Layout */
.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  align-items: start;
}

.right-column-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Card Sections */
.card-section {
  background-color: var(--bg-card);
  border: 1px solid var(--border-card);
  border-radius: 14px;
  padding: 22px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 18px;
  transition: all 0.2s ease;
}

.card-section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.header-icon-box {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background-color: var(--teal-light);
  color: var(--teal-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-icon-box svg {
  width: 17px;
  height: 17px;
}

.card-title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-title);
}

.card-desc {
  font-size: 0.74rem;
  color: var(--text-muted);
  margin-top: 1px;
}

/* Forms */
.form-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-label {
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.05em;
}

.form-input {
  width: 100%;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.84rem;
  color: var(--text-title);
  outline: none;
  transition: all 0.2s ease;
  font-family: inherit;
}

.form-input:focus {
  border-color: var(--teal-primary);
  background-color: var(--bg-card);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
}

.form-input:read-only {
  opacity: 0.75;
  cursor: default;
}

.input-with-eye {
  position: relative;
  display: flex;
  align-items: center;
}

.btn-eye {
  position: absolute;
  right: 12px;
  background: transparent;
  border: none;
  color: var(--text-subtle);
  cursor: pointer;
  display: flex;
  align-items: center;
}

.btn-eye:hover {
  color: var(--text-title);
}

.btn-eye svg {
  width: 16px;
  height: 16px;
}

/* Password Rules Checklist */
.password-rules-box {
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rules-label {
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.74rem;
  color: var(--text-muted);
  transition: all 0.2s ease;
}

.rule-item.met {
  color: var(--teal-primary);
  font-weight: 600;
}

.rule-item.invalid {
  color: var(--grade-c);
  font-weight: 600;
}

.icon-error {
  color: var(--grade-c);
}

.rule-icon {
  width: 14px;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rule-icon svg {
  width: 13px;
  height: 13px;
  color: var(--teal-primary);
}

.empty-circle {
  width: 11px;
  height: 11px;
  border: 1.5px solid var(--text-subtle);
  border-radius: 50%;
}

/* Form Action Buttons */
.form-actions-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--border-subtle);
  margin-top: 8px;
}

.btn-cancel {
  background: transparent;
  border: 1px solid var(--border-card);
  padding: 9px 18px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover {
  background-color: var(--bg-card-hover);
  color: var(--text-title);
}

.btn-save-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(90deg, #00dfa2 0%, #059669 100%);
  color: #042f2e;
  border: none;
  padding: 9px 20px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 10px rgba(0, 223, 162, 0.3);
}

.btn-save-primary svg {
  width: 15px;
  height: 15px;
}

.btn-save-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(0, 223, 162, 0.45);
}

.btn-update-password {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(90deg, #00dfa2 0%, #059669 100%);
  color: #042f2e;
  border: none;
  padding: 10px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 10px rgba(0, 223, 162, 0.3);
  width: 100%;
}

.btn-update-password svg {
  width: 15px;
  height: 15px;
}

.btn-update-password:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(0, 223, 162, 0.45);
}

/* Session Box */
.session-box {
  display: flex;
  align-items: center;
  gap: 14px;
  background-color: var(--bg-card-subtle);
  border: 1px solid var(--border-card);
  padding: 14px 16px;
  border-radius: 10px;
}

.session-icon-circle {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background-color: var(--teal-light);
  color: var(--teal-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.session-icon-circle svg {
  width: 20px;
  height: 20px;
}

.workstation-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-title);
}

.workstation-ip {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.workstation-time {
  font-size: 0.68rem;
  color: var(--teal-primary);
  font-weight: 600;
  margin-top: 2px;
}

.session-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
  gap: 12px;
}

.footer-desc-title {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-title);
}

.footer-desc-sub {
  font-size: 0.68rem;
  color: var(--text-muted);
}

.btn-logout {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: var(--grade-c-bg);
  border: 1px solid var(--grade-c-border);
  color: var(--grade-c);
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-logout:hover {
  background-color: var(--grade-c);
  color: #ffffff;
}

.btn-logout svg {
  width: 14px;
  height: 14px;
}

@media (max-width: 900px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
  .form-row-2 {
    grid-template-columns: 1fr;
  }
}
</style>

