<template>
  <div class="home">
    <nav class="main-nav">
      <div class="nav-container">
        <div class="logo">
          <span class="logo-text">Стрекоза</span>
       <span class="logo-icon">✈</span>
        </div>
        <div class="nav-links">
          <router-link to="/flights" class="nav-link">Рейсы</router-link>
          <router-link to="/support" class="nav-link">Поддержка</router-link>
          <router-link to="/profile" class="nav-link">Профиль</router-link>
          <router-link v-if="!isAuthenticated" to="/auth" class="nav-link">Войти</router-link>
          <span v-else @click="logout" class="nav-link" style="cursor: pointer;">Выйти</span>
        </div>
      </div>
    </nav>

    <div class="hero">
      <div class="hero-container">
        <h1 class="hero-title">Путешествуйте вместе с нами!</h1>
        <p class="hero-subtitle">быстрое бронирование авиабилетов</p>
        
        <!-- Форма поиска -->
        <div class="search-form-exact">
          <div class="form-row">
            <div class="form-field">
              <div class="field-label">Откуда</div>
              <div class="field-input">
                <input 
                  type="text" 
                  placeholder="Город или аэропорт"
                  v-model="search.from"
                  class="search-input">
              </div>
            </div>

            <div class="form-field">
              <div class="field-label">Куда</div>
              <div class="field-input">
                <input 
                  type="text" 
                  placeholder="Город или аэропорт"
                  v-model="search.to"
                  class="search-input"
                >
              </div>
            </div>

            <div class="form-field">
              <div class="field-label">Дата</div>
              <div class="field-input">
                <input 
                  type="text" 
                  placeholder="ДД.ММ.ГГГГ"
                  v-model="search.date"
                  class="search-input date-input"
                >
              </div>
            </div>

            <button class="search-button" @click="searchFlights">
              <span class="button-text">Найти</span>
            </button>
          </div>
        </div>
      </div>
    </div>

 <div class="content-section">
      <div class="container">
        <h2 class="section-title">О нас</h2>
        <p class="text-onas">вашего надёжного проводника в мире путешествий. <br>
          Наша история началась с простой идеи: сделать процесс <br>
          бронирования билетов настолько лёгким и прозрачным, чтобы вы могли <br> сосредоточиться не на поиске и оформлении, <br>
           а на предвкушении самой поездки. Мы понимаем, что  <br>
           за каждым бронированием стоит важное событие — долгожданный <br> отпуск, неотложная деловая встреча или радостная <br>
            встреча с близкими, — и наша миссия состоит в том, <br> чтобы обеспечить вам абсолютную уверенность на этом пути.</p>
        
      </div>
    </div>
   
    <div class="content-section">
      <div class="container">
        <h2 class="section-title">Популярные направления</h2>
        <div class="destinations">
          <div class="destination-card">
             <img src="https://i.ytimg.com/vi/EjyfBHZQ20Y/maxresdefault.jpg" alt="">
            <h3>Москва</h3>
            <p>от 2 500 ₽</p>
          </div>
          <div class="destination-card">
            <img src="https://i.pinimg.com/originals/01/71/81/017181ee6470873ddda052f3e4c53289.jpg" alt="" style=" border-radius: 5px;">
            <h3>Санкт-Петербург</h3>
            <p>от 4 500 ₽</p>
          </div>
          <div class="destination-card">
             <img src="https://i.pinimg.com/originals/56/e0/8c/56e08c7306ba8596fc800711a5464777.jpg" alt="" style=" border-radius: 5px;">
            <h3>Дубаи</h3>
            <p>от 6 200 ₽</p>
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
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Проверка авторизации 
const isAuthenticated = ref(false)

const search = ref({
  from: '',
  to: '',
  date: ''
})

const searchFlights = () => {
  if (!search.value.from || !search.value.to) {
    alert('Пожалуйста, укажите города отправления и назначения')
    return
  }
  
  localStorage.setItem('searchParams', JSON.stringify({
    from: search.value.from,
    to: search.value.to,
    date: search.value.date
  }))
  
  router.push('/flights')
}

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  localStorage.removeItem('searchParams')
  isAuthenticated.value = false
  router.push('/')
}

onMounted(() => {
  // Проверяем авторизацию
  const token = localStorage.getItem('token')
  isAuthenticated.value = !!token
  
  // Восстанавливаем поиск
  const savedSearch = localStorage.getItem('searchParams')
  if (savedSearch) {
    const params = JSON.parse(savedSearch)
    search.value.from = params.from || ''
    search.value.to = params.to || ''
    search.value.date = params.date || ''
  }
})
</script>

<style scoped>

