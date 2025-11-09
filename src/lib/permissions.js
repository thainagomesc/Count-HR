export const PAGES = {
  dashboard: { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
  employees: { key: 'employees', label: 'Funcionários', icon: 'users' },
  hire: { key: 'hire', label: 'Cadastrar Funcionário', icon: 'user-plus' },
  pdi: { key: 'pdi', label: 'PDI (1:1)', icon: 'target' },
  offboarding: { key: 'offboarding', label: 'Desligamento', icon: 'user-minus' },
  timekeeping: { key: 'timekeeping', label: 'Ponto Eletrônico', icon: 'clock' },
  payroll: { key: 'payroll', label: 'Folha de Pagamento', icon: 'dollar-sign' },
  reports: { key: 'reports', label: 'Relatórios', icon: 'file-text' },
  settings: { key: 'settings', label: 'Configurações', icon: 'settings' }
};

export const DEFAULT_ROLE_SETS = {
  admin: Object.keys(PAGES),
  hr: ['dashboard', 'employees', 'hire', 'timekeeping', 'offboarding', 'payroll', 'reports', 'settings'],
  manager: ['dashboard', 'employees', 'pdi', 'reports'],
  viewer: ['dashboard', 'reports']
};
