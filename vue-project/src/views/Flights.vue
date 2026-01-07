<template>
  <div class="flights-page">
    <!-- Шапка с поиском -->
    <div class="search-header">
      <nav class="main-nav">
        <div class="nav-container">
          <div class="logo">
            <router-link to="/" class="nav-link">Стрекоза</router-link>
            <span class="logo-icon">✈</span>
          </div>
          <div class="nav-links">
            <router-link to="/payment" class="nav-link">Покупка</router-link>
            <router-link to="/flights" class="nav-link">Рейсы</router-link>
            <router-link to="/profile" class="nav-link">Профиль</router-link>
            <router-link to="/support" class="nav-link">Поддержка</router-link>
            <router-link v-if="!isAuthenticated" to="/auth" class="nav-link">Войти</router-link>
            <span v-else @click="logout" class="nav-link" style="cursor: pointer;">Выйти</span>
          </div>
        </div>
      </nav>
      <div class="container">
        <div class="search-card">
          <div class="search-form">
            <div class="search-row">
              <div class="search-field">
                <label>Откуда</label>
                <div class="input-with-icon">
                  <input 
                    type="text" 
                    v-model="searchParams.from"
                    placeholder="Город"
                    @input="searchFlights"
                  >
                </div>
              </div>

              <div class="search-field">
                <label>Куда</label>
                <div class="input-with-icon">
                  <input 
                    type="text" 
                    v-model="searchParams.to"
                    placeholder="Город или аэропорт"
                    @input="searchFlights"
                  >
                </div>
              </div>
              
              <div class="search-field">
                <label>Туда</label>
                <div class="input-with-icon">
                  <input 
                    type="date" 
                    v-model="searchParams.departureDate"
                    @change="searchFlights"
                  >
                </div>
              </div>
              
              <div class="search-field">
                <label>Обратно</label>
                <div class="input-with-icon">
                  <input 
                    type="date" 
                    v-model="searchParams.returnDate"
                    @change="searchFlights"
                  >
                </div>
              </div>
              
              <div class="search-field">
                <label>Пассажиры</label>
                <div class="input-with-icon">
                  <input 
                    type="text" 
                    v-model="passengersText"
                    readonly
                    @click="showPassengerModal = true"
                  >
                </div>
              </div>
              
              <div class="search-actions">
                <button class="search-btn" @click="searchFlights">
                  Найти билеты
                </button>
              </div>
            </div>
            
            <!--  фильтры -->
            <div class="advanced-filters">
              <div class="filter-tags">
                <button 
                  v-for="filter in airlineFilters" 
                  :key="filter.value"
                  @click="toggleAirlineFilter(filter.value)"
                  :class="['filter-tag', { active: activeAirlines.includes(filter.value) }]"
                >
                  {{ filter.label }}
                </button>
              </div>
              
              <div class="price-range">
                <label>Цена: до {{ maxPrice.toLocaleString() }} ₽</label>
                <input 
                  type="range" 
                  v-model="maxPrice"
                  min="1000"
                  max="50000"
                  step="1000"
                  @input="searchFlights"
                  class="price-slider"
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="container main-content">
      <!-- Фильтры и сортировка -->
      <div class="filters-bar">
        <div class="sorting">
          <span class="sort-label">Сортировать:</span>
          <button 
            v-for="sortOption in sortOptions" 
            :key="sortOption.value"
            @click="sortBy = sortOption.value"
            :class="['sort-btn', { active: sortBy === sortOption.value }]"
          >
            {{ sortOption.label }}
          </button>
        </div>
        
        <div class="results-count">
          Найдено: <strong>{{ filteredFlights.length }}</strong> рейсов
        </div>
      </div>

      <!-- Карточчка рейсов -->
      <div class="flights-grid">
        <div 
          v-for="flight in paginatedFlights" 
          :key="flight.id"
          class="flight-card">
          <!-- Авиакомпания и цена -->
          <div class="flight-header">
            <div class="airline-info">
              <div class="airline-logo">
                <span class="logo">{{ getAirlineLogo(flight.airline) }}</span>
              </div>
              <div class="airline-details">
                <div class="airline-name">{{ flight.airline }}</div>
                <div class="flight-number">{{ flight.flight_number }}</div>
              </div>
            </div>
            
            <div class="price-section">
              <div class="price">{{ flight.price.toLocaleString() }} ₽</div>
              <div class="price-note">за 1 пассажира</div>
            </div>
          </div>

          <!-- Маршрут и время -->
          <div class="flight-route">
            <div class="route-segment departure">
              <div class="time">{{ formatTime(flight.departure) }}</div>
              <div class="date">{{ formatDate(flight.departure) }}</div>
              <div class="city">{{ flight.origin }}</div>
              <div class="airport">{{ getAirportCode(flight.origin) }}</div>
            </div>
            
            <div class="route-middle">
              <div class="duration">
                {{ flight.duration }}
              </div>
              <div class="stops">
                <span class="stop-dot"></span>
                <div class="stop-line"></div>
                <span class="stop-dot"></span>
              </div>
              <div class="flight-type">Прямой рейс</div>
            </div>
            
            <div class="route-segment arrival">
              <div class="time">{{ formatTime(flight.arrival) }}</div>
              <div class="date">{{ formatDate(flight.arrival) }}</div>
              <div class="city">{{ flight.destination }}</div>
              <div class="airport">{{ getAirportCode(flight.destination) }}</div>
            </div>
          </div>

          <!-- Детали рейса -->
          <div class="flight-details">
            <div class="detail-item">
              <span class="label">Тип:</span>
              <span class="value">Эконом</span>
            </div>
            <div class="detail-item">
              <span class="label">Багаж:</span>
              <span class="value">23 кг</span>
            </div>
            <div class="detail-item">
              <span class="label">Вылет:</span>
              <span class="value">{{ formatTime(flight.departure) }}</span>
            </div>
          </div>

          <div class="flight-actions">
            <button 
              class="details-btn"
              @click="showFlightDetails(flight)">
              Подробнее о тарифе
            </button>
            
            <button 
              class="book-btn"
              @click="startBooking(flight)"
              :disabled="!isAuthenticated || flight.available_seats <= 0"
            >
              {{ flight.available_seats > 0 ? 'Выбрать' : 'Нет мест' }}
            </button>
          </div>
          
          <!-- Срочное сообщение -->
          <div v-if="flight.available_seats < 10" class="urgency-message">
            Осталось всего {{ flight.available_seats }} мест по этой цене!
          </div>
        </div>
      </div>

      <div v-if="totalPages > 1" class="pagination">
        <button 
          v-for="page in visiblePages" 
          :key="page"
          @click="goToPage(page)"
          :class="['page-btn', { active: currentPage === page }]"
        >
          {{ page }}
        </button>
      </div>
    </div>

    <!-- Модалка выбора пассажиров -->
    <div v-if="showPassengerModal" class="modal-overlay" @click.self="showPassengerModal = false">
      <div class="modal passenger-modal">
        <div class="modal-header">
          <h3>Пассажиры</h3>
          <button @click="showPassengerModal = false" class="close-btn">×</button>
        </div>
        
        <div class="modal-content">
          <div class="passenger-type">
            <div class="type-label">
              <span>Взрослые</span>
              <span class="age-note">от 12 лет</span>
            </div>
            <div class="counter">
              <button @click="decrementAdults">−</button>
              <span>{{ passengers.adults }}</span>
              <button @click="incrementAdults">+</button>
            </div>
          </div>
          
          <div class="passenger-type">
            <div class="type-label">
              <span>Дети</span>
              <span class="age-note">2-11 лет</span>
            </div>
            <div class="counter">
              <button @click="decrementChildren">−</button>
              <span>{{ passengers.children }}</span>
              <button @click="incrementChildren">+</button>
            </div>
          </div>
          
          <div class="passenger-type">
            <div class="type-label">
              <span>Младенцы</span>
              <span class="age-note">до 2 лет</span>
            </div>
            <div class="counter">
              <button @click="decrementInfants">−</button>
              <span>{{ passengers.infants }}</span>
              <button @click="incrementInfants">+</button>
            </div>
          </div>
          
          <div class="modal-actions">
            <button @click="applyPassengers" class="btn btn-primary">
              Применить
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Модалка деталей рейса -->
    <div v-if="selectedFlight" class="modal-overlay" @click.self="selectedFlight = null">
      <div class="modal flight-details-modal">
        <div class="modal-header">
          <h3>Детали рейса {{ selectedFlight.flight_number }}</h3>
          <button @click="selectedFlight = null" class="close-btn">×</button>
        </div>
        
        <div class="modal-content">
          <div class="details-grid">
  
            <div class="detail-section">
              <h4>Информация о рейсе</h4>
              <div class="detail-row">
                <span class="label">Авиакомпания:</span>
                <span class="value">{{ selectedFlight.airline }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Номер рейса:</span>
                <span class="value">{{ selectedFlight.flight_number }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Самолет:</span>
                <span class="value">Airbus A320</span>
              </div>
            </div>
           
            <div class="detail-section">
              <h4>Вылет</h4>
              <div class="detail-row">
                <span class="label">Дата:</span>
                <span class="value">{{ formatDate(selectedFlight.departure) }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Время:</span>
                <span class="value">{{ formatTime(selectedFlight.departure) }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Аэропорт:</span>
                <span class="value">{{ selectedFlight.origin }}</span>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>Прилет</h4>
              <div class="detail-row">
                <span class="label">Дата:</span>
                <span class="value">{{ formatDate(selectedFlight.arrival) }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Время:</span>
                <span class="value">{{ formatTime(selectedFlight.arrival) }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Аэропорт:</span>
                <span class="value">{{ selectedFlight.destination }}</span>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>Тариф "Эконом" включает:</h4>
              <ul class="inclusions">
                <li>Ручная кладь: 1 место до 10 кг</li>
                <li>Багаж: 1 место до 23 кг</li>
                <li>Выбор места за доплату</li>
                <li>Питание в полете</li>
              </ul>
            </div>
          </div>
          
          <div class="modal-actions">
            <button @click="startBooking(selectedFlight)" class="btn btn-primary">
              Выбрать этот рейс
            </button>
            <button @click="selectedFlight = null" class="btn btn-secondary">
              Закрыть
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно бронирования -->
<div v-if="showBookingModal && bookingFlight" class="modal-overlay" @click.self="showBookingModal = false">
  <div class="modal booking-modal">
    <div class="modal-header">
      <h3>Бронирование рейса</h3>
      <button @click="showBookingModal = false" class="close-btn">×</button>
    </div>
    
    <div class="modal-content">
      <!-- Информация о рейсе -->
      <div class="booking-flight-info">
        <div class="flight-summary">
          <div class="route">
            <span>{{ bookingFlight.origin }}</span>
            <span class="arrow">→</span>
            <span>{{ bookingFlight.destination }}</span>
          </div>
          <div class="details">
            <span>{{ bookingFlight.airline }} {{ bookingFlight.flight_number }}</span>
            <span>{{ formatDate(bookingFlight.departure) }}</span>
            <span>{{ formatTime(bookingFlight.departure) }}</span>
          </div>
        </div>
        <div class="flight-price">
          {{ bookingFlight.price.toLocaleString() }} ₽
        </div>
      </div>

      <!-- Форма бронирования -->
      <div class="booking-form">
        <div class="form-section">
          <h4>Данные пассажиров ({{ totalPassengers }})</h4>
          <div v-for="(passenger, index) in bookingData.passengers" :key="index" class="passenger-form">
            <h5>Пассажир {{ index + 1 }}</h5>
            <div class="form-row">
              <div class="form-group">
                <label>Имя</label>
                <input 
                  v-model="passenger.firstName" 
                  type="text" 
                  placeholder="Введите имя"
                  required>
              </div>
              <div class="form-group">
                <label>Фамилия</label>
                <input 
                  v-model="passenger.lastName" 
                  type="text" 
                  placeholder="Введите фамилию"
                  required
                >
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Дата рождения</label>
                <input 
                  v-model="passenger.birthDate" 
                  type="date" 
                  required
                >
              </div>
              <div class="form-group">
                <label>Номер паспорта</label>
                <input 
                  v-model="passenger.passportNumber" 
                  type="text" 
                  placeholder="Введите номер паспорта"
                  required>
              </div>
            </div>
          </div>
        </div>

        <!-- Контактные данные -->
        <div class="form-section">
          <h4>Контактные данные</h4>
          <div class="form-row">
            <div class="form-group">
              <label>Email для получения билетов</label>
              <input 
                v-model="bookingData.contactEmail" 
                type="email" 
                placeholder="your@email.com"
                required
              >
            </div>
            <div class="form-group">
              <label>Телефон</label>
              <input 
                v-model="bookingData.contactPhone" 
                type="tel" 
                placeholder="+7 (999) 999-99-99"
                required
              >
            </div>
          </div>
        </div>

        <!-- Итоговая стоимость -->
        <div class="form-section">
          <div class="price-summary">
            <div class="price-row">
              <span>Стоимость билетов ({{ totalPassengers }} × {{ bookingFlight.price.toLocaleString() }} ₽)</span>
              <span>{{ (bookingFlight.price * totalPassengers).toLocaleString() }} ₽</span>
            </div>
            <div class="price-row">
              <span>Сборы</span>
              <span>500 ₽</span>
            </div>
            <div class="price-row total">
              <span>Итого к оплате</span>
              <span>{{ totalPrice.toLocaleString() }} ₽</span>
            </div>
          </div>
        </div>

        <!-- Кнопки действий -->
        <div class="booking-actions">
          <button 
            @click="submitBooking" 
            class="btn btn-primary"
            :disabled="bookingInProgress">
            {{ bookingInProgress ? 'Обработка...' : 'Оплатить и забронировать' }}
          </button>
          <button 
            @click="showBookingModal = false" 
            class="btn btn-secondary">Отмена
          </button>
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
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Состояния
const flights = ref([])
const loading = ref(false)
const selectedFlight = ref(null)
const bookingFlight = ref(null)
const bookingInProgress = ref(false)
const showPassengerModal = ref(false)
const showBookingModal = ref(false)

// Данные бронирования
const bookingData = ref({
  passengers: [],
  contactEmail: '',
  contactPhone: ''
})

// Параметры поиска
const searchParams = ref({
  from: '',
  to: '',
  departureDate: '',
  returnDate: ''
})

// Пассажиры
const passengers = ref({
  adults: 1,
  children: 0,
  infants: 0
})

const passengersText = computed(() => {
  const parts = []
  if (passengers.value.adults > 0) parts.push(`${passengers.value.adults} взр.`)
  if (passengers.value.children > 0) parts.push(`${passengers.value.children} дет.`)
  if (passengers.value.infants > 0) parts.push(`${passengers.value.infants} млад.`)
  return parts.join(', ') || '1 взр.'
})

// Фильтры
const airlineFilters = [
  { label: 'Аэрофлот', value: 'Аэрофлот' },
  { label: 'S7 Airlines', value: 'S7 Airlines' },
  { label: 'Уральские авиалинии', value: 'Уральские авиалинии' },
  { label: 'Победа', value: 'Победа' }
]

const activeAirlines = ref([])
const maxPrice = ref(50000)

// Сортировка
const sortOptions = [
  { label: 'По цене', value: 'price' },
  { label: 'По времени вылета', value: 'time' },
  { label: 'По длительности', value: 'duration' }
]

const sortBy = ref('price')

// Пагинация
const currentPage = ref(1)
const itemsPerPage = 10

// ============ ИСПРАВЛЕННЫЙ КОД ============

// ВАЖНО: Метод getMockFlights должен быть определен ДО loadFlights
const getMockFlights = () => {
  console.log('Создаем моковые данные рейсов...')
  
  const mockFlights = []
  const airlines = ['Аэрофлот', 'S7 Airlines', 'Уральские авиалинии', 'Победа', 'Turkish Airlines', 'Emirates']
  const origins = ['Москва (SVO)', 'Москва (DME)', 'Москва (VKO)', 'Санкт-Петербург (LED)', 'Екатеринбург (SVX)']
  const destinations = ['Стамбул (IST)', 'Дубай (DXB)', 'Сочи (AER)', 'Казань (KZN)', 'Минск (MSQ)']
  
  for (let i = 1; i <= 20; i++) {
    const airline = airlines[Math.floor(Math.random() * airlines.length)]
    const origin = origins[Math.floor(Math.random() * origins.length)]
    const destination = destinations[Math.floor(Math.random() * destinations.length)]
    
    mockFlights.push({
      id: i,
      flight_number: `${airline.substring(0, 2).toUpperCase()} ${1000 + i}`,
      airline,
      origin,
      destination,
      departure: `2024-12-${15 + Math.floor(i/3)}T${6 + Math.floor(Math.random() * 12)}:${['00', '30'][Math.floor(Math.random() * 2)]}:00`,
      arrival: `2024-12-${15 + Math.floor(i/3)}T${12 + Math.floor(Math.random() * 12)}:${['00', '30'][Math.floor(Math.random() * 2)]}:00`,
      duration: `${Math.floor(Math.random() * 3) + 1}ч ${['00', '30', '45'][Math.floor(Math.random() * 3)]}м`,
      price: Math.floor(Math.random() * 20000) + 5000,
      seats: 180,
      booked_seats: Array(Math.floor(Math.random() * 50)).fill().map((_, j) => `${Math.floor(Math.random() * 30) + 1}${String.fromCharCode(65 + Math.floor(Math.random() * 6))}`),
      status: 'scheduled'
    })
  }
  
  const result = mockFlights.map(flight => ({
    ...flight,
    available_seats: flight.seats - flight.booked_seats.length
  }))
  
  console.log('Создано моковых рейсов:', result.length)
  return result
}

// Загрузка рейсов - УПРОЩЕННАЯ ВЕРСИЯ
const loadFlights = async () => {
  try {
    loading.value = true
    console.log('Начинаем загрузку рейсов...')
    
    // Сначала пробуем загрузить с API
    const apiUrl = 'http://localhost:3000/api/flights'
    console.log('Пробуем API:', apiUrl)
    
    const response = await fetch(apiUrl)
    
    if (response.ok) {
      // Проверяем что это JSON
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json()
        console.log('Данные получены с API, рейсов:', data.length)
        
        flights.value = data.map(flight => ({
          ...flight,
          available_seats: flight.seats - (flight.booked_seats?.length || 0)
        }))
      } else {
        // Не JSON, используем моковые данные
        console.warn('API вернул не JSON, используем моковые данные')
        flights.value = getMockFlights()
      }
    } else {
      // API недоступен, используем моковые данные
      console.warn(`API недоступен (статус ${response.status}), используем моковые данные`)
      flights.value = getMockFlights()
    }
    
  } catch (error) {
    console.error('Ошибка при загрузке рейсов:', error)
    console.log('Используем моковые данные из-за ошибки')
    // ТЕПЕРЬ getMockFlights точно определен!
    flights.value = getMockFlights()
  } finally {
    loading.value = false
  }
}

// Альтернативный вариант - всегда использовать моковые данные
/*
const loadFlights = async () => {
  loading.value = true
  console.log('Загружаем моковые данные...')
  
  // Имитация загрузки
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Всегда используем моковые данные
  flights.value = getMockFlights()
  
  loading.value = false
}
*/

// ============ КОНЕЦ ИСПРАВЛЕНИЙ ============

// Фильтрация и сортировка
const filteredFlights = computed(() => {
  let result = flights.value
  
  // Фильтр по авиакомпании
  if (activeAirlines.value.length > 0) {
    result = result.filter(f => activeAirlines.value.includes(f.airline))
  }
  
  // Фильтр по цене
  result = result.filter(f => f.price <= maxPrice.value)
  
  // Фильтр по направлению
  if (searchParams.value.from) {
    result = result.filter(f => 
      f.origin.toLowerCase().includes(searchParams.value.from.toLowerCase())
    )
  }
  
  if (searchParams.value.to) {
    result = result.filter(f => 
      f.destination.toLowerCase().includes(searchParams.value.to.toLowerCase())
    )
  }
  
  // Сортировка
  result = [...result].sort((a, b) => {
    switch (sortBy.value) {
      case 'price':
        return a.price - b.price
      case 'time':
        return new Date(a.departure) - new Date(b.departure)
      case 'duration':
        return parseDuration(a.duration) - parseDuration(b.duration)
      default:
        return a.price - b.price
    }
  })
  
  return result
})

const paginatedFlights = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredFlights.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => {
  return Math.ceil(filteredFlights.value.length / itemsPerPage)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Вычисляемые свойства для бронирования
const totalPassengers = computed(() => passengers.value.adults + passengers.value.children)
const totalPrice = computed(() => {
  if (!bookingFlight.value) return 0
  const basePrice = bookingFlight.value.price * totalPassengers.value
  return basePrice + 500 // + сборы
})

// Поиск рейсов
const searchFlights = () => {
  currentPage.value = 1
}

// Пассажиры
const incrementAdults = () => {
  if (passengers.value.adults < 9) passengers.value.adults++
}

const decrementAdults = () => {
  if (passengers.value.adults > 1) passengers.value.adults--
}

const incrementChildren = () => {
  if (passengers.value.children < 5) passengers.value.children++
}

const decrementChildren = () => {
  if (passengers.value.children > 0) passengers.value.children--
}

const incrementInfants = () => {
  if (passengers.value.infants < 2) passengers.value.infants++
}

const decrementInfants = () => {
  if (passengers.value.infants > 0) passengers.value.infants--
}

const applyPassengers = () => {
  showPassengerModal.value = false
}

// Фильтры авиакомпаний
const toggleAirlineFilter = (airline) => {
  const index = activeAirlines.value.indexOf(airline)
  if (index === -1) {
    activeAirlines.value.push(airline)
  } else {
    activeAirlines.value.splice(index, 1)
  }
  searchFlights()
}

// Бронирование
const startBooking = (flight) => {
  if (!authStore.isAuthenticated) {
    alert('Для бронирования необходимо войти в систему')
    router.push('/auth')
    return
  }
  
  if (flight.available_seats <= 0) {
    alert('Извините, на этот рейс нет свободных мест')
    return
  }
  
  bookingFlight.value = flight
  showBookingModal.value = true
  
  // Инициализируем данные пассажиров
  const totalPassengersCount = totalPassengers.value
  bookingData.value.passengers = Array(totalPassengersCount).fill().map((_, index) => ({
    firstName: '',
    lastName: '',
    birthDate: '',
    passportNumber: '',
    index: index + 1
  }))
 
  if (authStore.userData) {
    bookingData.value.contactEmail = authStore.userData.email || ''
    bookingData.value.contactPhone = authStore.userData.phone || ''
  }
}

const submitBooking = async () => {
  try {
    bookingInProgress.value = true

    for (const passenger of bookingData.value.passengers) {
      if (!passenger.firstName || !passenger.lastName || !passenger.birthDate || !passenger.passportNumber) {
        alert('Заполните все данные пассажиров')
        return
      }
    }
    
    if (!bookingData.value.contactEmail || !bookingData.value.contactPhone) {
      alert('Заполните контактные данные')
      return
    }

    const bookingPayload = {
      flight_id: bookingFlight.value.id,
      passengers: bookingData.value.passengers.map(p => ({
        firstName: p.firstName,
        lastName: p.lastName,
        birthDate: p.birthDate,
        passportNumber: p.passportNumber
      })),
      contact: {
        email: bookingData.value.contactEmail,
        phone: bookingData.value.contactPhone
      },
      payment_method: 'card',
      total_price: totalPrice.value
    }
    
    console.log('Отправка бронирования:', bookingPayload)
    
    const response = await fetch('http://localhost:3000/api/payment/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`
      },
      body: JSON.stringify(bookingPayload)
    })
    
    const result = await response.json()
    
    if (!response.ok) {
      throw new Error(result.message || 'Ошибка при бронировании')
    }
    
    if (result.success) {
      alert(`Бронирование успешно создано!\nНомер брони: ${result.booking.booking_number}\nСумма: ${result.booking.total_price} ₽`)
      
      // Обновляем доступные места
      const flightIndex = flights.value.findIndex(f => f.id === bookingFlight.value.id)
      if (flightIndex !== -1) {
        flights.value[flightIndex].available_seats -= totalPassengers.value
      }
      
      // Закрываем модалку
      showBookingModal.value = false
      bookingFlight.value = null
      bookingData.value = {
        passengers: [],
        contactEmail: '',
        contactPhone: ''
      }
      
      // Перенаправляем в профиль
      router.push('/profile')
    } else {
      throw new Error(result.message || 'Ошибка при бронировании')
    }
    
  } catch (error) {
    console.error('Ошибка бронирования:', error)
    alert('Ошибка при бронировании: ' + error.message)
  } finally {
    bookingInProgress.value = false
  }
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
    month: '2-digit',
    year: 'numeric'
  })
}

const getAirlineLogo = (airline) => {
  const logos = {
    'Аэрофлот': '',
    'S7 Airlines': '',
    'Уральские авиалинии': '',
    'Победа': '',
    'Turkish Airlines': '🇹🇷',
    'Emirates': '🇦🇪'
  }
  return logos[airline] || ''
}

const getAirportCode = (airportString) => {
  const match = airportString.match(/\(([A-Z]{3})\)/)
  return match ? match[1] : ''
}

const parseDuration = (duration) => {
  const match = duration.match(/(\d+)ч\s*(\d+)м/)
  if (match) {
    return parseInt(match[1]) * 60 + parseInt(match[2] || 0)
  }
  return 0
}

const goToPage = (page) => {
  currentPage.value = page
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const showFlightDetails = (flight) => {
  selectedFlight.value = flight
}

// Вычисляемые свойства
const isAuthenticated = computed(() => authStore.isAuthenticated)

const logout = () => {
  authStore.logout()
  router.push('/')
}

onMounted(() => {
  console.log('Компонент Flights смонтирован')
  loadFlights()
  
  // Устанавливаем даты по умолчанию
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  searchParams.value.departureDate = today.toISOString().split('T')[0]
  searchParams.value.returnDate = tomorrow.toISOString().split('T')[0]
  
  console.log('Даты установлены:', searchParams.value.departureDate, searchParams.value.returnDate)
})
</script>

<style scoped>
.flights-page {
  min-height: 100vh;
  background: #f5f7fa;
}

/* Шапка поиска */
.search-header {
  background: 
    url('https://images.wallpaperscraft.com/image/single/sky_clouds_overcast_117621_2048x1152.jpg')
    center/cover no-repeat,
    linear-gradient(135deg, rgba(11, 32, 130, 0.85) 0%, rgba(25, 126, 209, 0.8) 100%);
  padding: 0;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  position: relative;
}

/* Затемнение фона для лучшей читаемости */
.search-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 50px 20px;
}

.search-card {
  background: white;
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
}

.search-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr 1fr 1fr auto;
  gap: 15px;
  align-items: end;
}

.search-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-field label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-icon .icon {
  position: absolute;
  left: 12px;
  color: #999;
  font-size: 18px;
}

.input-with-icon input {
  width: 100%;
  padding: 14px 16px 14px 40px;
  border: 2px solid #e1e5e9;
  border-radius: 10px;
  font-size: 16px;
  background: white;
  transition: all 0.3s;
}

.input-with-icon input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.swap-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #e1e5e9;
  background: white;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s;
  align-self: center;
}

