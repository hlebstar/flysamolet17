<template> 
  <div class="profile-page">
    <!-- Если пользователь не авторизован -->
    <div v-if="!isAuthenticated" class="not-authorized">
      <div class="auth-message">
        <h2> Доступ запрещен</h2>
        <p>Для просмотра профиля необходимо войти в систему</p>
        <div class="auth-buttons">
          <router-link to="/auth" class="btn btn-primary">Войти</router-link>
          <router-link to="/auth?mode=register" class="btn btn-secondary">Зарегистрироваться</router-link>
        </div>
      </div>
    </div>

    <!-- Если пользователь авторизован -->
    <div v-else class="profile-content">
      <div class="profile-header">
        <nav class="main-nav">
      <div class="nav-container">
        <div class="logo">
          <router-link to="/" class="nav-link">Стрекоза</router-link>
          <span class="logo-icon">✈</span>
        </div>
        <div class="nav-links">
          <router-link to="/flights" class="nav-link">Рейсы</router-link>
        <router-link to="/support" class="nav-link">Поддержка</router-link>
          <router-link v-if="!isAuthenticated" to="/auth" class="nav-link">Войти</router-link>
          <span v-else @click="logout" class="nav-link" style="cursor: pointer;">Выйти</span>
        </div>
      </div>
    </nav>
        <div class="header-content">
          <div class="user-avatar">
            <div class="avatar-circle">
              {{ userInitials }}
            </div>
            
          </div>
          <div class="user-info">
  <h1>{{ user?.name || 'Гость' }}</h1>
  <p class="user-email">{{ user?.email || 'Email не указан' }}</p>
  <p class="user-phone">{{ user?.phone || 'Телефон не указан' }}</p>
