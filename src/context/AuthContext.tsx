import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import {
  apiFetchJson,
  clearToken,
  decodeToken,
  getToken,
  isTokenValido,
  setToken as guardarToken,
} from "../api/client";
import { useLocation } from "react-router-dom";
import { iniciarSesionConFirebase } from "../services/authFirebaseService";

// Sesión del usuario
interface Usuario {
  nombre: string;
  usuario: string;
  rol: string;
}

interface AuthContextProps {
  usuario: Usuario | null;
  cargando: boolean;
  login: (email: string, password: string) => Promise<Usuario>;
  loginConFirebase: (email: string, password: string) => Promise<Usuario>;
  loginConGoogle: (idToken: string) => Promise<Usuario>;
  logout: (destino?: string) => void;
  destinoTrasLogout: string | null;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [destinoTrasLogout, setDestinoTrasLogout] = useState<string | null>(null);

  const { pathname } = useLocation();
  useEffect(() => {
    setDestinoTrasLogout(null);
  }, [pathname]);

  useEffect(() => {
    const token = getToken();
    if (token && isTokenValido(token)) {
      const payload = decodeToken(token);
      if (payload) {
        setUsuario({ nombre: payload.sub, usuario: payload.sub, rol: payload.rol });
      }
    } else {
      clearToken();
    }
    setCargando(false);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiFetchJson<{ token: string }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    guardarToken(data.token);
    const payload = decodeToken(data.token);
    if (!payload) throw new Error("Token inválido");
    const usuarioLogueado = { nombre: payload.sub, usuario: payload.sub, rol: payload.rol };
    setUsuario(usuarioLogueado);
    return usuarioLogueado;
  };

  const loginConFirebase = async (email: string, password: string) => {
    const token = await iniciarSesionConFirebase(email, password);
    guardarToken(token);
    const payload = decodeToken(token);
    if (!payload) throw new Error("Token inválido");
    const usuarioLogueado = { nombre: payload.sub, usuario: payload.sub, rol: payload.rol };
    setUsuario(usuarioLogueado);
    return usuarioLogueado;
  };

  const loginConGoogle = async (idToken: string) => {
    const data = await apiFetchJson<{ token: string }>("/login/google", {
      method: "POST",
      body: JSON.stringify({ idToken }),
    });
    guardarToken(data.token);
    const payload = decodeToken(data.token);
    if (!payload) throw new Error("Token inválido");
    const usuarioLogueado = { nombre: payload.sub, usuario: payload.sub, rol: payload.rol };
    setUsuario(usuarioLogueado);
    return usuarioLogueado;
  };

  const logout = (destino?: string) => {
    clearToken();
    setDestinoTrasLogout(destino ?? null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, loginConFirebase, loginConGoogle, logout, destinoTrasLogout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};
