// utils/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://43.230.203.249/Workforce/Services/MobileSerivce.asmx/',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
