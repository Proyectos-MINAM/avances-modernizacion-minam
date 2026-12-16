import type { Metadata } from 'next';
import ExecutiveReport from '@/components/executive-report';
import Dashboard from '@/components/dashboard';
import '@/components/executive-report.css';

export const metadata: Metadata = {
  title: 'Centro de Reportes Ejecutivos | MIA · MINAM',
  description: 'Informe ejecutivo visual sobre el proceso de modernización institucional del Sector Ambiente, con fuentes y fechas de corte.',
};

export const dynamic='force-dynamic';
export default function ReporteriaPage() {
  return <Dashboard section="reporteria"><ExecutiveReport /></Dashboard>;
}
