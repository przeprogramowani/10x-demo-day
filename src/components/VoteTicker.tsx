import React, {useState, useEffect, useRef} from "react";
import Papa from "papaparse";
import {motion, AnimatePresence} from "framer-motion";
import {Upload, Play, RefreshCw, AlertCircle, Trophy} from "lucide-react";
import {clsx, type ClassValue} from "clsx";
import {twMerge} from "tailwind-merge";
import {PROJECTS} from "../PROJECTS";

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types based on the CSV structure
// "Submission ID","Respondent ID","Submitted at","MIEJSCE 1 - 10 pkt.","MIEJSCE 2 - 5 pkt.","MIEJSCE 3 - 2 pkt."
interface RawVote {
  "Submission ID": string;
  "Respondent ID": string;
  "Submitted at": string;
  "MIEJSCE 1 - 10 pkt.": string;
  "MIEJSCE 2 - 5 pkt.": string;
  "MIEJSCE 3 - 2 pkt.": string;
}

interface Vote {
  id: string;
  respondentId: string;
  submittedAt: string;
  firstPlace: string;
  secondPlace: string;
  thirdPlace: string;
}

interface ProjectScore {
  name: string;
  score: number;
  rank: number;
}

const INITIAL_PROJECTS: ProjectScore[] = Object.values(PROJECTS).map(
  (name) => ({
    name,
    score: 0,
    rank: 0, // Will be calculated dynamically
  })
);

