import { mockEmployees } from './mockEmployees';

export const calculatePayroll = (month = new Date().getMonth()) => {
  const payrollData = mockEmployees.map(emp => {
    const { baseSalary, benefits } = emp;
    const totalBenefits = Object.values(benefits).reduce((sum, val) => sum + val, 0);
    const inss = baseSalary * 0.11;
    const fgts = baseSalary * 0.08;
    const grossTotal = baseSalary + totalBenefits + fgts;
    const netTotal = baseSalary + totalBenefits - inss;

    return {
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      baseSalary,
      benefits: totalBenefits,
      inss: Math.round(inss),
      fgts: Math.round(fgts),
      grossTotal: Math.round(grossTotal),
      netTotal: Math.round(netTotal)
    };
  });

  const summary = {
    totalBaseSalary: payrollData.reduce((sum, p) => sum + p.baseSalary, 0),
    totalBenefits: payrollData.reduce((sum, p) => sum + p.benefits, 0),
    totalInss: payrollData.reduce((sum, p) => sum + p.inss, 0),
    totalFgts: payrollData.reduce((sum, p) => sum + p.fgts, 0),
    totalGross: payrollData.reduce((sum, p) => sum + p.grossTotal, 0),
    totalNet: payrollData.reduce((sum, p) => sum + p.netTotal, 0)
  };

  return { payrollData, summary };
};