// Built-in technology logos shared by project editors and portfolio displays.
import { SiReact, SiPython, SiJavascript, SiTypescript, SiFirebase, SiFlutter, SiDart, SiHtml5, SiNodedotjs, SiMysql, SiMongodb, SiGit, SiGithub, SiVite, SiPandas, SiNumpy } from 'react-icons/si';
import { FaCss3Alt } from 'react-icons/fa';

export const technologyLogos = {
  React: SiReact, Python: SiPython, JavaScript: SiJavascript, TypeScript: SiTypescript,
  Firebase: SiFirebase, Flutter: SiFlutter, Dart: SiDart, HTML: SiHtml5, CSS: FaCss3Alt,
  'Node.js': SiNodedotjs, MySQL: SiMysql, MongoDB: SiMongodb, Git: SiGit,
  GitHub: SiGithub, Vite: SiVite, pandas: SiPandas, NumPy: SiNumpy
};

export function TechnologyIcon({ name, iconData }) {
  const Icon = technologyLogos[Object.keys(technologyLogos).find(key => key.toLowerCase() === name.toLowerCase())];
  if (iconData) return <img className="technology-icon" src={iconData} alt="" />;
  if (Icon) return <Icon className="technology-icon" aria-hidden="true" />;
  return <span className="technology-icon" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>;
}