export default function VoteTicker() {
  const [projects, setProjects] = useState<ProjectScore[]>(INITIAL_PROJECTS);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [processing, setProcessing] = useState(false);
  const [currentVoteIndex, setCurrentVoteIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize ranks
  useEffect(() => {
    updateRanks(INITIAL_PROJECTS);
  }, []);

  const updateRanks = (currentProjects: ProjectScore[]) => {
    // Sort by score (descending)
    const sorted = [...currentProjects].sort((a, b) => b.score - a.score);
    // Assign ranks
    const ranked = sorted.map((p, index) => ({
      ...p,
      rank: index + 1,
    }));
    setProjects(ranked);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setProcessing(false);
    setCurrentVoteIndex(0);
    setProjects(INITIAL_PROJECTS.map((p) => ({...p, score: 0, rank: 0})));
    updateRanks(INITIAL_PROJECTS.map((p) => ({...p, score: 0})));

    Papa.parse<RawVote>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.error("CSV Errors:", results.errors);
          setError("Błąd parsowania pliku CSV. Sprawdź format.");
          return;
        }

        processRawVotes(results.data);
      },
      error: (err) => {
        console.error("Papa Parse Error:", err);
        setError("Nie udało się odczytać pliku.");
      },
    });
  };

  const processRawVotes = (rawVotes: RawVote[]) => {
    // Sort by "Submitted at" ascending
    const sortedRawVotes = [...rawVotes].sort((a, b) => {
      return (
        new Date(a["Submitted at"]).getTime() -
        new Date(b["Submitted at"]).getTime()
      );
    });

    const uniqueRespondents = new Set<string>();
    const validVotes: Vote[] = [];
    const skippedSubmissions: string[] = [];

    sortedRawVotes.forEach((raw) => {
      const respondentId = raw["Respondent ID"];
      const subId = raw["Submission ID"];

      // Rule 1: Skip if respondent already voted
      if (uniqueRespondents.has(respondentId)) {
        // console.log(`Skipping duplicate respondent: ${respondentId} (Submission: ${subId})`);
        return;
      }

      const p1 = raw["MIEJSCE 1 - 10 pkt."];
      const p2 = raw["MIEJSCE 2 - 5 pkt."];
      const p3 = raw["MIEJSCE 3 - 2 pkt."];

      // Rule 2: Skip if submission contains duplicated projects in rankings
      const projectSet = new Set([p1, p2, p3].filter(Boolean));
      if (projectSet.size !== 3) {
        console.warn(
          `Skipping submission ${subId} due to duplicate or missing projects: ${p1}, ${p2}, ${p3}`
        );
        skippedSubmissions.push(subId);
        return;
      }

      uniqueRespondents.add(respondentId);
      validVotes.push({
        id: subId,
        respondentId: respondentId,
        submittedAt: raw["Submitted at"],
        firstPlace: p1,
        secondPlace: p2,
        thirdPlace: p3,
      });
    });

    console.log(
      `Parsed ${rawVotes.length} rows. Valid votes: ${
        validVotes.length
      }. Skipped: ${rawVotes.length - validVotes.length}`
    );
    setVotes(validVotes);
  };

  // Animation Loop
  useEffect(() => {
    let interval: number | undefined;

    if (processing && currentVoteIndex < votes.length) {
      interval = window.setInterval(() => {
        processNextVote();
      }, 200); // 0.5 second per vote, adjust as needed
    } else if (currentVoteIndex >= votes.length) {
      setProcessing(false);
    }

    return () => clearInterval(interval);
  }, [processing, currentVoteIndex, votes]);

  const processNextVote = () => {
    if (currentVoteIndex >= votes.length) return;

    const vote = votes[currentVoteIndex];

    setProjects((prevProjects) => {
      const nextProjects = prevProjects.map((p) => ({...p}));

      // Helper to add score safely
      const addScore = (name: string, points: number) => {
        const project = nextProjects.find((p) => p.name === name);
        if (project) {
          project.score += points;
        }
      };

      addScore(vote.firstPlace, 10);
      addScore(vote.secondPlace, 5);
      addScore(vote.thirdPlace, 2);

      // Sort and Rank
      const sorted = nextProjects.sort((a, b) => b.score - a.score);
      return sorted.map((p, index) => ({
        ...p,
        rank: index + 1,
      }));
    });

    setCurrentVoteIndex((prev) => prev + 1);
  };

  const startCounting = () => {
    if (votes.length === 0) return;
    setProcessing(true);
  };

  const reset = () => {
    setProcessing(false);
    setCurrentVoteIndex(0);
    setProjects(INITIAL_PROJECTS.map((p) => ({...p, score: 0})));
    updateRanks(INITIAL_PROJECTS.map((p) => ({...p, score: 0})));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setVotes([]);
  };

  return (
    <div className='max-w-4xl mx-auto p-6 space-y-8'>
      <div className='bg-slate-800 rounded-xl shadow-lg p-6 space-y-6 border border-slate-700'>
        <h2 className='text-2xl font-bold text-white flex items-center gap-2'>
          <Trophy className='text-yellow-500' />
          10xDevs Demo Day
        </h2>

        {/* File Upload */}
        <div className='flex items-center gap-4'>
          <input
            type='file'
            accept='.csv'
            ref={fileInputRef}
            onChange={handleFileUpload}
            className='block w-full text-sm text-gray-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-slate-700 file:text-blue-400
                    hover:file:bg-slate-600
                    file:transition-colors
                '
          />
        </div>

        {error && (
          <div className='bg-red-900/20 text-red-400 p-3 rounded-md flex items-center gap-2 text-sm border border-red-900/50'>
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Controls */}
        <div className='flex gap-4'>
          <button
            onClick={startCounting}
            disabled={
              processing ||
              votes.length === 0 ||
              currentVoteIndex >= votes.length
            }
            className={cn(
              "flex-1 py-4 rounded-lg font-bold text-xl flex items-center justify-center gap-2 transition-all",
              processing || currentVoteIndex >= votes.length
                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-500 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            )}
          >
            <Play size={24} />
            POLICZ GŁOSY
          </button>

          <button
            onClick={reset}
            className='px-6 py-4 rounded-lg font-semibold text-gray-300 hover:bg-slate-700 transition-colors border border-slate-700 hover:border-slate-600'
            title='Zresetuj'
          >
            <RefreshCw size={24} />
          </button>
        </div>
      </div>

      {/* Leaderboard */}
      <div className='space-y-4'>
        <AnimatePresence>
          {projects.map((project) => (
            <motion.div
              key={project.name}
              layout
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{type: "spring", stiffness: 300, damping: 30}}
              className={cn(
                "relative bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-700 flex items-center gap-4",
                project.rank <= 3
                  ? "border-l-4"
                  : "border-l-4 border-l-transparent",
                project.rank === 1
                  ? "border-l-yellow-400 bg-yellow-900/10"
                  : project.rank === 2
                  ? "border-l-gray-400"
                  : project.rank === 3
                  ? "border-l-amber-600"
                  : ""
              )}
            >
              <div
                className={cn(
                  "w-12 h-12 flex items-center justify-center rounded-full font-bold text-xl",
                  project.rank === 1
                    ? "bg-yellow-900/30 text-yellow-400"
                    : project.rank === 2
                    ? "bg-slate-700 text-gray-300"
                    : project.rank === 3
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
                        votes.length > 0
                          ? Math.min(
                              100,
                              (project.score / (votes.length * 10)) * 100
                            )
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
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
