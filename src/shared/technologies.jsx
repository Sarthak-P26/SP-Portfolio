// Built-in technology logos shared by project editors and portfolio displays.
import { SiReact, SiPython, SiJavascript, SiTypescript, SiFirebase, SiFlutter, SiDart, SiHtml5, SiNodedotjs, SiMysql, SiMongodb, SiGit, SiGithub, SiVite, SiPandas, SiNumpy } from 'react-icons/si';
import { FaCss3Alt } from 'react-icons/fa';
import { FaAws } from 'react-icons/fa';
import { catalogIcons } from './technologyCatalog.js';
import { SiC, SiCplusplus, SiPostgresql, SiDocker, SiKubernetes, SiLinux, SiGooglecloud,
  SiBootstrap, SiTailwindcss, SiNextdotjs, SiExpress, SiFastapi, SiDjango, SiFlask,
  SiScikitlearn, SiPytorch, SiTensorflow, SiJupyter, SiFigma, SiRedis, SiSupabase,
  SiAngular, SiVuedotjs, SiDotnet } from 'react-icons/si';

export const technologyLogos = {
  React: SiReact, Python: SiPython, JavaScript: SiJavascript, TypeScript: SiTypescript,
  Firebase: SiFirebase, Flutter: SiFlutter, Dart: SiDart, HTML: SiHtml5, CSS: FaCss3Alt,
  'Node.js': SiNodedotjs, MySQL: SiMysql, MongoDB: SiMongodb, Git: SiGit,
  GitHub: SiGithub, Vite: SiVite, pandas: SiPandas, NumPy: SiNumpy,
  C: SiC, 'C++': SiCplusplus, PostgreSQL: SiPostgresql, Docker: SiDocker,
  Kubernetes: SiKubernetes, Linux: SiLinux, AWS: FaAws, 'Google Cloud': SiGooglecloud,
  Bootstrap: SiBootstrap, 'Tailwind CSS': SiTailwindcss, 'Next.js': SiNextdotjs,
  Express: SiExpress, FastAPI: SiFastapi, Django: SiDjango, Flask: SiFlask,
  'scikit-learn': SiScikitlearn, PyTorch: SiPytorch, TensorFlow: SiTensorflow,
  Jupyter: SiJupyter, Figma: SiFigma, Redis: SiRedis, Supabase: SiSupabase,
  Angular: SiAngular, Vue: SiVuedotjs, '.NET': SiDotnet, ...catalogIcons
};

const brandColors = {
  Python: '#3776ab', JavaScript: '#b39400', TypeScript: '#3178c6', React: '#087ea4',
  Firebase: '#d47700', Flutter: '#027dfd', Dart: '#0175c2', HTML: '#e34f26',
  CSS: '#1572b6', MySQL: '#00758f', Git: '#f05032', GitHub: '#24292f',
  NumPy: '#4d77cf', pandas: '#150458', Docker: '#2496ed', Figma: '#a259ff',
  'Power BI': '#d69d00', Matplotlib: '#2878a6', Seaborn: '#348a83',
  Tableau: '#1f5e94', 'Microsoft Excel': '#217346', SQL: '#496b91',
  'Machine learning': '#6554b6', 'Deep learning': '#6554b6', 'Data science': '#2878a6'
};

export function TechnologyIcon({ name, iconData }) {
  const key = Object.keys(technologyLogos).find(key => key.toLowerCase() === (name || '').trim().toLowerCase());
  const Icon = technologyLogos[key];
  if (key === 'Python') return <svg className="technology-icon" viewBox="0 0 32 32" aria-hidden="true">
    <path fill="#3776ab" d="M16 2c-7 0-7 3-7 7v3h8v1H6c-4 0-5 4-5 8s2 7 6 7h3v-4c0-4 3-7 7-7h6c3 0 5-2 5-6V8c0-4-4-6-12-6Z" />
    <circle fill="white" cx="13" cy="7" r="1.5" />
    <path fill="#ffd343" d="M16 30c7 0 7-3 7-7v-3h-8v-1h11c4 0 5-4 5-8s-1-6-4-7c2 2 2 5 2 7 0 4-2 7-6 7h-6c-4 0-6 3-6 7v4c1 1 3 1 5 1Z" />
    <circle fill="white" cx="19" cy="25" r="1.5" />
  </svg>;
  if (Icon) return <Icon className="technology-icon" style={{ color: brandColors[key] }} aria-hidden="true" />;
  if (iconData) return <img className="technology-icon" src={iconData} alt="" />;
  return <span className="technology-icon" aria-hidden="true">{(name || '?').charAt(0).toUpperCase()}</span>;
}
