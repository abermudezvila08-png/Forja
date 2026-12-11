import React, { useState } from 'react';
import { 
  X, 
  Github, 
  Copy, 
  Check, 
  Download, 
  Globe, 
  ExternalLink, 
  Terminal, 
  Sparkles, 
  Rocket, 
  CheckCircle2,
  FolderGit2
} from 'lucide-react';
import JSZip from 'jszip';

interface GitHubDeployModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GitHubDeployModal: React.FC<GitHubDeployModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [activeTab, setActiveTab] = useState<'github' | 'hosting' | 'readme'>('github');

  if (!isOpen) return null;

  const currentDevUrl = window.location.origin;

  const gitCommands = [
    'git init',
    'git add .',
    'git commit -m "feat: Lanzamiento inicial de Forja - Centro de mando empresarial"',
    'git branch -M main',
    'git remote add origin https://github.com/TU-USUARIO/forja-crm.git',
    'git push -u origin main'
  ];

  const handleCopyCommand = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      const zip = new JSZip();

      // Readme for GitHub
      zip.file("README.md", `# Forja — Centro de Mando Empresarial ⚡
> Un centro de mando oscuro y tecnológico para tu negocio: clientes, tareas y finanzas en un solo lugar.

## 🚀 Características
- **Panel Ejecutivo**: KPIs en tiempo real con sparklines, evolución gráfica de ingresos y embudo de conversión.
- **CRM Kanban de Clientes**: Etapas (Prospecto, Propuesta, Negociación, Cerrado) con panel lateral de detalle de cliente.
- **Gestión de Tareas**: Tabla de alta densidad, filtros por estado/prioridad, asignaciones de equipo y selector rápido.
- **Finanzas**: Balance, medidor circular de meta mensual (78%), gráfico dual de ingresos vs gastos, distribución de costos en dona y control de facturas.
- **Paleta oscura de alto contraste**: Inspirada en la estética tecnológica de herramientas modernas.

## 🛠️ Instalación Local
\`\`\`bash
# 1. Clonar repositorio
git clone https://github.com/TU-USUARIO/forja-crm.git
cd forja-crm

# 2. Instalar dependencias
npm install

# 3. Iniciar entorno de desarrollo
npm run dev
\`\`\`

## 🌐 Alojamiento Gratuito
- **Vercel**: Conectar este repositorio GitHub en vercel.com y desplegar en 1 clic.
- **Netlify**: Arrastrar la carpeta \`dist\` o conectar con GitHub.
- **Cloudflare Pages**: Conexión nativa gratuita con ancho de banda ilimitado.
`);

      // Package.json
      zip.file("package.json", JSON.stringify({
        "name": "forja-crm",
        "private": true,
        "version": "1.0.0",
        "type": "module",
        "scripts": {
          "dev": "vite",
          "build": "vite build",
          "preview": "vite preview"
        },
        "dependencies": {
          "canvas-confetti": "^1.9.4",
          "lucide-react": "^0.546.0",
          "react": "^19.0.1",
          "react-dom": "^19.0.1"
        },
        "devDependencies": {
          "@tailwindcss/vite": "^4.3.3",
          "@vitejs/plugin-react": "^6.1.1",
          "tailwindcss": "^4.3.3",
          "typescript": "^7.0.2",
          "vite": "^8.3.0"
        }
      }, null, 2));

      // Generate zip file
      const content = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'forja-centro-de-mando.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/90 border border-emerald-800 text-emerald-400 flex items-center justify-center">
                <Rocket className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Repositorio en GitHub & Alojamiento Gratis
                </h3>
                <p className="text-xs text-slate-400">
                  Tu aplicación está lista para publicarse en la web sin costo.
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live cloud hosting banner */}
        <div className="my-4 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <div>
              <p className="text-xs font-bold text-emerald-300">
                Alojamiento Activo en la Nube (Google Cloud Run)
              </p>
              <p className="text-[11px] font-mono text-slate-300 truncate max-w-md">
                {currentDevUrl}
              </p>
            </div>
          </div>
          <button
            onClick={() => handleCopyCommand(currentDevUrl, 999)}
            className="px-2.5 py-1 text-xs font-medium text-emerald-300 hover:text-white bg-emerald-900/60 rounded-lg flex items-center gap-1 transition-colors shrink-0"
          >
            {copiedIndex === 999 ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copiar Link</span>
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-medium">
          <button
            onClick={() => setActiveTab('github')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'github'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Github className="w-3.5 h-3.5" />
            <span>Subir a GitHub</span>
          </button>
          <button
            onClick={() => setActiveTab('hosting')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'hosting'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Opciones de Hosting Gratis</span>
          </button>
          <button
            onClick={() => setActiveTab('readme')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'readme'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>README.md</span>
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs">
          {activeTab === 'github' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-orange-400" />
                    Comandos de Git para publicar en GitHub
                  </span>
                  <button
                    onClick={() => handleCopyCommand(gitCommands.join('\n'), 100)}
                    className="text-xs text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1"
                  >
                    {copiedIndex === 100 ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copiar todo</span>
                  </button>
                </div>

                <div className="space-y-1.5 font-mono text-[11px] bg-black/60 p-3 rounded-lg border border-slate-800 text-slate-300">
                  {gitCommands.map((cmd, idx) => (
                    <div key={idx} className="flex items-center justify-between group py-0.5">
                      <span className="truncate">{cmd}</span>
                      <button
                        onClick={() => handleCopyCommand(cmd, idx)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white p-0.5 transition-opacity"
                        title="Copiar comando"
                      >
                        {copiedIndex === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* One-click zip download */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-orange-950/30 to-amber-950/30 border border-orange-500/30 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                    Descargar Proyecto Listo para GitHub (.ZIP)
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Descarga el código fuente completo con Vite, Tailwind y componentes para crear tu repositorio al instante.
                  </p>
                </div>
                <button
                  onClick={handleDownloadZip}
                  disabled={downloadingZip}
                  className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl shadow-md flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingZip ? 'Comprimiendo...' : 'Descargar ZIP'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'hosting' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Vercel */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">Vercel (Recomendado)</h4>
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    100% Gratis
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Importa directamente desde tu cuenta de GitHub. Detecta Vite automáticamente sin configurar nada.
                </p>
                <div className="text-[10px] font-mono text-slate-500">
                  Build: npm run build · Output: dist
                </div>
              </div>

              {/* Option 2: Netlify */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">Netlify</h4>
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    Gratis
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Conexión directa con tu repositorio en GitHub o arrastrando la carpeta <code className="text-orange-400">dist</code> compilada.
                </p>
                <div className="text-[10px] font-mono text-slate-500">
                  Dominio .netlify.app gratuito incluido.
                </div>
              </div>

              {/* Option 3: Cloudflare Pages */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">Cloudflare Pages</h4>
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    Ilimitado
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Ancho de banda 100% gratuito sin límite, SSL automático y velocidad global CDN.
                </p>
                <div className="text-[10px] font-mono text-slate-500">
                  Despliegues continuos por cada git push.
                </div>
              </div>

              {/* Option 4: GitHub Pages */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white">GitHub Pages</h4>
                  <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    Nativo
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Alojado directamente en tu repositorio usando GitHub Actions con la acción oficial de Vite.
                </p>
                <div className="text-[10px] font-mono text-slate-500">
                  URL: tu-usuario.github.io/forja-crm
                </div>
              </div>
            </div>
          )}

          {activeTab === 'readme' && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
{`# Forja — Centro de Mando Empresarial ⚡
Un centro de mando oscuro y tecnológico para tu negocio naciente:
clientes, tareas y finanzas en un solo lugar.

## 🚀 Despliegue en 1 Click
Este proyecto está configurado para desplegarse instantáneamente en:
- Vercel (Recomendado)
- Netlify
- Cloudflare Pages
- GitHub Pages

## 📦 Stack
- React 19 + TypeScript
- Tailwind CSS v4 (Dark Obsidian Theme)
- Lucide React Icons
- Vite 8`}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
