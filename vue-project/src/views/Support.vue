<template>
  <div class="support-page">
    <nav class="main-nav">
      <div class="nav-container">
        <div class="logo">
          
          <router-link to="/" class="nav-link">Стрекоза</router-link>
          <span class="logo-icon">✈</span>
        </div>
        <div class="nav-links">
          <router-link to="/flights" class="nav-link">Поиск</router-link>
          <router-link to="/flights" class="nav-link">Профиль</router-link>
        <router-link to="/support" class="nav-link">Поддержка</router-link>
          <router-link v-if="!isAuthenticated" to="/auth" class="nav-link">Войти</router-link>
          <span v-else @click="logout" class="nav-link" style="cursor: pointer;">Выйти</span>
        </div>
      </div>
    </nav>

    <div class="support-container">
      <div class="support-header">
        <h1>Служба поддержки</h1>
        <p>Мы всегда готовы помочь вам с любыми вопросами</p>
      </div>

      <div class="support-grid">
        <div class="faq-section">
          <h2>Часто задаваемые вопросы</h2>
          <div class="faq-list">
            <div class="faq-item" v-for="(faq, index) in faqs" :key="index">
              <div class="faq-question" @click="toggleFAQ(index)">
                <span>{{ faq.question }}</span>
                <span class="faq-toggle">{{ activeFAQ === index ? '−' : '+' }}</span>
              </div>
              <div class="faq-answer" v-show="activeFAQ === index">
                {{ faq.answer }}
              </div>
            </div>
          </div>
        </div>

        <!-- Форма обратной связи -->
        <div class="contact-section">
          <h2>Обратная связь</h2>
          <form @submit.prevent="submitSupportRequest" class="support-form">
            <div class="form-group">
              <label for="name">Ваше имя *</label>
              <input 
                type="text" 
                id="name" 
                v-model="supportForm.name" 
                required
                placeholder="Фамилия Имя"
              >
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input 
                type="email" 
                id="email" 
                v-model="supportForm.email" 
                required
                placeholder="your@gmail.com"
              >
            </div>

            <div class="form-group">
              <label for="subject">Тема обращения *</label>
              <select id="subject" v-model="supportForm.subject" required>
                <option value="">Выберите тему</option>
                <option value="booking">Проблемы с бронированием</option>
                <option value="payment">Оплата и возвраты</option>
                <option value="flight">Изменение рейса</option>
                <option value="technical">Технические проблемы</option>
                <option value="other">Другое</option>
              </select>
            </div>

            <div class="form-group">
              <label for="message">Сообщение *</label>
              <textarea 
                id="message" 
                v-model="supportForm.message" 
                required
                rows="5"
                placeholder="Опишите вашу проблему подробно..."
              ></textarea>
            </div>

            <button type="submit" class="submit-btn" :disabled="submitting">
              {{ submitting ? 'Отправка...' : 'Отправить обращение' }}
            </button>
          </form>
        </div>

        <!-- Контакты -->
        <div class="info-section">
          <h2>Контактная информация</h2>
          <div class="contact-info">
            <div class="contact-item">
              <div class="contact-details">
                <h4>Email</h4>
                <p>support@gmail.com</p>
              </div>
            </div>

            <div class="contact-item">
              <div class="contact-details">
                <h4>Телефон</h4>
                <p>+7 (999) 999-99-99</p>
                <p class="contact-hours">Ежедневно 8:00 - 22:00</p>
              </div>
            </div>

            <div class="contact-item">
              <div class="contact-details">
                <h4>Адрес</h4>
                <p>Санкт-Петербург</p>
              </div>
            </div>
          </div>

          <div class="response-time">
            <h4>Время ответа</h4>
            <p>Мы стремимся ответить на все обращения в течение 24 часов.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Уведомление об успешной отправке -->
    <div v-if="showSuccess" class="notification success">
      Ваше обращение успешно отправлено! Мы свяжемся с вами в ближайшее время.
    </div>

    
  </div>

  <footer class="site-footer">
  <div class="footer-container">
    <div class="footer-content">
      <div class="footer-section">
        <div class="footer-logo">
          
          <span class="footer-logo-text">Стрекоза</span>
          <span class="footer-logo-icon">✈</span>
        </div>
        <p class="footer-description">
          Ваш надёжный проводник в мире путешествий. Быстрое и удобное бронирование авиабилетов.
        </p>
      </div>
      
      <div class="footer-section">
        <h4>Навигация</h4>
        <ul class="footer-links">
          <li><router-link to="/" class="footer-link">Главная</router-link></li>
          <li><router-link to="/flights" class="footer-link">Поиск билетов</router-link></li>
          <li><router-link to="/profile" class="footer-link">Профиль</router-link></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Контакты</h4>
        <ul class="footer-contacts">
          <li> support@gmail.com</li>
          <li> +7 (999) 999-99-99</li>
          <li> Санкт-Петербург</li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Мы в соцсетях</h4>
        <div class="social-links">
          <a href="#" class="social-link">VK</a>
          <a href="#" class="social-link">Telegram</a>
          <a href="#" class="social-link">YouTube</a>
        </div>
      </div>
    </div>
    
    <div class="footer-bottom">
      <p>©2025 Стрекоза. Все права защищены.</p>
    </div>
  </div>
