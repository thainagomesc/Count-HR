import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { UserPlus, FileSignature, Gift, Clock9 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { mockEmployees } from '@/lib/mockEmployees';
const contractTypes = ['CLT', 'PJ', 'Estágio', 'Autônomo'];
const workRegimes = ['Presencial', 'Híbrido', 'Remoto'];
const departments = ['Tecnologia', 'Vendas', 'Marketing', 'Operações', 'Financeiro', 'RH'];
const maritalStatusOptions = ['Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)'];
const timeClockRegimes = ['Cartão/REP', 'App/Geo', 'Híbrido'];
const overtimeRates = ['50%', '100%'];
const createInitialFormState = () => ({
  fullName: '',
  cpf: '',
  rg: '',
  birthDate: '',
  maritalStatus: '',
  address: '',
  phone: '',
  email: '',
  nationality: '',
  role: '',
  department: '',
  contractType: '',
  admissionDate: '',
  weeklyHours: '',
  workRegime: '',
  baseSalary: '',
  hasTransportVoucher: false,
  transportDiscount: '',
  mealVoucher: '',
  foodVoucher: '',
  healthPlanName: '',
  healthPlanCoverage: '',
  dentalPlan: false,
  homeOfficeAllowance: false,
  lifeInsurance: false,
  pointRegime: '',
  toleranceMinutes: '',
  timeBankEnabled: false,
  timeBankLimit: '',
  overtimeRate: '50%',
  shiftPattern: '',
  timeNotes: '',
});
const labelClasses = 'label-base';
const inputClasses = 'input-base';
const selectClasses = 'select-base';
const textareaClasses = 'textarea-base';
const CadastrarFuncionario = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(createInitialFormState);
  const [errors, setErrors] = useState({});
  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const handleCheckboxChange = (field) => (event) => {
    setFormData((prev) => ({ ...prev, [field]: event.target.checked }));
  };
  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Informe o nome completo.';
    if (!formData.cpf.trim()) newErrors.cpf = 'Informe o CPF.';
    if (!formData.role.trim()) newErrors.role = 'Informe o cargo.';
    if (!formData.department.trim()) newErrors.department = 'Informe o departamento.';
    if (!formData.contractType.trim()) newErrors.contractType = 'Informe o tipo de contrato.';
    if (!formData.admissionDate) newErrors.admissionDate = 'Informe a data de admisso.';
    if (!formData.baseSalary || Number(formData.baseSalary) <= 0) newErrors.baseSalary = 'Informe um salário válido.';
    if (!formData.pointRegime) newErrors.pointRegime = 'Selecione o regime de ponto.';
    if (formData.timeBankEnabled && !formData.timeBankLimit) {
      newErrors.timeBankLimit = 'Informe o limite mensal do banco de horas.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validateForm()) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha os campos destacados para salvar o colaborador.',
        duration: 4000,
      });
      return;
    }
    const newEmployee = {
      id: mockEmployees.length + 1,
      name: formData.fullName,
      role: formData.role,
      department: formData.department,
      contractType: formData.contractType,
      admissionDate: formData.admissionDate,
      status: 'Ativo',
      baseSalary: Number(formData.baseSalary),
      contact: {
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
      },
      documents: {
        cpf: formData.cpf,
        rg: formData.rg,
      },
      personal: {
        birthDate: formData.birthDate,
        maritalStatus: formData.maritalStatus,
        nationality: formData.nationality,
      },
      timekeeping: {
        regime: formData.pointRegime,
        weeklyHours: formData.weeklyHours,
        toleranceMinutes: Number(formData.toleranceMinutes || 0),
        bankEnabled: formData.timeBankEnabled,
        bankLimit: Number(formData.timeBankLimit || 0),
        overtimeRate: formData.overtimeRate,
        shiftPattern: formData.shiftPattern,
        notes: formData.timeNotes,
      },
      benefits: {
        transportVoucher: formData.hasTransportVoucher
          ? {
              enabled: true,
              discountPercentage: Number(formData.transportDiscount || 0),
            }
          : { enabled: false, discountPercentage: 0 },
        mealVoucher: Number(formData.mealVoucher || 0),
        foodVoucher: Number(formData.foodVoucher || 0),
        healthPlan: {
          name: formData.healthPlanName,
          coverage: formData.healthPlanCoverage,
        },
        dentalPlan: formData.dentalPlan,
        homeOfficeAllowance: formData.homeOfficeAllowance,
        lifeInsurance: formData.lifeInsurance,
      },
      schedule: {
        weeklyHours: formData.weeklyHours,
        workRegime: formData.workRegime,
      },
    };
    mockEmployees.push(newEmployee);
    toast({
      title: 'Funcionário salvo',
      description: `${formData.fullName} foi adicionado base do Count HR.`,
      duration: 4000,
    });
    setFormData(createInitialFormState());
    setErrors({});
  };
  const handleClear = () => {
    setFormData(createInitialFormState());
    setErrors({});
    toast({
      title: 'Formulário limpo',
      description: 'Todos os campos foram resetados.',
      duration: 3000,
    });
  };
  const renderError = (field) =>
    errors[field] ? <p className="text-xs text-red-500 mt-1">{errors[field]}</p> : null;
  return (
    <>
      <Helmet>
        <title>Cadastrar Funcionário - Count HR</title>
        <meta
          name="description"
          content="Formulário para inserção de novos colaboradores no sistema Count HR."
        />
      </Helmet>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Cadastrar Funcionário</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Formulário para inserção de novos colaboradores no sistema Count HR.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <UserPlus className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dados Pessoais</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Informações gerais do colaborador
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClasses}>
                  Nome completo <span className="text-purple-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={handleInputChange('fullName')}
                  placeholder="Digite o nome completo"
                  className={inputClasses}
                />
                {renderError('fullName')}
              </div>
              <div>
                <label className={labelClasses}>
                  CPF <span className="text-purple-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.cpf}
                  onChange={handleInputChange('cpf')}
                  placeholder="000.000.000-00"
                  className={inputClasses}
                />
                {renderError('cpf')}
              </div>
              <div>
                <label className={labelClasses}>RG</label>
                <input
                  type="text"
                  value={formData.rg}
                  onChange={handleInputChange('rg')}
                  placeholder="00.000.000-0"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Data de nascimento</label>
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={handleInputChange('birthDate')}
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Estado civil</label>
                <select
                  value={formData.maritalStatus}
                  onChange={handleInputChange('maritalStatus')}
                  className={selectClasses}
                >
                  <option value="">Selecione</option>
                  {maritalStatusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelClasses}>Endereço</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={handleInputChange('address')}
                  placeholder="Rua, número, complemento, cidade"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Telefone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange('phone')}
                  placeholder="(00) 00000-0000"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>E-mail</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  placeholder="email@empresa.com"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Nacionalidade</label>
                <input
                  type="text"
                  value={formData.nationality}
                  onChange={handleInputChange('nationality')}
                  placeholder="Brasileira"
                  className={inputClasses}
                />
              </div>
            </div>
          </section>
          <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-lg bg-orange-500/10">
                <Clock9 className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Configuração do Ponto</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Parâmetros para controle eletrônico e banco de horas</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClasses}>Regime de ponto</label>
                <select
                  value={formData.pointRegime}
                  onChange={handleInputChange('pointRegime')}
                  className={selectClasses}
                >
                  <option value="">Selecione</option>
                  {timeClockRegimes.map((regime) => (
                    <option key={regime} value={regime}>
                      {regime}
                    </option>
                  ))}
                </select>
                {renderError('pointRegime')}
              </div>
              <div>
                <label className={labelClasses}>Jornada semanal (h)</label>
                <input
                  type="number"
                  value={formData.weeklyHours}
                  onChange={handleInputChange('weeklyHours')}
                  placeholder="40"
                  min="0"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Tolerância (min) para atrasos</label>
                <input
                  type="number"
                  value={formData.toleranceMinutes}
                  onChange={handleInputChange('toleranceMinutes')}
                  placeholder="10"
                  min="0"
                  className={inputClasses}
                />
              </div>
              <div className="space-y-3">
                <label className={labelClasses}>Banco de horas</label>
                <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-[#1a2942] border border-gray-200 dark:border-gray-700">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Ativar controle</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Defina o limite mensal abaixo</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.timeBankEnabled}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, timeBankEnabled: !prev.timeBankEnabled }))
                    }
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      formData.timeBankEnabled ? 'bg-cyan-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                        formData.timeBankEnabled ? 'translate-x-7' : ''
                      }`}
                    />
                    <span className="sr-only">Alternar banco de horas</span>
                  </button>
                </div>
                <input
                  type="number"
                  value={formData.timeBankLimit}
                  onChange={handleInputChange('timeBankLimit')}
                  placeholder="80"
                  min="0"
                  className={`${inputClasses} ${!formData.timeBankEnabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                  disabled={!formData.timeBankEnabled}
                />
                {renderError('timeBankLimit')}
                <p className="text-xs text-gray-500 dark:text-gray-400">Limite mensal de compensação em horas.</p>
              </div>
              <div>
                <label className={labelClasses}>Hora extra com adicional</label>
                <select
                  value={formData.overtimeRate}
                  onChange={handleInputChange('overtimeRate')}
                  className={selectClasses}
                >
                  {overtimeRates.map((rate) => (
                    <option key={rate} value={rate}>
                      {rate}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClasses}>Escala / turno</label>
                <input
                  type="text"
                  value={formData.shiftPattern}
                  onChange={handleInputChange('shiftPattern')}
                  placeholder="Seg - Sex / 09h s 18h"
                  className={inputClasses}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClasses}>Observações do ponto</label>
                <textarea
                  value={formData.timeNotes}
                  onChange={handleInputChange('timeNotes')}
                  rows={3}
                  className={textareaClasses}
                  placeholder="Regras específicas, exceções ou orientações."
                />
              </div>
            </div>
          </section>
          <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileSignature className="w-6 h-6 text-cyan-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dados Contratuais</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Informações de vínculo e jornada
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClasses}>
                  Cargo <span className="text-purple-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={handleInputChange('role')}
                  placeholder="Ex: Analista de Dados"
                  className={inputClasses}
                />
                {renderError('role')}
              </div>
              <div>
                <label className={labelClasses}>
                  Departamento <span className="text-purple-500">*</span>
                </label>
                <select
                  value={formData.department}
                  onChange={handleInputChange('department')}
                  className={selectClasses}
                >
                  <option value="">Selecione</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {renderError('department')}
              </div>
              <div>
                <label className={labelClasses}>
                  Tipo de contrato <span className="text-purple-500">*</span>
                </label>
                <select
                  value={formData.contractType}
                  onChange={handleInputChange('contractType')}
                  className={selectClasses}
                >
                  <option value="">Selecione</option>
                  {contractTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {renderError('contractType')}
              </div>
              <div>
                <label className={labelClasses}>
                  Data de admissão <span className="text-purple-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.admissionDate}
                  onChange={handleInputChange('admissionDate')}
                  className={inputClasses}
                />
                {renderError('admissionDate')}
              </div>
              <div>
                <label className={labelClasses}>Regime</label>
                <select
                  value={formData.workRegime}
                  onChange={handleInputChange('workRegime')}
                  className={selectClasses}
                >
                  <option value="">Selecione</option>
                  {workRegimes.map((regime) => (
                    <option key={regime} value={regime}>
                      {regime}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClasses}>
                  salário base (R$) <span className="text-purple-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.baseSalary}
                  onChange={handleInputChange('baseSalary')}
                  placeholder="0,00"
                  min="0"
                  step="0.01"
                  className={inputClasses}
                />
                {renderError('baseSalary')}
              </div>
            </div>
          </section>
          <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-lg bg-emerald-500/10">
                <Gift className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Benefícios</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Configure todos os incentivos oferecidos
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3 md:col-span-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 p-4 bg-gray-50 dark:bg-[#1a2942]">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-3 text-sm font-medium text-gray-900 dark:text-white">
                    <input
                      type="checkbox"
                      checked={formData.hasTransportVoucher}
                      onChange={handleCheckboxChange('hasTransportVoucher')}
                      className="w-5 h-5 text-purple-500 rounded border-gray-300 focus:ring-purple-500"
                    />
                    Vale-transporte
                  </label>
                  <input
                    type="number"
                    value={formData.transportDiscount}
                    onChange={handleInputChange('transportDiscount')}
                    placeholder="% desconto"
                    min="0"
                    max="6"
                    step="0.1"
                    disabled={!formData.hasTransportVoucher}
                    className={`${inputClasses} w-40 ${!formData.hasTransportVoucher ? 'opacity-60 cursor-not-allowed' : ''}`}
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Informe o percentual de desconto aplicado sobre o salário.
                </p>
              </div>
              <div>
                <label className={labelClasses}>Vale-refeição (R$)</label>
                <input
                  type="number"
                  value={formData.mealVoucher}
                  onChange={handleInputChange('mealVoucher')}
                  placeholder="600,00"
                  min="0"
                  step="0.01"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Vale-alimentação (R$)</label>
                <input
                  type="number"
                  value={formData.foodVoucher}
                  onChange={handleInputChange('foodVoucher')}
                  placeholder="400,00"
                  min="0"
                  step="0.01"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Plano de saúde - Nome</label>
                <input
                  type="text"
                  value={formData.healthPlanName}
                  onChange={handleInputChange('healthPlanName')}
                  placeholder="Ex: Amil Empresarial"
                  className={inputClasses}
                />
              </div>
              <div>
                <label className={labelClasses}>Plano de saúde - Cobertura</label>
                <input
                  type="text"
                  value={formData.healthPlanCoverage}
                  onChange={handleInputChange('healthPlanCoverage')}
                  placeholder="Nacional / Enfermaria"
                  className={inputClasses}
                />
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#1a2942]">
                <input
                  type="checkbox"
                  checked={formData.dentalPlan}
                  onChange={handleCheckboxChange('dentalPlan')}
                  className="w-5 h-5 text-purple-500 rounded border-gray-300 focus:ring-purple-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Plano odontológico</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Cobertura odontológica vinculada</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#1a2942]">
                <input
                  type="checkbox"
                  checked={formData.homeOfficeAllowance}
                  onChange={handleCheckboxChange('homeOfficeAllowance')}
                  className="w-5 h-5 text-purple-500 rounded border-gray-300 focus:ring-purple-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Auxílio home office</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Apoio mensal para trabalho remoto</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#1a2942]">
                <input
                  type="checkbox"
                  checked={formData.lifeInsurance}
                  onChange={handleCheckboxChange('lifeInsurance')}
                  className="w-5 h-5 text-purple-500 rounded border-gray-300 focus:ring-purple-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Seguro de vida</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Cobertura adicional para o colaborador</p>
                </div>
              </div>
            </div>
          </section>
          <div className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">Revisões e ações</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Após salvar, o colaborador ficar disponível em Funcionários.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleClear}
                className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-transparent hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
              >
                Limpar Formulário
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-semibold shadow-sm transition"
              >
                Salvar Funcionário
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};
export default CadastrarFuncionario;
