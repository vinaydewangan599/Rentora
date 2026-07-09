// src/services/addressService.js
import api from './api'

const addressService = {

  getAddresses: async () => {
    const res = await api.get('/addresses')
    return res.data.data
  },

  createAddress: async (data) => {
    const res = await api.post('/addresses', data)
    return res.data.data
  },

  updateAddress: async (id, data) => {
    const res = await api.put(`/addresses/${id}`, data)
    return res.data.data
  },

  deleteAddress: async (id) => {
    await api.delete(`/addresses/${id}`)
  },

  setDefaultAddress: async (id) => {
    const res = await api.patch(`/addresses/${id}/default`)
    return res.data.data
  },
}

export default addressService