import axios from "axios";

const baseURL = "http://localhost:2450";
// const baseURL = "https://api.imwcrm.in/";

// Function to get token from local storage or any secure storage you use
function getToken() {
  return localStorage.getItem('user'); // Ensure the token is stored in localStorage after login
}

// Axios instance with interceptors to add token to headers
const axiosInstance = axios.create({
  baseURL: baseURL
});

axiosInstance.interceptors.request.use(config => {
  const token = getToken();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

function get(url) {
  return axiosInstance.get(url);
}

function post(url, obj) {
  return axiosInstance.post(url, obj);
}

function put(url, obj) {
  return axiosInstance.put(url, obj);
}

function deleteApi(url) {
  return axiosInstance.delete(url);
}

export default {
  get,
  post,
  put,
  deleteApi
};

