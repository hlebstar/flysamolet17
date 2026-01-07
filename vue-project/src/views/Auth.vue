<template>
  <div class="auth-page">
    <div class="auth-container">
      <!-- Заголовок -->
      <div class="auth-header">
        <h1>{{ mode === 'login' ? 'Вход в систему' : 'Регистрация' }}</h1>
        <p>{{ mode === 'login' ? 'Войдите в свой аккаунт' : 'Создайте новый аккаунт' }}</p>
      </div>

      <!-- Сообщения об ошибках/успехе -->
      <div v-if="errorMessage" class="alert alert-error">
         {{ errorMessage }}
      </div>
      <div v-if="successMessage" class="alert alert-success">
         {{ successMessage }}
      </div>
      <form @submit.prevent="submitForm" class="auth-form">

        <div class="form-group">
          <label for="email">Email</label>
          <input
            type="email"
            id="email"
            v-model="formData.email"
            placeholder="example@mail.ru"
            required
            :disabled="loading"
          />
        </div>

        <div class="form-group">
          <label for="password">Пароль</label>
          <input
            type="password"
            id="password"
            v-model="formData.password"
            placeholder="Введите пароль"
            required
            minlength="6"
            :disabled="loading"
          />
        </div>

        <div v-if="mode === 'register'" class="form-group">
          <label for="confirmPassword">Подтвердите пароль</label>
          <input
            type="password"
            id="confirmPassword"
            v-model="formData.confirmPassword"
            placeholder="Повторите пароль"
            required
            :disabled="loading"
          />
        </div>

        <div v-if="mode === 'register'" class="form-group">
          <label for="name">Имя и фамилия</label>
          <input
            type="text"
            id="name"
            v-model="formData.name"
            placeholder="Иван Иванов"
            required
            :disabled="loading"
          />
        </div>

        <div v-if="mode === 'register'" class="form-group">
          <label for="phone">Телефон</label>
          <input
            type="tel"
            id="phone"
            v-model="formData.phone"
            placeholder="+7 (999) 123-45-67"
            :disabled="loading"
          />
        </div>

        <button type="submit" class="btn btn-primary" :disabled="loading">
          <span v-if="loading">
            <span class="spinner"></span> Загрузка...
          </span>
          <span v-else>
            {{ mode === 'login' ? 'Войти' : 'Зарегистрироваться' }}
          </span>
        </button>
      </form>
      <div class="auth-switch">
        <p>
          {{ mode === 'login' ? 'Нет аккаунта?' : 'Уже есть аккаунт?' }}
          <a href="#" @click.prevent="toggleMode">
            {{ mode === 'login' ? 'Зарегистрироваться' : 'Войти' }}
          </a>
        </p>
      </div>

      <div class="back-home">
        <router-link to="/"> Вернуться на главную</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// Рефы
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Данные формы
const formData = ref({
  email: '',
  password: '',
  confirmPassword: '',
  name: '',
  phone: ''
})

// Определяем режим (login или register)
const mode = computed(() => {
  return route.query.mode === 'register' ? 'register' : 'login'
})

// Переключение режима
const toggleMode = () => {
  const newMode = mode.value === 'login' ? 'register' : 'login'
  router.push({ query: { mode: newMode } })
  // Сбрасываем сообщения при смене режима
  errorMessage.value = ''
  successMessage.value = ''
  // Сбрасываем подтверждение пароля
  if (newMode === 'login') {
    formData.value.confirmPassword = ''
  }
}

// Обработка отправки формы
const submitForm = async () => {
  if (mode.value === 'login') {
    await handleLogin()
  } else {
    await handleRegister()
  }
}

