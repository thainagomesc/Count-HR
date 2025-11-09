import React from 'react';
import { Helmet } from 'react-helmet';
import { FileDown, FileText } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

const Reports = () => {
  const { toast } = useToast();

  const generateReport = (type) => {
    toast({
      title: "Relatório em Geração",
      description: `Seu relatório ${type} está sendo preparado. Em breve estará disponível para download! 📊`,
    });
  };

  return (
    <>
      <Helmet>
        <title>Relatórios - Count HR</title>
        <meta name="description" content="Geração de relatórios e análises de RH" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Relatórios</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gere relatórios personalizados e análises</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileText className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Relatório de Folha</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Exportação completa da folha de pagamento com todos os detalhes de custos e encargos.
            </p>
            <Button onClick={() => generateReport('Folha de Pagamento')} className="w-full bg-cyan-500 hover:bg-cyan-600">
              <FileDown className="w-4 h-4 mr-2" />
              Gerar CSV
            </Button>
          </div>

          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileText className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Relatório de Funcionários</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Lista completa de colaboradores com informações detalhadas de cada um.
            </p>
            <Button onClick={() => generateReport('Funcionários')} className="w-full bg-cyan-500 hover:bg-cyan-600">
              <FileDown className="w-4 h-4 mr-2" />
              Gerar CSV
            </Button>
          </div>

          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileText className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Relatório de KPIs</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Análise executiva com todos os indicadores de desempenho de RH.
            </p>
            <Button onClick={() => generateReport('KPIs Executivos')} className="w-full bg-cyan-500 hover:bg-cyan-600">
              <FileDown className="w-4 h-4 mr-2" />
              Gerar PDF
            </Button>
          </div>

          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileText className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Relatório de Absenteísmo</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Análise detalhada de faltas e ausências por departamento e período.
            </p>
            <Button onClick={() => generateReport('Absenteísmo')} className="w-full bg-cyan-500 hover:bg-cyan-600">
              <FileDown className="w-4 h-4 mr-2" />
              Gerar CSV
            </Button>
          </div>

          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileText className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Relatório de Turnover</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Análise de rotatividade com motivos de desligamento e tendências.
            </p>
            <Button onClick={() => generateReport('Turnover')} className="w-full bg-cyan-500 hover:bg-cyan-600">
              <FileDown className="w-4 h-4 mr-2" />
              Gerar PDF
            </Button>
          </div>

          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-cyan-500/10">
                <FileText className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Relatório Customizado</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Crie relatórios personalizados com os dados que você precisa.
            </p>
            <Button onClick={() => generateReport('Customizado')} className="w-full bg-cyan-500 hover:bg-cyan-600">
              <FileDown className="w-4 h-4 mr-2" />
              Configurar
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Reports;