// src/services/hostService.js
import api from './api'

const hostService = {

  // ── Register as host (USER → HOST role upgrade) ──────────
  // HostRegisterPage.jsx
  registerAsHost: async (data) => {
    const res = await api.post('/host/register', data)
    return res.data.data
  },

  // ── Get host dashboard stats ──────────────────────────────
  // HostingDashboardPage.jsx — replaces all DUMMY_LISTINGS/
  // DUMMY_BOOKINGS/STAT_CARDS hardcoded values
  getDashboard: async () => {
    const res = await api.get('/host/dashboard')
    return res.data.data
  },

  // ── Get host earnings ──────────────────────────────────────
  // EarningsPage.jsx — period: 'today' | 'week' | 'month' | 'sixmo'
  getEarnings: async (period = 'month') => {
    const res = await api.get('/host/earnings', { params: { period } })
    return res.data.data
  },
}

export default hostService