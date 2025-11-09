const firstNames = ['João', 'Maria', 'Pedro', 'Ana', 'Carlos', 'Juliana', 'Rafael', 'Fernanda', 'Lucas', 'Rayssa', 'Bruno', 'Beatriz', 'Felipe', 'Larissa', 'Gustavo', 'Patricia', 'Rodrigo', 'Amanda', 'Thiago', 'Gabriela'];
const lastNames = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Gomes', 'Ferreira', 'Rodrigues', 'Almeida', 'Nascimento', 'Carvalho', 'Araújo', 'Ribeiro', 'Martins'];
const departments = ['Tecnologia', 'Vendas', 'Marketing', 'Operações', 'Financeiro', 'RH'];
const roles = {
  'Tecnologia': ['Desenvolvedor', 'Analista de Sistemas', 'DevOps', 'Tech Lead', 'QA'],
  'Vendas': ['Executivo de Vendas', 'Gerente de Contas', 'SDR', 'Account Manager'],
  'Marketing': ['Analista de Marketing', 'Designer', 'Social Media', 'Coordenador'],
  'Operações': ['Analista de Operações', 'Supervisor', 'Coordenador', 'Assistente'],
  'Financeiro': ['Analista Financeiro', 'Contador', 'Controller', 'Assistente'],
  'RH': ['Analista de RH', 'Assistente de RH', 'BP', 'Coordenador']
};
const contractTypes = ['CLT', 'PJ', 'Estágio'];
const statuses = ['Ativo', 'Ativo', 'Ativo', 'Ativo', 'Férias', 'Afastado'];

const generateEmployee = (id) => {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const department = departments[Math.floor(Math.random() * departments.length)];
  const role = roles[department][Math.floor(Math.random() * roles[department].length)];
  const contractType = contractTypes[Math.floor(Math.random() * contractTypes.length)];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  
  const baseSalary = contractType === 'Estágio' 
    ? 1500 + Math.random() * 1000
    : contractType === 'PJ'
    ? 8000 + Math.random() * 12000
    : 3000 + Math.random() * 12000;

  const admissionDate = new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);

  return {
    id,
    name: `${firstName} ${lastName}`,
    role,
    department,
    status,
    admissionDate: admissionDate.toISOString().split('T')[0],
    contractType,
    baseSalary: Math.round(baseSalary),
    benefits: {
      mealVoucher: contractType !== 'PJ' ? 600 : 0,
      healthPlan: contractType !== 'Estágio' ? 450 : 0,
      dentalPlan: contractType === 'CLT' ? 80 : 0,
      bonus: Math.random() > 0.7 ? Math.round(baseSalary * 0.1) : 0
    }
  };
};

export const mockEmployees = Array.from({ length: 100 }, (_, i) => generateEmployee(i + 1));