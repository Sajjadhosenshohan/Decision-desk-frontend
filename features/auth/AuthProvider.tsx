"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiData, apiSession } from "@/lib/api";
import type { Me, Role } from "@/lib/types";
import { adminApi } from "@/features/admin/api";

// Storage can be blocked (private windows), so every access is guarded.
const storage = {
  get: (store: "local" | "session", key: string) => {
    try {
      return (store === "local" ? localStorage : sessionStorage).getItem(key);
    } catch {
      return null;
    }
  },
  set: (store: "local" | "session", key: string, value: string) => {
    try {
      (store === "local" ? localStorage : sessionStorage).setItem(key, value);
    } catch {}
  },
  remove: (store: "local" | "session", key: string) => {
    try {
      (store === "local" ? localStorage : sessionStorage).removeItem(key);
    } catch {}
  },
};

const TOKEN_KEY = "dd.token";
const VIEW_KEY = "dd.view";

type Status = "loading" | "anon" | "ready";
// A workspace a Super Admin is looking into (read-only)
type WorkspaceView = { id: string; name: string; plan: string; features: string[] };

type AuthValue = {
  status: Status;
  me: Me | null;
  role: Role | null;
  view: WorkspaceView | null;
  workspaceName: string | null;
  planName: string | null;
  features: string[];
  // True while a Super Admin looks into a workspace: reading is allowed, writing is not
  readOnly: boolean;
  canManageTeam: boolean;
  hasFeature: (key: string) => boolean;
  login: (email: string, password: string) => Promise<Me>;
  logout: () => void;
  refresh: () => Promise<void>;
  enterWorkspace: (tenantId: string) => Promise<void>;
  exitWorkspace: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [me, setMe] = useState<Me | null>(null);
  const [view, setView] = useState<WorkspaceView | null>(null);

  const clearSession = useCallback(() => {
    apiSession.token = null;
    apiSession.tenantId = null;
    storage.remove("local", TOKEN_KEY);
    storage.remove("session", VIEW_KEY);
    setMe(null);
    setView(null);
    setStatus("anon");
  }, []);

  const loadView = useCallback(async (tenantId: string) => {
    const tenant = await adminApi.tenant(tenantId);
    apiSession.tenantId = tenant.id;
    setView({ id: tenant.id, name: tenant.name, plan: tenant.plan.name, features: tenant.features });
  }, []);

  const refresh = useCallback(async () => {
    if (!apiSession.token) return;
    const profile = await apiData<Me>("/auth/me");
    setMe(profile);
    if (apiSession.tenantId && profile.user.role === "SUPER_ADMIN") await loadView(apiSession.tenantId);
  }, [loadView]);

  // Restore a saved session once, when the app opens
  useEffect(() => {
    apiSession.onUnauthorized = clearSession;
    apiSession.onFeatureDenied = () => void refresh().catch(() => {});

    const token = storage.get("local", TOKEN_KEY);
    if (!token) {
      setStatus("anon");
      return;
    }
    apiSession.token = token;
    apiSession.tenantId = storage.get("session", VIEW_KEY);
    refresh()
      .then(() => setStatus("ready"))
      .catch(clearSession);
  }, [clearSession, refresh]);

  // Plan changes made by the Super Admin show up when the user comes back to the tab
  useEffect(() => {
    if (status !== "ready") return;
    const onVisible = () => document.visibilityState === "visible" && void refresh().catch(() => {});
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [status, refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const { token } = await apiData<{ token: string }>("/auth/login", { method: "POST", body: { email, password } });
    apiSession.token = token;
    apiSession.tenantId = null;
    storage.set("local", TOKEN_KEY, token);
    storage.remove("session", VIEW_KEY);
    try {
      const profile = await apiData<Me>("/auth/me");
      setMe(profile);
      setView(null);
      setStatus("ready");
      return profile;
    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession]);

  const enterWorkspace = useCallback(async (tenantId: string) => {
    await loadView(tenantId);
    storage.set("session", VIEW_KEY, tenantId);
  }, [loadView]);

  const exitWorkspace = useCallback(() => {
    apiSession.tenantId = null;
    storage.remove("session", VIEW_KEY);
    setView(null);
  }, []);

  const value = useMemo<AuthValue>(() => {
    const role = me?.user.role ?? null;
    const features = view ? view.features : (me?.features ?? []);
    return {
      status,
      me,
      role,
      view,
      workspaceName: view?.name ?? me?.tenant?.name ?? null,
      planName: view?.plan ?? me?.tenant?.plan ?? null,
      features,
      readOnly: view !== null,
      canManageTeam: role === "TENANT_ADMIN",
      hasFeature: (key) => features.includes(key),
      login,
      logout: clearSession,
      refresh,
      enterWorkspace,
      exitWorkspace,
    };
  }, [status, me, view, login, clearSession, refresh, enterWorkspace, exitWorkspace]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

export const homePathFor = (role: Role | null) => (role === "SUPER_ADMIN" ? "/admin/tenants" : "/decisions");
