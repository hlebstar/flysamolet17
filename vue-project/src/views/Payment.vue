
<template>
  <div class="payment-page">
    <nav class="main-nav">
      <div class="nav-container">
        <div class="logo">
          <router-link to="/" class="nav-link">Стрекоза</router-link>
          <span class="logo-icon">✈</span>
        </div>
        <div class="nav-links">
          <router-link to="/flights" class="nav-link">Рейсы</router-link>
          <router-link to="/profile" class="nav-link">Профиль</router-link>
          <span v-if="isAuthenticated" @click="logout" class="nav-link" style="cursor: pointer;">Выйти</span>
        </div>
      </div>
    </nav>

    <!-- Прогресс шагов -->
    <div class="payment-progress">
      <div class="container">
        <div class="progress-steps">
          <div :class="['step', { active: currentStep >= 1 }]">
            <span class="step-number">1</span>
            <span class="step-label">Выбор рейса</span>
          </div>
          <div class="step-line"></div>
          <div :class="['step', { active: currentStep >= 2 }]">
            <span class="step-number">2</span>
            <span class="step-label">Пассажиры</span>
          </div>
          <div class="step-line"></div>
          <div :class="['step', { active: currentStep >= 3 }]">
            <span class="step-number">3</span>
            <span class="step-label">Оплата</span>
          </div>
          <div class="step-line"></div>
          <div :class="['step', { active: currentStep >= 4 }]">
            <span class="step-number">4</span>
            <span class="step-label">Подтверждение</span>
          </div>
        </div>
      </div>
    </div>

    <div class="payment-container">
      <div class="payment-content">
        <!-- Левый блок: форма оплаты -->
        <div class="payment-form-section">
          <!--  Информация о рейсе -->
          <div v-if="currentStep === 1" class="step-section">
            <h2>Информация о рейсе</h2>
            <div class="flight-summary-card">
              <div class="flight-header">
                <div class="airline-info">
                  <div class="airline-name">{{ flightData.airline }}</div>
                  <div class="flight-number">{{ flightData.flight_number }}</div>
                </div>
                <div class="price-info">
                  <div class="price">{{ flightData.price.toLocaleString() }} ₽</div>
                  <div class="price-note">за 1 пассажира</div>
                </div>
              </div>
              
              <div class="route-info">
                <div class="route-segment">
                  <div class="time">{{ formatTime(flightData.departure) }}</div>
                  <div class="date">{{ formatDate(flightData.departure) }}</div>
                  <div class="city">{{ flightData.origin }}</div>
                  <div class="airport">{{ getAirportCode(flightData.origin) }}</div>
                </div>
                
                <div class="route-middle">
                  <div class="duration">{{ flightData.duration }}</div>
                  <div class="line"></div>
                </div>
                
                <div class="route-segment">
                  <div class="time">{{ formatTime(flightData.arrival) }}</div>
                  <div class="date">{{ formatDate(flightData.arrival) }}</div>
                  <div class="city">{{ flightData.destination }}</div>
                  <div class="airport">{{ getAirportCode(flightData.destination) }}</div>
                </div>
              </div>
              
              <div class="flight-details">
                <div class="detail">
                  <span class="label">Тип тарифа:</span>
                  <span class="value">Эконом</span>
                </div>
                <div class="detail">
                  <span class="label">Багаж:</span>
                  <span class="value">23 кг + ручная кладь</span>
                </div>
                <div class="detail">
                  <span class="label">Места:</span>
                  <span class="value">Автоматический выбор</span>
                </div>
              </div>
            </div>
            
            <div class="step-actions">
              <button @click="nextStep" class="btn btn-primary">
                Далее → Пассажиры
              </button>
            </div>
          </div>

          <!-- Данные пассажиров -->
          <div v-if="currentStep === 2" class="step-section">
            <h2>Данные пассажиров</h2>
            
            <div v-for="(passenger, index) in passengers" :key="index" class="passenger-form">
              <h3>Пассажир {{ index + 1 }}</h3>
              
              <div class="form-row">
                <div class="form-group">
                  <label>Имя *</label>
                  <input 
                    type="text" 
                    v-model="passenger.firstName"
                    required
                    placeholder="Имя"
                    :class="{ error: errors[`passenger_${index}_firstName`] }"
                  >
                  <span v-if="errors[`passenger_${index}_firstName`]" class="error-text">
                    {{ errors[`passenger_${index}_firstName`] }}
                  </span>
                </div>
                
                <div class="form-group">
                  <label>Фамилия *</label>
                  <input 
                    type="text" 
                    v-model="passenger.lastName"
                    required
                    placeholder="Фамилия"
                    :class="{ error: errors[`passenger_${index}_lastName`] }"
                  >
                  <span v-if="errors[`passenger_${index}_lastName`]" class="error-text">
                    {{ errors[`passenger_${index}_lastName`] }}
                  </span>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label>Дата рождения *</label>
                  <input 
                    type="date" 
                    v-model="passenger.birthDate"
                    required
                    :class="{ error: errors[`passenger_${index}_birthDate`] }"
                  >
                  <span v-if="errors[`passenger_${index}_birthDate`]" class="error-text">
                    {{ errors[`passenger_${index}_birthDate`] }}
                  </span>
                </div>
                
                <div class="form-group">
                  <label>Пол</label>
                  <select v-model="passenger.gender">
                    <option value="male">Мужской</option>
                    <option value="female">Женский</option>
                  </select>
                </div>
              </div>
              
              <div class="form-group">
                <label>Номер паспорта *</label>
                <input 
                  type="text" 
                  v-model="passenger.passportNumber"
                  required
                  placeholder="1234 567890"
                  :class="{ error: errors[`passenger_${index}_passport`] }"
                >
                <span v-if="errors[`passenger_${index}_passport`]" class="error-text">
                  {{ errors[`passenger_${index}_passport`] }}
                </span>
              </div>
            </div>
            
            <div class="step-actions">
              <button @click="prevStep" class="btn btn-secondary">← Назад</button>
              <button @click="validatePassengers" class="btn btn-primary">
                Далее  >Оплата
              </button>
            </div>
          </div>

          <!-- Шаг 3: Оплата -->
          <div v-if="currentStep === 3" class="step-section">
            <h2>Способ оплаты</h2>
            
            <div class="payment-methods">
              <div 
                v-for="method in paymentMethods" 
                :key="method.id"
                :class="['method-card', { active: paymentMethod === method.id }]"
                @click="paymentMethod = method.id"
              >
                <div class="method-icon">{{ method.icon }}</div>
                <div class="method-info">
                  <div class="method-name">{{ method.name }}</div>
                  <div class="method-description">{{ method.description }}</div>
                </div>
                <div class="method-check">✓</div>
              </div>
            </div>
            
            <!-- Банковская карта -->
            <div v-if="paymentMethod === 'card'" class="card-form">
              <h3>Данные банковской карты</h3>
              
              <div class="form-group">
                <label>Номер карты</label>
                <div class="card-input">
                  <input 
                    type="text" 
                    v-model="cardData.number"
                    placeholder="1234 5678 9012 3456"
                    maxlength="19"
                    @input="formatCardNumber"
                  >
                  
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label>Срок действия</label>
                  <input 
                    type="text" 
                    v-model="cardData.expiry"
                    placeholder="ММ/ГГ"
                    maxlength="5"
                    @input="formatExpiry"
                  >
                </div>
                
                <div class="form-group">
                  <label>CVV/CVC</label>
                  <input 
                    type="password" 
                    v-model="cardData.cvv"
                    placeholder="123"
                    maxlength="3"
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label>Имя держателя карты</label>
                <input 
                  type="text" 
                  v-model="cardData.holder"
                  placeholder="IVAN IVANOV"
                >
              </div>
            </div>
            
            <!-- Сбербанк Онлайн -->
            <div v-if="paymentMethod === 'sber'" class="sber-form">
              <div class="sber-info">
      
                <div class="sber-text">
                  <h4>Сбербанк Онлайн</h4>
                  <p>Вы будете перенаправлены на страницу оплаты Сбербанка</p>
                </div>
              </div>
            </div>
            
            <!-- Яндекс.Деньги -->
            <div v-if="paymentMethod === 'yandex'" class="yandex-form">
              <div class="yandex-info">
  
                <div class="yandex-text">
                  <h4>ЮMoney (Яндекс.Деньги)</h4>
                  <p>Оплата через кошелек ЮMoney</p>
                </div>
              </div>
            </div>
            
            <!-- Контактные данные -->
            <div class="contact-form">
              <h3>Контактные данные</h3>
              
              <div class="form-group">
                <label>Email для отправки билетов *</label>
                <input 
                  type="email" 
                  v-model="contactData.email"
                  required
                  placeholder="your@email.com"
                >
              </div>
              
              <div class="form-group">
                <label>Телефон для связи *</label>
                <input 
                  type="tel" 
                  v-model="contactData.phone"
                  required
                  placeholder="+7 (999) 123-45-67"
                >
              </div>
            </div>
            
            <div class="terms-agreement">
              <label class="checkbox-label">
                <input 
                  type="checkbox" 
                  v-model="agreeTerms"
                  required
                >
                <span>Я согласен с <a href="#">правилами покупки</a> и <a href="#">условиями возврата</a></span>
              </label>
            </div>
            
            <div class="step-actions">
              <button @click="prevStep" class="btn btn-secondary">← Назад</button>
              <button 
                @click="processPayment" 
                class="btn btn-primary"
                :disabled="processingPayment || !agreeTerms"
              >
                <span v-if="processingPayment">Обработка...</span>
                <span v-else>Оплатить {{ totalPrice.toLocaleString() }} ₽</span>
              </button>
            </div>
          </div>

          <!-- Подтверждение -->
          <div v-if="currentStep === 4" class="step-section">
            <div class="success-screen">
              <h2>Оплата успешно завершена!</h2>
              <p class="success-message">
                Ваш билет успешно забронирован. Номер бронирования:
                <strong>{{ bookingNumber }}</strong>
              </p>
              
              <div class="ticket-summary">
                <div class="summary-item">
                  <span class="label">Рейс:</span>
                  <span class="value">{{ flightData.airline }} {{ flightData.flight_number }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Маршрут:</span>
                  <span class="value">{{ flightData.origin }} → {{ flightData.destination }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Дата:</span>
                  <span class="value">{{ formatDate(flightData.departure) }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Пассажиров:</span>
                  <span class="value">{{ passengers.length }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Сумма оплаты:</span>
                  <span class="value">{{ totalPrice.toLocaleString() }} ₽</span>
                </div>
              </div>
              
              <div class="next-steps">
                <h3>Что дальше?</h3>
                <ul>
                  <li> Билет отправлен на email: <strong>{{ contactData.email }}</strong></li>
                  <li>Можете скачать билет в разделе "Профиль"</li>
                  <li> Приходите в аэропорт за 2 часа до вылета</li>
                  <li> Чек об оплате отправлен на вашу почту</li>
                </ul>
              </div>
              
              <div class="success-actions">
                <router-link to="/profile" class="btn btn-secondary">
                  Перейти в профиль
                </router-link>
                <router-link to="/" class="btn btn-outline">
                  На главную
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <!-- Правый блок: сводка заказа -->
        <div class="order-summary-section">
          <div class="order-summary-card">
            <h3>Сводка заказа</h3>
            
            <div class="summary-items">
              <div class="summary-item">
                <span>Рейс:</span>
                <span>{{ flightData.airline }} {{ flightData.flight_number }}</span>
              </div>
              <div class="summary-item">
                <span>Маршрут:</span>
                <span>{{ flightData.origin }} → {{ flightData.destination }}</span>
              </div>
              <div class="summary-item">
                <span>Дата:</span>
                <span>{{ formatDate(flightData.departure) }}</span>
              </div>
              <div class="summary-item">
                <span>Время:</span>
                <span>{{ formatTime(flightData.departure) }} – {{ formatTime(flightData.arrival) }}</span>
              </div>
              <div class="summary-item">
                <span>Пассажиров:</span>
                <span>{{ passengers.length }}</span>
              </div>
              <div class="summary-item">
                <span>Тариф:</span>
                <span>Эконом</span>
              </div>
            </div>
            
            <div class="price-breakdown">
              <h4>Детализация стоимости</h4>
              <div class="price-item">
                <span>Стоимость билетов ({{ passengers.length }} × {{ flightData.price.toLocaleString() }} ₽):</span>
                <span>{{ (flightData.price * passengers.length).toLocaleString() }} ₽</span>
              </div>
              <div class="price-item">
                <span>Таксы и сборы:</span>
                <span>{{ fees.toLocaleString() }} ₽</span>
              </div>
              <div class="price-item">
                <span>Страхование:</span>
                <span>{{ insurance.toLocaleString() }} ₽</span>
              </div>
              <div class="price-item total">
                <span>Итого к оплате:</span>
                <span>{{ totalPrice.toLocaleString() }} ₽</span>
              </div>
            </div>
            
            <div class="summary-help">
              <div class="help-item">
                <span class="text">Возврат возможен за 24 часа до вылета</span>
              </div>
              <div class="help-item">
                <span class="text">Все платежи защищены SSL-шифрованием</span>
              </div>
            </div>
          </div>
        </div>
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

// Проверка авторизации
const isAuthenticated = computed(() => authStore.isAuthenticated)

// Данные рейса из параметров маршрута или store
const flightData = ref({
  id: 1,
  flight_number: 'SU 1441',
  airline: 'Аэрофлот',
  origin: 'Москва ',
  destination: 'Санкт-Петербург ',
  departure: '2024-12-15T08:00:00',
  arrival: '2024-12-15T09:30:00',
  duration: '1ч 30м',
  price: 9000,
  seats: 180,
  available_seats: 45
})

const currentStep = ref(1)

const passengers = ref([
  { firstName: '', lastName: '', birthDate: '', gender: 'male', passportNumber: '' }
])

const paymentMethods = ref([
  { id: 'card', name: 'Банковская карта', icon: '', description: 'Visa, Mastercard, Мир' },
  { id: 'sber', name: 'Сбербанк Онлайн', icon: '', description: 'Онлайн-банк Сбербанка' },
  { id: 'yandex', name: 'ЮMoney', icon: '', description: 'Яндекс.Деньги' }
])

const paymentMethod = ref('card')

const cardData = ref({
  number: '',
  expiry: '',
  cvv: '',
  holder: ''
})

const contactData = ref({
  email: '',
  phone: ''
})

// Согласие с условиями
const agreeTerms = ref(false)
const errors = ref({})
const processingPayment = ref(false)
const bookingNumber = ref('')
const fees = ref(500)
const insurance = ref(200)
const totalPrice = computed(() => {
  return (flightData.value.price * passengers.value.length) + fees.value + insurance.value
})

// Методы
const nextStep = () => {
  if (currentStep.value < 4) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const validatePassengers = () => {
  errors.value = {}
  let isValid = true

  passengers.value.forEach((passenger, index) => {
    if (!passenger.firstName.trim()) {
      errors.value[`passenger_${index}_firstName`] = 'Введите имя'
      isValid = false
    }
    if (!passenger.lastName.trim()) {
      errors.value[`passenger_${index}_lastName`] = 'Введите фамилию'
      isValid = false
    }
    if (!passenger.birthDate) {
      errors.value[`passenger_${index}_birthDate`] = 'Введите дату рождения'
      isValid = false
    }
    if (!passenger.passportNumber.trim()) {
      errors.value[`passenger_${index}_passport`] = 'Введите номер паспорта'
      isValid = false
    }
  })

  if (isValid) {
    nextStep()
  }
}

const formatCardNumber = (event) => {
  let value = event.target.value.replace(/\D/g, '')
  if (value.length > 16) value = value.slice(0, 16)
  
  // Форматирование XXXX XXXX XXXX XXXX
  const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ')
  cardData.value.number = formatted
}

const formatExpiry = (event) => {
  let value = event.target.value.replace(/\D/g, '')
  if (value.length > 4) value = value.slice(0, 4)
  
  if (value.length >= 2) {
    cardData.value.expiry = value.slice(0, 2) + '/' + value.slice(2)
  } else {
    cardData.value.expiry = value
  }
}

const processPayment = async () => {
  try {
    processingPayment.value = true
    
    // Валидация email
    if (!contactData.value.email || !contactData.value.email.includes('@')) {
      alert('Введите корректный email')
      return
    }
    
    // Валидация телефона
    if (!contactData.value.phone) {
      alert('Введите номер телефона')
      return
    }
    
    // Имитация API запроса на оплату
    await new Promise(resolve => setTimeout(resolve, 2000))
    bookingNumber.value = 'BK' + Date.now().toString().slice(-8)

    const bookingData = {
      flight_id: flightData.value.id,
      passengers: passengers.value,
      contact: contactData.value,
      payment_method: paymentMethod.value,
      total_price: totalPrice.value,
      booking_number: bookingNumber.value
    }
    
    // Здесь будет реальный API запрос
    // const response = await fetch('http://localhost:3000/api/bookings/payment', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${authStore.token}`
    //   },
    //   body: JSON.stringify(bookingData)
    // })
    
    console.log('Booking data:', bookingData)

    nextStep()
    
  } catch (error) {
    console.error('Payment error:', error)
    alert('Ошибка при оплате. Попробуйте еще раз.')
  } finally {
    processingPayment.value = false
  }
}

const downloadTicket = () => {
  alert('Функция скачивания билета в PDF')
  // Здесь будет логика генерации PDF
}

const logout = () => {
  authStore.logout()
  router.push('/')
}

// Вспомогательные функции
const formatTime = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleTimeString('ru-RU', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

const getAirportCode = (airportString) => {
  const match = airportString.match(/\(([A-Z]{3})\)/)
  return match ? match[1] : ''
}

// Инициализация
onMounted(() => {
  // Проверка авторизации
  if (!isAuthenticated.value) {
    router.push('/auth?redirect=/payment')
    return
  }
  
  // Загрузка данных рейса из route params или store
  if (route.query.flightId) {
    // Загрузить данные рейса по ID
    // loadFlightData(route.query.flightId)
  }
  
  // Заполнение email пользователя
  if (authStore.userData) {
    contactData.value.email = authStore.userData.email || ''
    contactData.value.phone = authStore.userData.phone || ''
  }
  
  // Восстановление количества пассажиров
  const savedPassengers = localStorage.getItem('passengerCount')
  if (savedPassengers) {
    const count = parseInt(savedPassengers)
    if (count > 1) {
      passengers.value = Array(count).fill().map(() => ({
        firstName: '', lastName: '', birthDate: '', gender: 'male', passportNumber: ''
      }))
    }
  }
})
</script>

<style scoped>
.payment-page {
  min-height: 100vh;
  background: #f5f7fa;
}

/* Прогресс шагов */
.payment-progress {
  background: white;
  padding: 20px 0;
  border-bottom: 1px solid #e1e5e9;
  box-shadow: 0 2px 10px rgba(0,0,0,0.01);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.progress-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 100px;
}

.step-number {
  width: 40px;
  height: 40px;
  background: #e1e5e9;
  color: #666;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 18px;
  transition: all 0.3s;
}

.step.active .step-number {
   background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  color: white;
}

.step-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
  text-align: center;
}

.step-line {
  flex: 1;
  height: 2px;
  background: #e1e5e9;
  margin: 0 10px;
}

/* Основной контейнер */
.payment-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 20px;
}

.payment-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 30px;
}

/* Форма оплаты */
.payment-form-section {
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 5px 25px rgba(0,0,0,0.08);
}

.step-section {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.step-section h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 25px;
  font-weight: 600;
}

/* Сводка рейса */
.flight-summary-card {
  border: 2px solid #f0f2f5;
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 30px;
  background: #fafbfc;
}

.flight-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e1e5e9;
}

.airline-info .airline-name {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.airline-info .flight-number {
  font-size: 14px;
  color: #666;
}

.price-info .price {
  font-size: 28px;
  font-weight: 700;
  color: #667eea;
  line-height: 1;
}

.price-info .price-note {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
  text-align: right;
}

.route-info {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 20px;
  margin-bottom: 25px;
  padding: 20px;
  background: white;
  border-radius: 10px;
  border: 1px solid #e1e5e9;
}

.route-segment {
  text-align: center;
}

.route-segment .time {
  font-size: 22px;
  font-weight: 700;
  color: #333;
  margin-bottom: 5px;
}

.route-segment .date {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.route-segment .city {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 3px;
}

.route-segment .airport {
  font-size: 14px;
  color: #999;
}

.route-middle {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.route-middle .duration {
  font-size: 14px;
  color: #666;
  background: #f8f9fa;
  padding: 6px 12px;
  border-radius: 20px;
  font-weight: 500;
}

.route-middle .line {
  width: 100%;
  height: 2px;
  background: linear-gradient(to right, #e1e5e9, #c1c8d0, #e1e5e9);
}

.flight-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.flight-details .detail {
  text-align: center;
}

.flight-details .label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.flight-details .value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* Форма пассажиров */
.passenger-form {
  background: #f8f9fa;
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid #e1e5e9;
}

.passenger-form h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 600;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 15px;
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
.form-group select {
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 15px;
  background: white;
  transition: all 0.3s;
  width: 100%;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #142b94;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group input.error {
  border-color: #ef4444;
}

.error-text {
  color: #ef4444;
  font-size: 12px;
  margin-top: 4px;
}

/* Методы оплаты */
.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 30px;
}

.method-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border: 2px solid #e1e5e9;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
}

.method-card:hover {
  border-color: #284be8;
  transform: translateY(-2px);
}

.method-card.active {
  border-color: #667eea;
  background: #f0f4ff;
}

.method-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  background: #f8f9fa;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.method-description {
  font-size: 14px;
  color: #666;
}

.method-check {
  color: #0826af;
  font-size: 20px;
  opacity: 0;
  transition: opacity 0.3s;
}

.method-card.active .method-check {
  opacity: 1;
}

/* Форма карты */
.card-form, .contact-form {
  background: #f8f9fa;
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 25px;
  border: 1px solid #e1e5e9;
}

.card-form h3,
.contact-form h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 600;
}

.card-input {
  position: relative;
}

.card-input .card-icons {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 5px;
}

.card-icon {
  font-size: 24px;
}

/* Другие методы оплаты */
.sber-info, .yandex-info {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 25px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 25px;
  border: 1px solid #e1e5e9;
}

.sber-icon, .yandex-icon {
  font-size: 40px;
  width: 70px;
  height: 70px;
  background: #f0f4ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sber-text h4,
.yandex-text h4 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 5px;
}

.sber-text p,
.yandex-text p {
  font-size: 14px;
  color: #666;
}

/* Согласие с условиями */
.terms-agreement {
  margin: 25px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  border: 1px solid #e1e5e9;
}

.checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
  font-size: 14px;
  color: #555;
  line-height: 1.5;
}

.checkbox-label input {
  margin-top: 3px;
}

.checkbox-label a {
  color: #0f2793;
  text-decoration: none;
  font-weight: 500;
}

.checkbox-label a:hover {
  text-decoration: underline;
}

/* Шаги действий */
.step-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 30px;
  padding-top: 25px;
  border-top: 1px solid #e1e5e9;
}

