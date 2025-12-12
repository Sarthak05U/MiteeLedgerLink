import axios from 'axios';

// ----------------------------------------------------
// ⚠️ CRITICAL CHANGE FOR PHYSICAL DEVICE ⚠️
// Do NOT use localhost. Do NOT use 10.0.2.2
// Replace '192.168.1.X' with your actual Laptop IP
// ----------------------------------------------------
export const BASE_URL = 'http://192.168.1.11:3000'; 

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 5000, // Force error after 5 seconds (Stop buffering)
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

export default api;