// Chooses a custom icon, a brand icon, or a first-letter fallback for a link.
import { FaLinkedin, FaEnvelope, FaGlobe, FaFilePdf } from 'react-icons/fa';
import { ExternalLink } from 'lucide-react';
import { SiGithub, SiX, SiInstagram, SiYoutube, SiLeetcode, SiKaggle, SiHackerrank, SiMedium, SiTelegram, SiWhatsapp } from 'react-icons/si';
const brandIcons = { GitHub: SiGithub, LinkedIn: FaLinkedin, 'X (Twitter)': SiX, X: SiX, Twitter: SiX, Instagram: SiInstagram, YouTube: SiYoutube, LeetCode: SiLeetcode, Kaggle: SiKaggle, HackerRank: SiHackerrank, Medium: SiMedium, Telegram: SiTelegram, WhatsApp: SiWhatsapp, Email: FaEnvelope, Website: FaGlobe, Resume: FaFilePdf };
export default function LinkIcon({ link }) {
  if (link.iconData) return <img className="social-brand-icon custom-link-icon" src={link.iconData} alt="" />;
  const Icon = brandIcons[link.type];
  if (Icon) return <Icon className="social-brand-icon" aria-hidden="true" />;
  return <span className="social-brand-icon" aria-hidden="true">{link.label?.trim()?.[0]?.toUpperCase() || <ExternalLink size={16} />}</span>;
}
