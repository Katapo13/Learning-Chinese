import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); //состояни загрузки

  //ВОССТАНОВЛЕНИЕ СЕССИИ
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser.user || parsedUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Ошибка входа');
    }

    localStorage.setItem('user', JSON.stringify(data));
    setUser(data.user);
  };

  const register = async (email, userName, password) => {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, userName, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Ошибка регистрации');
    }

    await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateUser = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));
  };

  const updateProgress = async (userId, progress) => {
    try {
      const res = await fetch(`http://localhost:5000/api/updateProgress/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(progress),
      });

      const data = await res.json();
      if (res.ok) {
        updateUser(data); // обновляем локально и в localStorage
      } else {
        console.error('Ошибка обновления прогресса:', data.message);
      }
    } catch (err) {
      console.error('Ошибка сети:', err);
    }
    
  };

  // Функция для получения токена из localStorage
  const getToken = () => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      return parsedUser.token; // Возвращаем токен
    }
    return null;
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAuthenticated,
        updateUser,
        updateProgress,
        loading,
        getToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
