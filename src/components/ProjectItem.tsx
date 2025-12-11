import React from "react";
import {motion} from "framer-motion";
import {clsx, type ClassValue} from "clsx";
import {twMerge} from "tailwind-merge";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ProjectScore {
  name: string;
  score: number;
  rank: number;
}

interface ProjectItemProps {
  project: ProjectScore;
  totalVotes: number;
}

export function ProjectItem({project, totalVotes}: ProjectItemProps) {
  return (
    <motion.div
      layout
      initial={{opacity: 0, y: 20}}
      animate={{opacity: 1, y: 0}}
      transition={{type: "spring", stiffness: 300, damping: 30}}
      className={cn(
        "relative bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-700 flex items-center gap-4",
        project.rank <= 3 && project.score > 0
          ? "border-l-4"
          : "border-l-4 border-l-transparent",
        project.rank === 1 && project.score > 0
          ? "border-l-yellow-400 bg-yellow-900/10"
          : project.rank === 2 && project.score > 0
          ? "border-l-gray-400"
          : project.rank === 3 && project.score > 0
          ? "border-l-amber-600"
          : ""
      )}
    >
      <div
        className={cn(
          "w-12 h-12 flex items-center justify-center rounded-full font-bold text-xl",
          project.rank === 1 && project.score > 0
            ? "bg-yellow-900/30 text-yellow-400"
            : project.rank === 2 && project.score > 0
            ? "bg-slate-700 text-gray-300"
            : project.rank === 3 && project.score > 0
            ? "bg-orange-900/30 text-orange-400"
            : "bg-slate-900 text-slate-500"
        )}
      >
        {project.rank}
      </div>

      <div className='flex-1'>
        <h3 className='font-bold text-lg text-white'>{project.name}</h3>
        {/* Progress Bar Background */}
        <div className='h-2 bg-slate-700 rounded-full mt-2 overflow-hidden'>
          <motion.div
            className='h-full bg-blue-500 rounded-full'
            initial={{width: 0}}
            animate={{
              width: `${
                totalVotes > 0
                  ? Math.min(100, (project.score / (totalVotes * 10)) * 100)
                  : 0
              }%`,
            }}
            transition={{type: "spring", bounce: 0}}
          />
        </div>
      </div>

      <div className='text-right min-w-[80px]'>
        <div className='text-2xl font-bold text-blue-400'>
          <motion.span>{project.score}</motion.span>
        </div>
        <div className='text-xs text-gray-500 font-medium'>PKT</div>
      </div>
    </motion.div>
  );
}