// Вход
const handleLogin = async () => {
  try {
    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''
    
    // Валидация
    if (!formData.value.email || !formData.value.password) {
      errorMessage.value = 'Заполните все поля'
      loading.value = false
      return
    }
    
    const result = await authStore.login({
      email: formData.value.email,
      password: formData.value.password
    })
    
    if (result.success) {
      successMessage.value = 'Вход выполнен успешно!'
      // Перенаправляем на главную через 1 секунду
      setTimeout(() => {
        router.push('/')
      }, 1000)
    } else {
      errorMessage.value = result.error || 'Ошибка входа. Проверьте email и пароль.'
    }
  } catch (error) {
    errorMessage.value = error.message || 'Неизвестная ошибка'
    console.error('Login error:', error)
  } finally {
    loading.value = false
  }
}

// Регистрация
const handleRegister = async () => {
  try {
    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''
    
    // Валидация
    if (!formData.value.email || !formData.value.password || !formData.value.name) {
      errorMessage.value = 'Заполните все обязательные поля'
      loading.value = false
      return
    }
    
    if (formData.value.password.length < 6) {
      errorMessage.value = 'Пароль должен быть не менее 6 символов'
      loading.value = false
      return
    }
    
    if (formData.value.password !== formData.value.confirmPassword) {
      errorMessage.value = 'Пароли не совпадают'
      loading.value = false
      return
    }
    
    const result = await authStore.register({
      email: formData.value.email,
      password: formData.value.password,
      name: formData.value.name,
      phone: formData.value.phone || ''
    })
    
    if (result.success) {
      successMessage.value = 'Регистрация успешна! Вы будете перенаправлены...'
      // Автоматически входим и перенаправляем через 2 секунды
      setTimeout(() => {
        router.push('/')
      }, 2000)
    } else {
      errorMessage.value = result.error || 'Ошибка регистрации. Попробуйте другой email.'
    }
  } catch (error) {
    errorMessage.value = error.message || 'Неизвестная ошибка'
    console.error('Register error:', error)
  } finally {
    loading.value = false
  }
}


onMounted(() => {
 
  if (authStore.isAuthenticated) {
    router.push('/')
  }
  

  if (process.env.NODE_ENV === 'development') {
    formData.value.email = 'your@gmail.com'
    formData.value.password = 'password123'
    formData.value.confirmPassword = 'password123'
    formData.value.name = 'пользователь'
    formData.value.phone = '+7 (999) 999-99-99'
  }
})
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2e3e86, #182da7);
  padding: 20px;
}

.auth-container {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  width: 100%;
  max-width: 480px;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-header h1 {
  color: #333;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 10px;
}

.auth-header p {
  color: #666;
  font-size: 16px;
}

.alert {
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
  font-weight: 500;
}

.alert-error {
  background: #fee;
  color: #c33;
  border: 1px solid #fcc;
}

.alert-success {
  background: #efe;
  color: #393;
  border: 1px solid #cfc;
}

.auth-form {
  margin-bottom: 25px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: #444;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s;
  background: #f8fafc;
}

.form-group input:focus {
  outline: none;
  border-color: #3a4fae;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.form-group input:disabled {
  background: #f1f5f9;
  cursor: not-allowed;
  opacity: 0.7;
}

.btn {
  width: 100%;
  padding: 16px;
  border-radius: 10px;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-primary {
  background: linear-gradient(132deg, #1e294b 50%, #0f172a 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.auth-switch {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.auth-switch p {
  color: #666;
  font-size: 15px;
}

.auth-switch a {
  color: #203490;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.3s;
}

.auth-switch a:hover {
  color: #080c86;
  text-decoration: underline;
}

.back-home {
  text-align: center;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.back-home a {
  color: #666;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s;
}

.back-home a:hover {
  color: #667eea;
}

/* Адаптивность */
@media (max-width: 576px) {
  .auth-container {
    padding: 30px 20px;
    margin: 10px;
  }
  
  .auth-header h1 {
    font-size: 28px;
  }
  
  .form-group input {
    padding: 12px 14px;
  }
  
  .btn {
    padding: 14px;
  }
}
</style>