// ===== 🐱 前端 API 客户端 =====
// 所有请求自动携带 JWT，401 自动跳登录页

const API = {
  base: '',  // 同域请求，不用加前缀

  // 通用请求方法
  async request(method, url, body) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;

    try {
      const res = await fetch(this.base + url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });

      // 【路由守卫】401 → 清除 token → 跳转登录页
      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userEmail');
        const currentPath = window.location.pathname;
        // 如果不在登录/注册页，跳转并带上来源
        if (!currentPath.includes('login.html') && !currentPath.includes('register.html')) {
          window.location.href = '/login.html?redirect=' + encodeURIComponent(currentPath);
        }
        return { error: '未登录' };
      }

      return await res.json();
    } catch (err) {
      return { error: '网络错误，请检查服务器是否启动' };
    }
  },

  get(url)    { return this.request('GET', url); },
  post(url, b){ return this.request('POST', url, b); },
  put(url, b) { return this.request('PUT', url, b); },
  del(url)    { return this.request('DELETE', url); },

  // ===== Auth =====
  async login(email, password) {
    const result = await this.post('/api/auth/login', { email, password });
    if (result.token) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('userEmail', email);
    }
    return result;
  },

  async register(email, password) {
    const result = await this.post('/api/auth/register', { email, password });
    if (result.token) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('userEmail', email);
    }
    return result;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    window.location.href = '/login.html';
  },

  isLoggedIn() {
    return !!localStorage.getItem('token');
  },

  getEmail() {
    return localStorage.getItem('userEmail') || '';
  }
};