</footer>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Состояния
const activeFAQ = ref(null)
const submitting = ref(false)
const showSuccess = ref(false)

// Данные формы
const supportForm = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
})

// FAQ данные
const faqs = ref([
  {
    question: 'Как отменить или изменить бронирование?',
    answer: 'Вы можете отменить или изменить бронирование в разделе "Профиль" на сайте. Для сложных случаев свяжитесь с поддержкой.'
  },
  {
    question: 'Сколько времени занимает возврат денег?',
    answer: 'Возврат денежных средств обычно занимает от 3 до 10 рабочих дней в зависимости от вашего банка.'
  },
  {
    question: 'Что делать, если я не получил подтверждение бронирования?',
    answer: 'Проверьте папку "Спам". Если письма нет, напишите нам на support@gmail.com с номером бронирования.'
  },
  {
    question: 'Нужно ли распечатывать посадочный талон?',
    answer: 'Нет, электронный посадочный талон на вашем смартфоне действителен в большинстве аэропортов.'
  },
  {
    question: 'Что входит в тариф "Эконом"?',
    answer: 'Тариф "Эконом" включает: 1 место багажа до 23 кг, 1 место ручной клади до 10 кг, стандартный выбор места.'
  }
])

// Методы
const toggleFAQ = (index) => {
  activeFAQ.value = activeFAQ.value === index ? null : index
}

const submitSupportRequest = async () => {
  try {
    submitting.value = true
    
    // Здесь будет API запрос к вашему бэкенду
    // Пример:
    // const response = await fetch('http://localhost:3000/api/support', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(supportForm.value)
    // })
    
    // Имитация отправки
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    showSuccess.value = true
    supportForm.value = { name: '', email: '', subject: '', message: '' }
    
    // Скрыть уведомление через 5 секунд
    setTimeout(() => {
      showSuccess.value = false
    }, 5000)
    
  } catch (error) {
    console.error('Ошибка отправки:', error)
    alert('Произошла ошибка при отправке. Попробуйте позже.')
  } finally {
    submitting.value = false
  }
}

const isAuthenticated = computed(() => authStore.isAuthenticated)

const logout = () => {
  authStore.logout()
  router.push('/')
}
</script>

<style scoped>

.main-nav {
  padding: 15px 0;
  background: rgba(19, 25, 143, 0.279);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(14, 53, 132, 0.1);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 26px;
  font-weight: bold;
  color: #ffffff;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  
}

.nav-link {
  color: rgb(255, 255, 255);
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.15);
  font-weight: 600;
}

.support-page {
  min-height: 100vh;
  background: #f5f7fa;
}

/* Контейнер поддержки */
.support-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.support-header {
  text-align: center;
  margin-bottom: 50px;
}

.support-header h1 {
  font-size: 36px;
  color: #333;
  margin-bottom: 15px;
}

.support-header p {
  font-size: 18px;
  color: #666;
}

/* Сетка */
.support-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

/* Секция FAQ */
.faq-section {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.08);
}

.faq-section h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.faq-item {
  border: 1px solid #e1e5e9;
  border-radius: 10px;
  overflow: hidden;
}