</div>

        </div>
      </div>

      <div class="profile-main">
        <div class="profile-sidebar">
          <div class="edit-profile-card">
            <h3>Редактировать профиль</h3>
            
            <form @submit.prevent="saveProfile" class="edit-form">
              <div class="form-group">
                <label>Фамилия и имя</label>
                <input 
                  type="text" 
                  v-model="editProfile.name"
                  placeholder="Фамилия и имя"
                >
              </div>
              
              <div class="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  v-model="editProfile.email"
                  placeholder="your@gmail.com"
                >
              </div>
              
              <div class="form-group">
                <label>Телефон</label>
                <input 
                  type="tel" 
                  v-model="editProfile.phone"
                  placeholder="+7 (999) 999-99-99"
                >
              </div>
              
              <button type="submit" class="save-btn" :disabled="saving">
                {{ saving ? 'Сохранение...' : 'Сохранить изменения' }}
              </button>
            </form>
            
            <div class="change-password">
              <h4> Смена пароля</h4>
              <button @click="showPasswordChange = true" class="btn-change">
                Изменить пароль
              </button>
            </div>
          </div>
          
          <div class="stats-card">
            <h3> Статистика</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-label">Всего рейсов</div>
                <div class="stat-value">{{ totalFlights }}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Потрачено</div>
                <div class="stat-value">{{ totalSpent.toLocaleString() }} ₽</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Любимые авиакомпании</div>
                 <div class="stat-value">{{ favoriteAirlines.join(', ') || '-' }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="profile-content-main">
          <div class="history-filters">
            <div class="filters-header">
              <h2> История рейсов</h2>
              <div class="filter-buttons">
                <button 
                  v-for="filter in filters" 
                  :key="filter.value"
                  @click="activeFilter = filter.value"
                  :class="['filter-btn', { active: activeFilter === filter.value }]"
                >
                  {{ filter.label }}
                </button>
              </div>
            </div>
            
            <!-- Поиск по истории -->
            <div class="search-history">
              <input 
                type="text" 
                v-model="searchQuery"
                placeholder="Поиск по рейсам, номеру брони..."
                class="search-input"
              >
              <button class="search-btn">найти</button>
            </div>
          </div>

          <div class="flights-history">
            <!--  если нет рейсов -->
            <div v-if="filteredFlights.length === 0" class="no-flights">
              <div class="empty-state">
                <h3>История рейсов пуста</h3>
                <p>У вас еще нет забронированных рейсов</p>
                <router-link to="/" class="btn btn-primary">
                  Найти рейсы
                </router-link>
              </div>
            </div>

            <!-- Список рейсов -->
            <div v-else>
              <div class="sort-options">
                <span>Сортировать:</span>
                <select v-model="sortBy" class="sort-select">
                  <option value="date">По дате (новые)</option>
                  <option value="price">По цене (дорогие)</option>
                  <option value="status">По статусу</option>
                </select>
              </div>

              <!-- Карточки рейсов -->
              <div class="flight-cards">
                <div 
                  v-for="flight in sortedFlights" 
                  :key="flight.id"
                  class="flight-history-card"
                  :class="flight.status"
                >
                  <div class="flight-header">
                    <div class="flight-number">
                      <span class="number">Бронь №{{ flight.bookingNumber }}</span>
                      <span class="date">{{ formatDate(flight.date) }}</span>
                    </div>
                    <div :class="['status-badge', flight.status]">
                      {{ getStatusText(flight.status) }}
                    </div>
                  </div>
                  
                  <div class="flight-route">
                    <div class="route-info">
                      <div class="departure">
                        <div class="time">{{ flight.departureTime }}</div>
                        <div class="city">{{ flight.from.city }}</div>
                        <div class="airport">{{ flight.from.airport }}</div>
                      </div>
                      
                      <div class="route-line">
                        <div class="duration">→ {{ flight.duration }} →</div>
                      </div>
                      
                      <div class="arrival">
                        <div class="time">{{ flight.arrivalTime }}</div>
                        <div class="city">{{ flight.to.city }}</div>
                        <div class="airport">{{ flight.to.airport }}</div>
                      </div>
                    </div>
                    
                    <div class="airline-info">
                     
                      <span class="airline-name">{{ flight.airline }}</span>
                      <span class="flight-code">{{ flight.flightCode }}</span>
                    </div>
                  </div>
                  
                  <div class="flight-details">
                    <div class="passengers">
                      <span class="label"> Пассажиры:</span>
                      <span class="value">{{ flight.passengers }}</span>
                    </div>
                    <div class="seats">
                      <span class="label"> Места:</span>
                      <span class="value">{{ flight.seats }}</span>
                    </div>
                    <div class="price">
                      <span class="label"> Стоимость:</span>
                      <span class="value">{{ flight.price.toLocaleString() }} ₽</span>
                    </div>
                  </div>
                  
                  <div class="flight-actions">
                    <button @click="viewTicket(flight)" class="action-btn">
                       Посмотреть билет
                    </button>
                    <button 
                      v-if="flight.status === 'upcoming'"
                      @click="cancelBooking(flight)"
                      class="action-btn cancel">
                      Отменить
                    </button>
                    <button 
                      v-if="flight.status === 'completed'"
                      @click="leaveReview(flight)"
                      class="action-btn review">
                       Оставить отзыв
                    </button>
                  </div>
                </div>
              </div>
    
              <div class="pagination">
                <button 
                  @click="prevPage" 
                  :disabled="currentPage === 1"
                  class="page-btn"
                >
                   Назад
                </button>
                <span class="page-info">
                  Страница {{ currentPage }} из {{ totalPages }}
                </span>
                <button 
                  @click="nextPage" 
                  :disabled="currentPage === totalPages"
                  class="page-btn"
                >
                  Вперед 
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Модалка смены пароля -->
    <div v-if="showPasswordChange" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3>Смена пароля</h3>
          <button @click="showPasswordChange = false" class="close-btn">×</button>
        </div>
        <div class="modal-content">
          <form @submit.prevent="changePassword">
            <div class="form-group">
              <label>Текущий пароль</label>
              <input type="password" v-model="passwordForm.current" required>
            </div>
            <div class="form-group">
              <label>Новый пароль</label>
              <input type="password" v-model="passwordForm.new" required minlength="6">
            </div>
            <div class="form-group">
              <label>Подтвердите новый пароль</label>
              <input type="password" v-model="passwordForm.confirm" required>
            </div>
            <button type="submit" class="btn btn-primary">Сменить пароль</button>
          </form>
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
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const isAuthenticated = authStore.isAuthenticated 
const user = authStore.userData

const userInitials = computed(() => {
  if (!user.value?.name) return '??'
  const name = user.value.name || ''
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const editProfile = ref({
  name: '',
  email: '',
  phone: ''
})

const saving = ref(false)
const flights = ref([
  {
    id: 1,
    bookingNumber: 'BK20231215001',
    date: '2025-04-04',
    airline: 'Аэрофлот',
    flightCode: 'SU 1441',
    from: { city: 'Москва', airport: 'Шереметьево (SVO)' },
    to: { city: 'Санкт-Петербург', airport: 'Пулково (LED)' },
    departureTime: '08:00',
    arrivalTime: '09:30',
    duration: '1ч 30м',
    passengers: 'Елизовета Вторая, Мария Петровна',
    seats: '12A, 12B',
    price: 9000,
    status: 'completed' 
  },
  {
    id: 2,
    bookingNumber: 'BK20231220002',
    date: '2025-11-01',
    airline: 'S7 Airlines',
    flightCode: 'S7 2551',
    from: { city: 'Москва', airport: 'Домодедово (DME)' },
    to: { city: 'Екатеринбург', airport: 'Кольцово (SVX)' },
    departureTime: '10:30',
    arrivalTime: '13:45',
    duration: '2ч 15м',
    passengers: 'Уенздей Адамс ',
    seats: '8C',
    price: 6200,
    status: 'upcoming'
  },
  {
    id: 3,
    bookingNumber: 'BK20231110003',
    date: '2025-11-10',
    airline: 'Уральские авиалинии',
    flightCode: 'U6 123',
    from: { city: 'Екатеринбург', airport: 'Кольцово (SVX)' },
    to: { city: 'Сочи', airport: 'Адлер (AER)' },
    departureTime: '07:15',
    arrivalTime: '11:30',
    duration: '4ч 15м',
    passengers: 'Годжо Сатору',
    seats: '15A, 15B',
    price: 17800,
    status: 'completed'
  },
  {
    id: 4,
    bookingNumber: 'BK20231005004',
    date: '2025-10-05',
    airline: 'Победа',
    flightCode: 'DP 456',
    from: { city: 'Москва', airport: 'ШИРЕМЕТЬЕВО (VKO)' },
    to: { city: 'Казань', airport: 'Казань (KZN)' },
    departureTime: '14:20',
    arrivalTime: '15:50',
    duration: '1ч 30м',
    passengers: 'Екатерина Мизулина',
    seats: '22F',
    price: 3500,
    status: 'cancelled'
  }
])

const filters = [
  { label: 'Все', value: 'all' },
  { label: 'Предстоящие', value: 'upcoming' },
  { label: 'Завершенные', value: 'completed' },
  { label: 'Отмененные', value: 'cancelled' }
]

const activeFilter = ref('all')
const searchQuery = ref('')
const sortBy = ref('date')
const currentPage = ref(1)
const itemsPerPage = 3


const showPasswordChange = ref(false)
const showAvatarUpload = ref(false)

const passwordForm = ref({
  current: '',
  new: '',
  confirm: ''
})

const logout = () => {
  authStore.logout()
  router.push('/')
}

const saveProfile = () => {
  saving.value = true
  setTimeout(() => {
    authStore.updateProfile(editProfile.value)
    saving.value = false
    alert('Профиль успешно обновлен!')
  }, 1000)
}

const changePassword = () => {
  if (passwordForm.value.new !== passwordForm.value.confirm) {
    alert('Пароли не совпадают')
    return
  }
  alert('Пароль успешно изменен!')
  showPasswordChange.value = false
  passwordForm.value = { current: '', new: '', confirm: '' }
}

// Работа с историей рейсов
const filteredFlights = computed(() => {
  let result = flights.value
  
  // Фильтрация по статусу
  if (activeFilter.value !== 'all') {
    result = result.filter(f => f.status === activeFilter.value)
  }
  
  // Поиск
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(f => 
      f.bookingNumber.toLowerCase().includes(query) ||
      f.airline.toLowerCase().includes(query) ||
      f.from.city.toLowerCase().includes(query) ||
      f.to.city.toLowerCase().includes(query)
    )
  }
  
  return result
})

const sortedFlights = computed(() => {
  const flights = [...filteredFlights.value]
  
  switch (sortBy.value) {
    case 'price':
      return flights.sort((a, b) => b.price - a.price)
    case 'status':
      return flights.sort((a, b) => a.status.localeCompare(b.status))
    case 'date':
    default:
      return flights.sort((a, b) => new Date(b.date) - new Date(a.date))
  }
})

const paginatedFlights = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return sortedFlights.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(sortedFlights.value.length / itemsPerPage)
})

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

