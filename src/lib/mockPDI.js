'use client';

export let pdiSessionsByEmployee = {};

const STORAGE_KEY = 'pdiSessions';
const isBrowser = typeof window !== 'undefined';

const safeParse = (value) => {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const loadPDI = () => {
  if (isBrowser) {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    pdiSessionsByEmployee = stored ? safeParse(stored) : pdiSessionsByEmployee;
  }
  if (!pdiSessionsByEmployee || typeof pdiSessionsByEmployee !== 'object') {
    pdiSessionsByEmployee = {};
  }
  return pdiSessionsByEmployee;
};

export const savePDI = (data) => {
  pdiSessionsByEmployee = data || {};
  if (isBrowser) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pdiSessionsByEmployee));
  }
  return pdiSessionsByEmployee;
};

export const addPDISession = (session) => {
  const current = loadPDI();
  const employeeSessions = current[session.employeeId] ? [...current[session.employeeId]] : [];
  employeeSessions.push(session);
  const updated = { ...current, [session.employeeId]: employeeSessions };
  savePDI(updated);
  return session;
};

export const listPDISessionsByEmployee = (employeeId) => {
  const current = loadPDI();
  if (!employeeId) return [];
  return current[employeeId] ? [...current[employeeId]] : [];
};
