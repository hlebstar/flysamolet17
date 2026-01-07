import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Support from '../views/Support.vue'
import Payment from '../views/Payment.vue'
import Flights from '../views/Flights.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home.vue')
    },
    {
      path: '/auth',
      name: 'auth',
      component: () => import('../views/Auth.vue')
    },
    {
      path: '/flights',
      name: 'flights',
      component: () => import('../views/Flights.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/Profile.vue'),
      meta: { requiresAuth: true }  
    },


    

    {
    path: '/',
    name: 'Home',
    component: Flights  
  },
  {
    path: '/flights',
    name: 'Flights',
    component: Flights
  },
  {
    path: '/payment',
    name: 'Payment',
    component: Payment  
  },

     {
      path: '/support',
      name: 'support',
      component: Support
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // Проверяем, требует ли маршрут авторизации
  if (to.matched.some(record => record.meta.requiresAuth)) {
    // Если пользователь не авторизован - редирект на страницу входа
    if (!authStore.isAuthenticated) {
      next({
        path: '/auth',
        query: { redirect: to.fullPath }
      })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router