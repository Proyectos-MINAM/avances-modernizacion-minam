import type { Metadata } from 'next';
import ExecutiveReport from '@/components/executive-report';
import '@/components/executive-report.css';

export const metadata: Metadata = {
  title: 'Centro de Reportes · Vista previa | MINAM',
  description: 'Propuesta visual de informe ejecutivo sobre la modernización institucional del Sector Ambiente.',
};

export default function ReporteriaPage() {
  return <ExecutiveReport />;
}
