'use client';

export let offboardings = [];

const STORAGE_KEY = 'offboardings';
const isBrowser = typeof window !== 'undefined';

const safeParse = (value) => {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const loadOffboarding = () => {
  if (isBrowser) {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    offboardings = stored ? safeParse(stored) : offboardings;
  }
  if (!Array.isArray(offboardings)) {
    offboardings = [];
  }
  return offboardings;
};

export const saveOffboarding = (data) => {
  offboardings = Array.isArray(data) ? data : [];
  if (isBrowser) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(offboardings));
  }
  return offboardings;
};

export const addOffboarding = (record) => {
  const current = [...loadOffboarding(), record];
  saveOffboarding(current);
  return record;
};

export const listOffboarding = () => [...loadOffboarding()];

export const listReasonsDistribution = () => {
  const distribution = {};
  loadOffboarding().forEach((record) => {
    const label =
      record.reason === 'Outro' && record.otherReason
        ? `Outro (${record.otherReason})`
        : record.reason;
    distribution[label] = (distribution[label] || 0) + 1;
  });

  return Object.entries(distribution).map(([name, value]) => ({ name, value }));
};
