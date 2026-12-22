import type { ReactNode } from 'react';
import type { AcademicLink } from '../types/team';
import { isSafeExternalUrl } from '../utils/security';
import {
  ArrowRightIcon,
  GoogleScholarIcon,
  LattesIcon,
  LinkedInIcon,
  OrcidIcon,
  ScopusIcon,
} from './Icons';

const SHORT_LABELS: Record<string, string> = {
  'Currículo Lattes': 'Lattes',
  'Google Scholar': 'Scholar',
};

export function getAcademicIcon(link: AcademicLink, size = 16): ReactNode {
  const props = { width: size, height: size };
  if (link.kind === 'lattes') return <LattesIcon {...props} />;
  if (link.kind === 'orcid') return <OrcidIcon {...props} />;
  if (link.kind === 'linkedin') return <LinkedInIcon {...props} />;
  if (link.label === 'Scopus') return <ScopusIcon {...props} />;
  return <GoogleScholarIcon {...props} />;
}

interface CardFooterProps {
  personName: string;
  links: AcademicLink[];
  profileLabel?: string;
  onOpenProfile?: () => void;
}

/** Rodapé único dos cards: mesmos links, na mesma ordem, em todas as seções. */
export function CardFooter({ personName, links, profileLabel, onOpenProfile }: CardFooterProps) {
  const safeLinks = links.filter((link) => isSafeExternalUrl(link.url));

  return (
    <div className="card-footer">
      {safeLinks.length > 0 ? (
        <ul className="card-links" aria-label={`Perfis acadêmicos de ${personName}`}>
          {safeLinks.map((link) => (
            <li key={`${link.kind}-${link.url}`}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-link"
                title={link.label}
                aria-label={`${SHORT_LABELS[link.label] ?? link.label} de ${personName} (abre em nova aba)`}
              >
                {getAcademicIcon(link, 14)}
                <span>{SHORT_LABELS[link.label] ?? link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <span className="card-links-empty">Links não informados</span>
      )}
      {onOpenProfile && (
        <button
          type="button"
          className="card-cta"
          aria-label={profileLabel}
          onClick={onOpenProfile}
        >
          <span>Perfil</span>
          <ArrowRightIcon width={14} height={14} />
        </button>
      )}
    </div>
  );
}
