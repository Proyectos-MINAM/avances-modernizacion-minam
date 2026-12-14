import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'MIA | Modernización Institucional Ambiental · MINAM',description:'Sistema de seguimiento de la Modernización Institucional Ambiental del Ministerio del Ambiente',icons:{icon:'/mia-icon.png'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