.faq-question {
  padding: 18px 20px;
  background: #f8f9fa;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s;
}

.faq-question:hover {
  background: #edf2f7;
}

.faq-toggle {
  font-size: 20px;
  color: #667eea;
  font-weight: bold;
}

.faq-answer {
  padding: 20px;
  background: white;
  color: #555;
  line-height: 1.6;
  border-top: 1px solid #e1e5e9;
}

/* Форма обратной связи */
.contact-section {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.08);
}

.contact-section h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.support-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: #555;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.submit-btn {
  padding: 16px;
  background: linear-gradient(135deg, #273fac, #04125f);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 10px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(102, 126, 234, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Информационная секция */
.info-section {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 5px 20px rgba(0,0,0,0.08);
}

.info-section h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 25px;
  margin-bottom: 30px;
}

.contact-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
}

.contact-icon {
  font-size: 24px;
  background: #f0f7ff;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0d2075;
}

.contact-details h4 {
  font-size: 18px;
  color: #333;
  margin-bottom: 5px;
}

.contact-details p {
  color: #666;
  margin-bottom: 3px;
}

.contact-hours {
  font-size: 14px;
  color: #999;
}

.response-time {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
  border-left: 4px solid #071b76;
}

.response-time h4 {
  color: #333;
  margin-bottom: 10px;
}

.response-time p {
  color: #666;
  line-height: 1.6;
}

/* Уведомление */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 20px 25px;
  border-radius: 10px;
  color: white;
  font-weight: 500;
  z-index: 1000;
  animation: slideIn 0.3s ease;
}

.notification.success {
  background: #10b981;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .support-grid {
    grid-template-columns: 1fr;
  }
  
  .support-container {
    padding: 20px 15px;
  }
  
  .support-header h1 {
    font-size: 28px;
  }
  
  .faq-section,
  .contact-section,
  .info-section {
    padding: 20px;
  }
}

.main-nav {
  padding: 20px 0;
 background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-links {
  display: flex;
  gap: 20px;
}

.nav-link {
  color: white;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 20px;
  transition: all 0.3s;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.15);
}

/* Футер */
.site-footer {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  color: #cbd5e1;
  padding: 60px 20px 30px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
  margin-bottom: 40px;
}

.footer-section h4 {
  color: #f8fafc;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  position: relative;
  padding-bottom: 10px;
}

.footer-section h4::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #3b82f6, #1a10ab);
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: bold;
  color: white;
  margin-bottom: 15px;
}

.footer-logo-icon {
  font-size: 28px;
}

.footer-description {
  font-size: 14px;
  line-height: 1.6;
  opacity: 0.8;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-links li {
  margin-bottom: 12px;
}

.footer-link {
  color: #cbd5e1;
  text-decoration: none;
  transition: all 0.3s;
  font-size: 14px;
  opacity: 0.8;
}

.footer-link:hover {
  color: #3b82f6;
  opacity: 1;
  padding-left: 5px;
}

.footer-contacts {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 14px;
}

.footer-contacts li {
  margin-bottom: 12px;
  opacity: 0.8;
  display: flex;
  align-items: center;
  gap: 8px;
}

.social-links {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.social-link {
  background: rgba(255, 255, 255, 0.1);
  color: #cbd5e1;
  padding: 8px 16px;
  border-radius: 20px;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s;
}

.social-link:hover {
  background: #3b82f6;
  color: white;
  transform: translateY(-2px);
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  text-align: center;
  font-size: 14px;
  opacity: 0.7;
}

.footer-legal {
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
}

.footer-legal-link {
  color: #cbd5e1;
  text-decoration: none;
  transition: color 0.3s;
}

.footer-legal-link:hover {
  color: #3b82f6;
}

.footer-separator {
  opacity: 0.3;
}

/* для футера */
@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .footer-bottom {
    flex-direction: column;
    text-align: center;
  }
  
  .footer-legal {
    flex-direction: column;
    gap: 10px;
  }
  
  .footer-separator {
    display: none;
  }
}

@media (max-width: 480px) {
  .site-footer {
    padding: 40px 20px 20px;
  }
  
  .social-links {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>