.btn {
  padding: 14px 30px;
  border-radius: 10px;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea, #182da7);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f8f9fa;
  color: #666;
  border: 2px solid #e1e5e9;
}

.btn-secondary:hover {
  background: #e1e5e9;
}

.btn-outline {
  background: transparent;
  color: #667eea;
  border: 2px solid #0c2283;
}

.btn-outline:hover {
  background: #0c2492;
  color: white;
}

/* Экран успеха */
.success-screen {
  text-align: center;
  padding: 40px 20px;
}

.success-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.success-screen h2 {
  color: #10b981;
  margin-bottom: 15px;
}

.success-message {
  font-size: 16px;
  color: #666;
  margin-bottom: 30px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.ticket-summary {
  background: #f0f9ff;
  border-radius: 12px;
  padding: 25px;
  margin: 30px 0;
  border: 1px solid #bae6fd;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #e1e5e9;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-item .label {
  color: #666;
  font-weight: 500;
}

.summary-item .value {
  color: #333;
  font-weight: 600;
}

.next-steps {
  text-align: left;
  max-width: 600px;
  margin: 30px auto;
  padding: 25px;
  background: #f8f9fa;
  border-radius: 12px;
}

.next-steps h3 {
  text-align: center;
  margin-bottom: 20px;
  color: #333;
}

.next-steps ul {
  list-style: none;
  padding: 0;
}

.next-steps li {
  padding: 10px 0;
  color: #555;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.success-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 30px;
}

/* Сводка заказа */
.order-summary-section {
  position: sticky;
  top: 20px;
  height: fit-content;
}

.order-summary-card {
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 5px 25px rgba(0,0,0,0.08);
  border: 2px solid #f0f2f5;
}

.order-summary-card h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 25px;
  font-weight: 600;
  text-align: center;
}

