import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/Auth', // Aapka backend prefix
  withCredentials: true,
});

export default api;