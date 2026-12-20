import React from 'react';
import type { Skill } from '../types/index';
import { Icon } from './icons/index';

interface SkillCardProps {
  skill: Skill;
}

const SkillCard: React.FC<SkillCardProps> = ({ skill }) => {
  return (
    <div className="glass-card p-3.5 rounded-lg flex items-center gap-3">
      <div className="w-10 h-10 rounded-md bg-[#080c14] border border-slate-800 flex items-center justify-center text-slate-300 flex-shrink-0">
        <Icon svgString={skill.icon} className="w-5 h-5 flex items-center justify-center [&>svg]:w-5 [&>svg]:h-5 [&>svg]:max-w-full [&>svg]:max-h-full" />
      </div>

      <div className="flex flex-col min-w-0">
        <span className="text-xs sm:text-sm font-bold text-white truncate">
          {skill.name}
        </span>
        <span className="text-[10px] font-mono text-slate-400 mt-0.5">
          {skill.category}
        </span>
      </div>
    </div>
  );
};

export default SkillCard;
