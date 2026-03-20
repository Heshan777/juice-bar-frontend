// client/src/context/AuthContext.jsx

import { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount — verify stored token
    useEffect(() => {
        const token = localStorage.getItem('splashbar_token');
        if (!token) {
            setLoading(false);
            return;
        }
        getMe()
            .then(res => setUser(res.data.data))
            .catch(() => localStorage.removeItem('splashbar_token'))
            .finally(() => setLoading(false));
    }, []);

    const login = (userData, token) => {
        localStorage.setItem('splashbar_token', token);
        setUser(userData);
    };

    const updateUser = (userData, token) => {
        if (token) localStorage.setItem('splashbar_token', token);
        setUser(prev => ({ ...prev, ...userData }));
    };

    const logout = () => {
        localStorage.removeItem('splashbar_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