.summary-items {
  margin-bottom: 25px;
  padding-bottom: 25px;
  border-bottom: 1px solid #e1e5e9;
}

.summary-items .summary-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 14px;
}

.summary-items .summary-item span:first-child {
  color: #666;
}

.summary-items .summary-item span:last-child {
  color: #333;
  font-weight: 500;
  text-align: right;
}

.price-breakdown {
  margin-bottom: 25px;
}

.price-breakdown h4 {
  font-size: 16px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 600;
}

.price-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #e1e5e9;
  font-size: 14px;
}

.price-item.total {
  border-top: 2px solid #e1e5e9;
  border-bottom: none;
  margin-top: 15px;
  padding-top: 20px;
  font-size: 18px;
  font-weight: 700;
  color: #667eea;
}

.summary-help {
  margin-top: 25px;
  padding-top: 25px;
  border-top: 1px solid #e1e5e9;
}

.help-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 15px;
  font-size: 13px;
  color: #666;
}

.help-item .icon {
  font-size: 16px;
  margin-top: 2px;
}

/* Навигация (используйте ваши стили из других компонентов) */
.main-nav {
  padding: 15px 0;
  background: rgba(19, 25, 143, 0.279);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(14, 53, 132, 0.1);
   background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);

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

/* Адаптивность */
@media (max-width: 1024px) {
  .payment-content {
    grid-template-columns: 1fr;
  }
  
  .order-summary-section {
    position: static;
  }
}

@media (max-width: 768px) {
  .progress-steps {
    flex-wrap: wrap;
  }
  
  .step {
    min-width: 80px;
  }
  
  .route-info {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .route-middle {
    order: 2;
  }
  
  .flight-details {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .step-actions {
    flex-direction: column;
    gap: 15px;
  }
  
  .btn {
    width: 100%;
  }
  
  .success-actions {
    flex-direction: column;
  }
  
  .success-actions .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .payment-form-section,
  .order-summary-card {
    padding: 20px;
  }
  
  .nav-container {
    padding: 0 20px;
  }
  
  .container {
    padding: 0 15px;
  }
  
  .flight-summary-card {
    padding: 20px;
  }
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
  color: #104396;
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