// Статистика
const totalFlights = computed(() => flights.value.length)
const totalSpent = computed(() => {
  return flights.value
    .filter(f => f.status !== 'cancelled')
    .reduce((sum, flight) => sum + flight.price, 0)
})
const favoriteAirlines = computed(() => {
  const airlines = flights.value
    .filter(f => f.status === 'completed')
    .map(f => f.airline)
  
  const counts = {}
  airlines.forEach(airline => {
    counts[airline] = (counts[airline] || 0) + 1
  })
  
  return Object.keys(counts)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, 2)
})

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

const getStatusText = (status) => {
  const texts = {
    upcoming: 'Предстоящий',
    completed: 'Завершен',
    cancelled: 'Отменен'
  }
  return texts[status] || status
}

const viewTicket = (flight) => {
  alert(`Билет ${flight.bookingNumber}\nМожно скачать или показать QR-код`)
}

const cancelBooking = (flight) => {
  if (confirm(`Отменить бронирование ${flight.bookingNumber}?`)) {
    flight.status = 'cancelled'
    alert('Бронирование отменено')
  }
}

const leaveReview = (flight) => {
  const review = prompt('Оставьте отзыв о рейсе:')
  if (review) {
    alert('Спасибо за отзыв!')
  }
}

// Инициализация
onMounted(() => {
  console.log('Profile mounted, checking auth...')
  
  // Сначала проверяем наличие токена
  if (!authStore.token) {
    console.log('No token found, redirecting to auth')
    router.push('/auth')
    return
  }
  
  // Проверка авторизации
  authStore.checkAuth().then(() => {
    console.log('Auth check completed, user:', authStore.userData)
    
    // Заполняем форму данными пользователя из store
    if (authStore.userData) {
      editProfile.value = {
        name: authStore.userData.name || '',
        email: authStore.userData.email || '',
        phone: authStore.userData.phone || '',
        birth_date: authStore.userData.birth_date || '',
        passport_number: authStore.userData.passport_number || ''
      }
      console.log('Form filled with:', editProfile.value)
    }
  }).catch(error => {
    console.error('Auth check failed:', error)
    router.push('/auth')
  })
  
  // Восстанавливаем страницу из localStorage
  const savedPage = localStorage.getItem('profilePage')
  if (savedPage) currentPage.value = parseInt(savedPage)
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: #f5f7fa;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/*  для неавторизованного состояния */
.not-authorized {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 20px;
}

.auth-message {
  text-align: center;
  background: white;
  padding: 50px 40px;
  border-radius: 20px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.1);
  max-width: 500px;
  width: 100%;
  border: 1px solid #e5e7eb;
}

.auth-message h2 {
  color: #ef4444;
  margin-bottom: 15px;
  font-size: 28px;
  font-weight: 700;
}

.auth-message p {
  color: #6b7280;
  margin-bottom: 30px;
  font-size: 16px;
  line-height: 1.5;
}

.auth-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.btn {
  padding: 14px 28px;
  border-radius: 10px;
  border: none;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  transition: all 0.3s;
  min-width: 140px;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6, #042366);
  color: white;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.btn-primary:hover {
  background: linear-gradient(135deg, #2563eb, #021750);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 2px solid #e5e7eb;
}

.btn-secondary:hover {
  background: #e5e7eb;
  transform: translateY(-2px);
}

/* Шапка профиля */
.profile-header {
   min-height: 300px;
  background: 
    /* двыжфжа */
    url('https://static.vecteezy.com/system/resources/previews/006/214/571/non_2x/dark-pink-blue-backdrop-with-curves-vector.jpg')
    /* локальное изображение */
    /* url */
    center/cover no-repeat,
    linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  position: relative;
  color: white;
  padding: 0px 0px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
}

.profile-heade::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3); 
  z-index: 0;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  padding: 0 40px;
}

.user-avatar {
  position: relative;
}

.avatar-circle {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: bold;
  border: 3px solid rgba(255,255,255,0.8);
  backdrop-filter: blur(10px);
}

.avatar-change {
  position: absolute;
  bottom: 5px;
  right: 5px;
  background: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  transition: all 0.3s;
}

.avatar-change:hover {
  background: #f3f4f6;
  transform: scale(1.1);
}

.user-info {
  flex: 1;
   padding: 45px 0; 
}

.user-info h1 {
  font-size: 32px;
  margin-bottom: 8px;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0,0,0,0.2);
}

