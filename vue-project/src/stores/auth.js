import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = 'http://localhost:3000/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.token,
    userData: (state) => state.user,
  },
  
  actions: {
    async register(userData) {
      try {
        console.log('Регистрация:', userData)
        const response = await axios.post(`${API_URL}/auth/register`, userData)
        console.log('Ответ регистрации:', response.data)
        this.setAuthData(response.data)
        return { success: true, data: response.data }
      } catch (error) {
        console.error('Ошибка регистрации:', error)
        return { 
          success: false, 
          error: error.response?.data?.message || error.message || 'Registration failed' 
        }
      }
    },
    
    async login(credentials) {
      try {
        console.log('Вход:', credentials)
        const response = await axios.post(`${API_URL}/auth/login`, credentials)
        console.log('Ответ входа:', response.data)
        this.setAuthData(response.data)
        return { success: true, data: response.data }
      } catch (error) {
        console.error('Ошибка входа:', error)
        return { 
          success: false, 
          error: error.response?.data?.message || error.message || 'Login failed' 
        }
      }
    },
    
    async updateProfile(profileData) {
      try {
        const response = await axios.put(
          `${API_URL}/auth/profile`,
          profileData,
          {
            headers: { Authorization: `Bearer ${this.token}` }
          }
        )
        
        this.user = { ...this.user, ...response.data.user }
        localStorage.setItem('user', JSON.stringify(this.user))
        
        return { success: true, data: response.data }
      } catch (error) {
        return { 
          success: false, 
          error: error.response?.data?.message || error.message || 'Update failed' 
        }
      }
    },
    
    async uploadAvatar(file) {
      try {
        const formData = new FormData()
        formData.append('avatar', file)
        
        const response = await axios.post(
          `${API_URL}/auth/avatar`,
          formData,
          {
            headers: { 
              Authorization: `Bearer ${this.token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        )
        
        this.user.avatar_url = response.data.avatar_url
        localStorage.setItem('user', JSON.stringify(this.user))
        
        return { success: true, data: response.data }
      } catch (error) {
        return { 
          success: false, 
          error: error.response?.data?.message || error.message || 'Upload failed' 
        }
      }
    },
    
    async checkAuth() {
      if (!this.token) return false
      
      try {
        const response = await axios.get(`${API_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${this.token}` }
        })
        
        this.user = response.data
        localStorage.setItem('user', JSON.stringify(this.user))
        return true
      } catch (error) {
        this.logout()
        return false
      }
    },
    
    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    },
    
    setAuthData(data) {
      this.user = data.user
      this.token = data.token
      localStorage.setItem('user', JSON.stringify(data.user))
      localStorage.setItem('token', data.token)
    },
  },
})