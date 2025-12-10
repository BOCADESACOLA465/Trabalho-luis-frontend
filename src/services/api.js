import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api' // coloque sua API aqui
});

export default api;