.user-email, .user-phone {
  opacity: 0.9;
  margin: 6px 0;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Основное содержание профиля */
.profile-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 20px;
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 30px;
}

/* Левая колонка - сайдбар */
.profile-sidebar {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.edit-profile-card, .stats-card {
  background: white;
  border-radius: 16px;
  padding: 25px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  border: 1px solid #e5e7eb;
}

.edit-profile-card h3, .stats-card h3 {
  color: #1f2937;
  margin-bottom: 20px;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
}

.edit-form .form-group {
  margin-bottom: 20px;
}

.edit-form label {
  display: block;
  color: #4b5563;
  font-weight: 500;
  margin-bottom: 8px;
  font-size: 14px;
}

.edit-form input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s;
  background: #f9fafb;
  color: #111827;
}

.edit-form input:focus {
  outline: none;
  border-color: #042d70;
  background: white;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.edit-form input::placeholder {
  color: #9ca3af;
}

.save-btn {
  width: 100%;
  background: linear-gradient(135deg, #13346a, #2563eb);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 10px;
}

.save-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(24, 69, 141, 0.3);
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.change-password {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.change-password h4 {
  color: #4b5563;
  margin-bottom: 15px;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-change {
  width: 100%;
  background: #f3f4f6;
  color: #374151;
  border: 2px solid #e5e7eb;
  padding: 12px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-change:hover {
  background: #e5e7eb;
  border-color: #d1d5db;
}

/* Статистика */
.stats-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.stat-item {
  background: #f8fafc;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  border: 1px solid #e5e7eb;
  transition: all 0.3s;
}

.stat-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.stat-value {
  font-size: 23px;
  font-weight: 700;
  color: #134699;
  margin-bottom: 7px;
}

.stat-label {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

/* Правая колонка - история рейсов */
.profile-content-main {
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  border: 1px solid #e5e7eb;
}

.history-filters {
  margin-bottom: 30px;
}

.filters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f3f4f6;
}

.filters-header h2 {
  color: #1f2937;
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-btn {
  background: #f3f4f6;
  color: #4b5563;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.filter-btn:hover {
  background: #e5e7eb;
}

.filter-btn.active {
  background: #0f449a;
  color: white;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.search-history {
  display: flex;
  gap: 10px;
}

.search-input {
  flex: 1;
  padding: 12px 15px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 15px;
  background: #f9fafb;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.search-btn {
  background: #0f449a;
  color: white;
  border: none;
  width: 50px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.search-btn:hover {
  background: #3f6dd0;
}

/* Карточки истории рейсов */
.no-flights {
  text-align: center;
  padding: 60px 20px;
}

.empty-state {
  max-width: 400px;
  margin: 0 auto;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  color: #4b5563;
  margin-bottom: 10px;
  font-size: 20px;
}

.empty-state p {
  color: #9ca3af;
  margin-bottom: 25px;
}

.sort-options {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.sort-options span {
  color: #4b5563;
  font-weight: 500;
}

.sort-select {
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  color: #374151;
  font-weight: 500;
  cursor: pointer;
}

.sort-select:focus {
  outline: none;
  border-color: #3b82f6;
}

/* Карточки рейсов */
.flight-cards {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 30px;
}

.flight-history-card {
  background: white;
  border-radius: 16px;
  padding: 25px;
  border: 2px solid #e5e7eb;
  transition: all 0.3s;
  position: relative;
}

.flight-history-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
  border-color: #3b82f6;
}

.flight-history-card.upcoming {
  border-left: 4px solid #3b82f6;
}

.flight-history-card.completed {
  border-left: 4px solid #10b981;
}

.flight-history-card.cancelled {
  border-left: 4px solid #ef4444;
  opacity: 0.8;
}

.flight-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f3f4f6;
}

.flight-number {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.flight-number .number {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.flight-number .date {
  font-size: 14px;
  color: #6b7280;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
}

.status-badge.upcoming {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.completed {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.flight-route {
  margin-bottom: 20px;
}

.route-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.departure, .arrival {
  text-align: center;
  flex: 1;
}

.departure .time, .arrival .time {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 5px;
}

.departure .city, .arrival .city {
  font-size: 16px;
  font-weight: 600;
  color: #4b5563;
  margin-bottom: 2px;
}

.departure .airport, .arrival .airport {
  font-size: 14px;
  color: #6b7280;
}

.route-line {
  flex: 2;
  display: flex;
  justify-content: center;
  position: relative;
}

.route-line::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(to right, #d1d5db, #9ca3af, #d1d5db);
  z-index: 1;
}

.route-line::after {
 
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 0 10px;
  z-index: 2;
  color: #3b82f6;
}

.duration {
  position: relative;
  z-index: 2;
  background: white;
  padding: 0 15px;
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

.airline-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.airline-logo {
  font-size: 20px;
}

.airline-name {
  font-weight: 600;
  color: #1f2937;
  flex: 1;
}

.flight-code {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

.flight-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 20px 0;
  padding: 20px;
  background: #f8fafc;
  border-radius: 12px;
}

.passengers, .seats, .price {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  color: #6b7280;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.value {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.price .value {
  font-size: 20px;
  color: #124eae;
}

.flight-actions {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.action-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 450;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.action-btn {
  background: #0c4298;
  color: white;
}

.action-btn:hover {
  background: #2563eb;
  transform: translateY(-2px);
}

.action-btn.cancel {
  background: #fee2e2;
  color: #dc2626;
  border: 2px solid #fecaca;
}

.action-btn.cancel:hover {
  background: #fecaca;
}

.action-btn.review {
  background: #fef3c7;
  color: #d97706;
  border: 2px solid #fde68a;
}

.action-btn.review:hover {
  background: #fde68a;
}

/* Пагинация */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.page-btn {
  background: #f3f4f6;
  color: #374151;
  border: 2px solid #e5e7eb;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 100px;
}

.page-btn:hover:not(:disabled) {
  background: #e5e7eb;
  transform: translateY(-2px);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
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
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 20px;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px rgba(0,0,0,0.25);
  border: 1px solid #e5e7eb;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f3f4f6;
}

.modal-header h3 {
  color: #1f2937;
  font-size: 22px;
  font-weight: 700;
}

.close-btn {
  background: none;
  border: none;
  font-size: 32px;
  color: #6b7280;
  cursor: pointer;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-content .form-group {
  margin-bottom: 20px;
}

.modal-content label {
  display: block;
  color: #4b5563;
  font-weight: 500;
  margin-bottom: 8px;
  font-size: 14px;
}

.modal-content input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 15px;
  background: #f9fafb;
  transition: all 0.3s;
}

.modal-content input:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

/* Адаптивность */
@media (max-width: 1024px) {
  .profile-main {
    grid-template-columns: 280px 1fr;
  }
  
  .flight-details {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .profile-main {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }
  
  .filters-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .filter-buttons {
    width: 100%;
    justify-content: center;
  }
  
  .route-info {
    flex-direction: column;
    gap: 20px;
  }
  
  .route-line {
    order: 1;
    width: 100%;
    margin: 10px 0;
  }
  
  .departure, .arrival {
    order: 2;
  }
  
  .flight-actions {
    flex-direction: column;
  }
  
  .pagination {
    flex-direction: column;
    gap: 15px;
  }
  
  .auth-buttons {
    flex-direction: column;
    width: 100%;
  }
  
  .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .profile-header {
    padding: 30px 15px;
  }
  
  .profile-main {
    padding: 20px 15px;
  }
  
  .profile-content-main, .edit-profile-card, .stats-card {
    padding: 20px;
  }
  
  .flight-history-card {
    padding: 20px;
  }
  
  .modal {
    padding: 20px;
    width: 95%;
  }
  
  .avatar-circle {
    width: 80px;
    height: 80px;
    font-size: 28px;
  }
}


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