.home {
  min-height: 100vh;
  background: 
    linear-gradient(rgba(0, 0, 0, 0.303), rgba(0, 0, 0, 0.6)),
    url('https://files.1mi.media/9c39f33b236dcde6322e8dcfee0828ee897485cb/c:1920:1080:nowe:0:100/rs:fill:1920/2d1ada60f497dbcd2fd38c70118b246d4566e64226a7e516007dad190d68.jpg') center/cover fixed no-repeat;
  color: white;
}

.text-onas{
   display: flex;
    justify-content: center;
    align-items: center;    
    text-align: center; 
    font-size: 20px;
    padding: 0px;
    margin: 0px;
}

.main-nav {
  padding: 20px 0;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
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

.nav-separator {
  color: rgba(255, 255, 255, 0.3);
  font-weight: 300;
}

.hero {
  padding: 80px 20px;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-container {
  max-width: 1000px;
  width: 100%;
  text-align: center;
}

.hero-title {
  font-size: 52px;
  font-weight: 700;
  margin-bottom: 20px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.3);
}

.hero-subtitle {
  font-size: 22px;
  margin-bottom: 60px;
  opacity: 0.9;
  font-weight: 300;
}

.search-form-exact {
  background: white;
  border-radius: 20px;
  padding: 25px 30px;
  box-shadow: 0 25px 50px rgba(0,0,0,0.25);
  max-width: 900px;
  margin: 0 auto;
}

.form-row {
  display: flex;
  align-items: flex-end;
  gap: 15px;
}

.form-field {
  flex: 1;
  text-align: left;
}

.field-label {
  color: #374151;
  font-weight: 600;
  margin-bottom: 10px;
  font-size: 15px;
  display: block;
}

.field-input {
  position: relative;
}

.search-input {
  width: 100%;
  padding: 16px 20px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.3s;
  background: #f9fafb;
  color: #111827;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  background: white;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.date-input {
  background: white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Cline x1='16' y1='2' x2='16' y2='6'%3E%3C/line%3E%3Cline x1='8' y1='2' x2='8' y2='6'%3E%3C/line%3E%3Cline x1='3' y1='10' x2='21' y2='10'%3E%3C/line%3E%3C/svg%3E") no-repeat right 15px center;
  background-size: 20px;
  padding-right: 45px;
}

.search-button {
  background: linear-gradient(135deg, #11469a, #072870);
  color: white;
  border: none;
  padding: 18px 40px;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 56px;
  min-width: 140px;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.search-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
  background: linear-gradient(135deg, #2563eb, #08277b);
}



.content-section {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 60px 20px;
  color: #111827;
}

.section-title {
  text-align: center;
  font-size: 42px;
  margin-bottom: 60px;
  color: #1e293b;
  font-weight: 800;
  position: relative;
  padding-bottom: 20px;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 4px;
  background: linear-gradient(90deg, #3b82f6, #040d5e);
  border-radius: 2px;
}

.destination-card {
  position: relative;
  height: 350px;
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  cursor: pointer;
}

/* Изображение как фон */
.destination-card img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.8s ease;
  z-index: 1;
}


.destinations {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

/* Затемнение фона для лучшей читаемости текста */
.destination-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0) 0%,
    rgba(0, 0, 0, 0.1) 30%,
    rgba(0, 0, 0, 0.4) 60%,
    rgba(0, 0, 0, 0.7) 100%
  );
  z-index: 2;
  opacity: 0.8;
}

/* Контент карточки (текст) */
.destination-card h3,
.destination-card p {
  position: relative;
  z-index: 3;
  color: white;
  margin: 0;
  padding: 20px;
  text-align: left;
}

.destination-card h3 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  position: absolute;
  bottom: 50px;
  left: 0;
  right: 0;
  padding: 0 20px;
}

.destination-card p {
  color: #e3a812;
  font-weight: 700;
  font-size: 24px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  position: absolute;
  bottom: 20px;
  left: 0;
  right: 0;
  padding: 0 20px;
}


/* Эффекты при наведении */
.destination-card:hover {
  transform: translateY(-15px) scale(1.03);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.destination-card:hover img {
  transform: scale(1.1);
}

.destination-card:hover::before {
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0) 0%,
    rgba(0, 0, 0, 0.2) 30%,
    rgba(0, 0, 0, 0.5) 60%,
    rgba(0, 0, 0, 0.8) 100%
  );
}


@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 15px;
    padding: 0 20px;
  }
  
  .hero-title {
    font-size: 36px;
  }
  
  .hero-subtitle {
    font-size: 18px;
  }
  
  .search-form-exact {
    padding: 20px;
  }
  
  .form-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-button {
    width: 100%;
    margin-top: 10px;
  }
  
  .destinations {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .destinations {
    grid-template-columns: 1fr;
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