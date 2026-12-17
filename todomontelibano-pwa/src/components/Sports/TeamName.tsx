import React from 'react';
import { teamShortName } from './teamNameHelpers';

type Props = {
  name?: string | null;
  abbreviation?: string | null;
  className?: string;
};

/** Abreviatura en móvil (< sm) y nombre completo desde sm. */
const TeamName: React.FC<Props> = ({ name, abbreviation, className = '' }) => {
  const fullName = (name || '').trim() || '—';
  return (
    <span className={className} title={fullName}>
      <span className="inline sm:hidden">{teamShortName(name, abbreviation)}</span>
      <span className="hidden sm:inline">{fullName}</span>
    </span>
  );
};

export default TeamName;