.swap-btn:hover {
  border-color: #667eea;
  background: #f8f9fa;
}

.search-actions {
  display: flex;
  align-items: end;
}

.search-btn {
  padding: 16px 30px;
  background: linear-gradient(135deg, #182d86, #1734c3);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
}

/* Расширенные фильтры */
.advanced-filters {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.filter-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-tag {
  padding: 8px 16px;
  background: #f8f9fa;
  border: 2px solid #e1e5e9;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.filter-tag:hover {
  border-color: #667eea;
}

.filter-tag.active {
  background: #0f2480;
  color: white;
  border-color: #667eea;
}

.price-range {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 300px;
}

.price-range label {
  font-size: 14px;
  color: #666;
}

.price-slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #e1e5e9;
  outline: none;
}

.price-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #0f2171;
  cursor: pointer;
}

/* Основной контент */
.main-content {
  padding: 40px 0;
}

.filters-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.sorting {
  display: flex;
  align-items: center;
  gap: 15px;
}

.sort-label {
  color: #666;
  font-size: 14px;
}

.sort-btn {
  padding: 8px 16px;
  background: #f8f9fa;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.sort-btn:hover {
  border-color: #0d2077;
}

.sort-btn.active {
  background: #0f449a;
  color: white;
}

.results-count {
  font-size: 15px;
  color: #333;
}

