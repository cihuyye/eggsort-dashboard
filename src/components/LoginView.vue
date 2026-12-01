<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <div class="brand-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2C8 2 5 8 5 13a7 7 0 0 0 14 0c0-5-3-11-7-11z" />
            <circle cx="12" cy="13" r="2.5" />
          </svg>
        </div>
        <div>
          <h1 class="brand-title">EggSort-AI</h1>
          <p class="brand-sub">Sistem Sortir Mutu Telur Otomatis (SNI 3926:2023)</p>
        </div>
      </div>

      <div class="login-divider"></div>

      <h2 class="login-heading">Masuk Operator</h2>
      <p class="login-desc">Gunakan akun operator yang terdaftar di Firebase Authentication.</p>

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

        <div v-if="errorMsg" class="login-error">
          {{ errorMsg }}
        </div>

        <button type="submit" class="login-submit-btn" :disabled="isSubmitting">
          <span v-if="isSubmitting" class="btn-spinner"></span>
          <span>{{ isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard' }}</span>
        </button>
      </form>
    </div>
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
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #064e3b 100%);
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 18px;
  padding: 32px 28px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45);
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-logo {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.brand-logo svg {
  width: 26px;
  height: 26px;
}

.brand-title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 800;
  color: #0f172a;
}

.brand-sub {
  margin: 2px 0 0;
  font-size: 0.78rem;
  color: #64748b;
}

.login-divider {
  height: 1px;
  background: #e2e8f0;
  margin: 20px 0;
}

.login-heading {
  margin: 0 0 4px;
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
}

.login-desc {
  margin: 0 0 20px;
  font-size: 0.85rem;
  color: #64748b;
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
  font-size: 0.82rem;
  font-weight: 600;
  color: #334155;
}

.form-group input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1.5px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.92rem;
  color: #0f172a;
  background: #f8fafc;
  transition: border-color 0.2s, background 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #10b981;
  background: #fff;
}

.password-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrap input {
  padding-right: 92px;
}

.toggle-pw-btn {
  position: absolute;
  right: 10px;
  background: transparent;
  border: none;
  font-size: 0.78rem;
  font-weight: 600;
  color: #059669;
  cursor: pointer;
}

.login-error {
  padding: 10px 12px;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.83rem;
  font-weight: 500;
}

.login-submit-btn {
  margin-top: 4px;
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.2s;
}

.login-submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
