import Dashboard from '@/components/dashboard';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return [
    'cronograma',
    'ayuda-memoria',
    'mesas',
    'sesiones',
    'arboles-problemas',
    'diagnosticos',
    'cuadro-correspondencia',
    'cooperantes',
    'reuniones-cooperantes',
    'espacios-dialogo',
    'gobernanza',
    'resumen',
    'acuerdos',
    'propuestas',
  ].map((section) => ({ section }));
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  // Ruta retirada: no mostrar un formulario de registro, ni reutilizar una pantalla ajena.
  if (section === 'actualizar') notFound();
  return <Dashboard section={section} />;
}