/* Сетка рейсов */
.flights-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;
}

/* Карточка рейса */
.flight-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 5px 25px rgba(0,0,0,0.08);
  border: 1px solid #e1e5e9;
  transition: all 0.3s;
  position: relative;
  margin-bottom: 15px;
}

.flight-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 15px 35px rgba(0,0,0,0.1);
}

.flight-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f8f9fa;
}

.airline-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.airline-logo .logo {
  font-size: 32px;
}

.airline-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.airline-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.flight-number {
  font-size: 14px;
  color: #666;
}

.price-section {
  text-align: right;
}

.price-section .price {
  font-size: 32px;
  font-weight: 700;
  color: #051f91;
  line-height: 1;
}

.price-section .price-note {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
}

/* Маршрут */
.flight-route {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 20px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 12px;
}

.route-segment {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.route-segment .time {
  font-size: 22px;
  font-weight: 500;
  color: #333;
}

.route-segment .date {
  font-size: 14px;
  color: #666;
}

.route-segment .city {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.route-segment .airport {
  font-size: 12px;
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
  background: white;
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  gap: 6px;
}

.stops {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stop-dot {
  width: 8px;
  height: 8px;
  background: #667eea;
  border-radius: 50%;
  position: relative;
  z-index: 2;
}

.stop-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: #e1e5e9;
  z-index: 1;
}

.flight-type {
  font-size: 12px;
  color: #999;
}

/* Детали рейса */
.flight-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  margin-bottom: 25px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.detail-item .icon {
  color: #162d97;
}

.detail-item .label {
  color: #666;
}

.detail-item .value {
  color: #333;
  font-weight: 500;
}

/* Действия */
.flight-actions {
  display: flex;
  gap: 15px;
}

.details-btn {
  flex: 1;
  padding: 14px;
  background: #f8f9fa;
  border: 2px solid #e1e5e9;
  border-radius: 10px;
  color: #666;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.details-btn:hover {
  border-color: #1b339e;
  color: #193199;
}

.book-btn {
  flex: 1;
  padding: 14px;
  background: linear-gradient(135deg, #667eea, #182da7);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 16px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.3s;
}

.book-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(102, 126, 234, 0.3);
}

.book-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.urgency-message {
  margin-top: 15px;
  padding: 10px 15px;
  background: #fff3cd;
  border: 1px solid #ffecb5;
  border-radius: 8px;
  color: #041e85;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

/* Пагинация */
.pagination {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 40px;
}

.page-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: white;
  border: 2px solid #e1e5e9;
  color: #666;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.page-btn:hover {
  border-color: #0a228b;
}

.page-btn.active {
  background: #0b2595;
  color: white;
  border-color: #667eea;
}

.logo-icon{
  color: #ffffff;
}

/* Модальные окна */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 20px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: modalSlideUp 0.3s ease;
}

@keyframes modalSlideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25px 30px;
  border-bottom: 2px solid #f8f9fa;
}

.modal-header h3 {
  font-size: 24px;
  color: #333;
  font-weight: 600;
}

.close-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: #f8f9fa;
  font-size: 24px;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #e1e5e9;
}

.modal-content {
  padding: 30px;
}

/* Модалка пассажиров */
.passenger-modal .passenger-type {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e1e5e9;
}

.passenger-type .type-label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.type-label span:first-child {
  font-weight: 500;
  color: #333;
}

.type-label .age-note {
  font-size: 14px;
  color: #999;
}

.passenger-type .counter {
  display: flex;
  align-items: center;
  gap: 15px;
}

.counter button {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid #e1e5e9;
  background: white;
  font-size: 18px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.counter button:hover {
  border-color: #667eea;
  color: #667eea;
}

.counter span {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  min-width: 30px;
  text-align: center;
}

/* Модалка бронирования */
.booking-flight-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 30px;
}

.flight-summary .route {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.flight-summary .route .arrow {
  margin: 0 10px;
  color: #999;
}

.flight-summary .details {
  font-size: 14px;
  color: #666;
  display: flex;
  gap: 10px;
}

.flight-price {
  font-size: 25px;
  font-weight: 700;
  color: #0e227a;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.form-section {
  padding-bottom: 25px;
  border-bottom: 2px solid #f8f9fa;
}

.form-section:last-child {
  border-bottom: none;
}

.form-section h4 {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 600;
}

.passenger-form {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.passenger-form h5 {
  font-size: 16px;
  color: #333;
  margin-bottom: 15px;
  font-weight: 500;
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
  color: #666;
  font-weight: 500;
}

.form-group input {
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  background: white;
  transition: all 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #13277d;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.price-summary {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  color: #666;
}

.price-row.total {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  border-top: 2px solid #e1e5e9;
  margin-top: 10px;
  padding-top: 15px;
}

.booking-actions {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.btn {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #2f4ac2, #020752);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(102, 126, 234, 0.3);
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

@media (max-width: 1024px) {
  .search-row {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto auto;
  }
  
  .swap-btn {
    grid-column: 1 / 3;
    justify-self: center;
  }
  
  .search-actions {
    grid-column: 1 / 3;
  }
  
  .flight-route {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .search-card {
    padding: 20px;
  }
  
  .advanced-filters {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }
  
  .filters-bar {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
  
  .sorting {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .flight-header {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }
  
  .price-section {
    text-align: left;
  }
  
  .flight-actions {
    flex-direction: column;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .booking-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .container {
    padding: 0 15px;
  }
  
  .search-row {
    grid-template-columns: 1fr;
  }
  
  .swap-btn,
  .search-actions {
    grid-column: 1;
  }
  
  .flight-card {
    padding: 20px;
  }
  
  .modal {
    padding: 0;
    border-radius: 16px;
  }
  
  .modal-header,
  .modal-content {
    padding: 20px;
  }
}

.main-nav {
  padding: 10px 0;
  background: rgba(5, 47, 87, 0.645);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(8, 61, 136, 0.571);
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
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
}

.nav-link {
  color: white;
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


.booking-modal {
  max-width: 800px;
}

.booking-flight-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 30px;
}

.flight-summary .route {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.flight-summary .route .arrow {
  margin: 0 10px;
  color: #999;
}

.flight-summary .details {
  font-size: 14px;
  color: #666;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.flight-price {
  font-size: 28px;
  font-weight: 700;
  color: #667eea;
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.form-section {
  padding-bottom: 25px;
  border-bottom: 2px solid #f8f9fa;
}

.form-section:last-child {
  border-bottom: none;
}

.form-section h4 {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 600;
}

.passenger-form {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.passenger-form h5 {
  font-size: 16px;
  color: #333;
  margin-bottom: 15px;
  font-weight: 500;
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
  color: #666;
  font-weight: 500;
}

.form-group input {
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  background: white;
  transition: all 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.price-summary {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  color: #666;
}

.price-row.total {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  border-top: 2px solid #e1e5e9;
  margin-top: 10px;
  padding-top: 15px;
}

.booking-actions {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.btn {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, #384fb7, #11018f);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(102, 126, 234, 0.3);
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
</style>