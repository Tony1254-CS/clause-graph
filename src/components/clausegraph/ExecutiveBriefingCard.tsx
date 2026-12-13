import React, { useState } from "react";
import { Play, Pause, RotateCcw, Volume2, ChevronDown, ChevronUp, Radio } from "lucide-react";
import { useVoice } from "@/lib/voice.context";

interface ExecutiveBriefingProps {
  contractCount?: number;
  totalValuationUsd?: number;
  criticalIssuesCount?: number;
  exposureUsd?: number;
  healthScore?: number;
}

export function ExecutiveBriefingCard({
  contractCount = 9,
  criticalIssuesCount = 1,
  healthScore = 95,
}: ExecutiveBriefingProps) {
  const { speak, stop, pause, resume, playbackState, activeSpeechId } = useVoice();
  const [showTranscript, setShowTranscript] = useState(false);

  const BRIEFING_ID = "executive-morning-briefing-daily";
  const isPlayingThis = activeSpeechId === BRIEFING_ID && playbackState === "speaking";
  const isPausedThis = activeSpeechId === BRIEFING_ID && playbackState === "paused";

  const briefingText =
    `Welcome to your ClauseGraph Executive Compliance Briefing. ` +
    `Today, ${contractCount} enterprise contracts are actively monitored across 66.9 million dollars in portfolio valuation. ` +
    `Critical attention: ${criticalIssuesCount} contract violates the Bangladesh Cyber Security Act framework by referencing the repealed Digital Security Act 2018 with 450 thousand dollars in direct financial exposure. ` +
    `On the statutory radar: EUR-Lex released a candidate update for DORA Article 30 ICT subcontracting rules overnight. ` +
    `Overall portfolio compliance health stands optimal at ${healthScore} percent. All automated surveillance feeds remain operational.`;

  const handlePlayToggle = () => {
    if (isPlayingThis) {
      pause();
    } else if (isPausedThis) {
      resume();
    } else {
      speak(briefingText, {
        id: BRIEFING_ID,
        rate: 1.02,
        pitch: 1.0,
      });
    }
  };

  const handleReplay = () => {
    stop();
    speak(briefingText, {
      id: BRIEFING_ID,
      rate: 1.02,
      pitch: 1.0,
    });
  };

  return (
    <div className="rounded-[32px] bg-[#C7E3DE] p-6 text-[#082738]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {/* Left: Radio Badge & Info */}
        <div className="flex items-start gap-4 min-w-0">
          <div className="on-navy flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC]">
            {isPlayingThis ? (
              <Radio className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF8EC] px-3 py-0.5 text-xs font-medium text-[#082738]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#082738]" />
                Live voice intelligence
              </span>
              <span className="text-xs text-[#082738]/75">45s audio briefing</span>
            </div>

            <h3 className="font-editorial mt-2 text-xl leading-snug text-[#082738]">
              Executive Compliance Morning Briefing
            </h3>
            <p className="mt-1 text-sm text-[#082738]/75 line-clamp-1">
              AI General Counsel portfolio overview: statutory shocks, exposure triage, and health score.
            </p>
          </div>
        </div>

        {/* Right: Audio Play Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePlayToggle}
            className={`min-h-[48px] inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer ${
              isPlayingThis
                ? "on-navy bg-[#082738] text-[#FDF8EC]"
                : "bg-[#FDF8EC] text-[#082738]"
            }`}
          >
            {isPlayingThis ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                Pause briefing
              </>
            ) : isPausedThis ? (
              <>
                <Play className="h-4 w-4 fill-current" />
                Resume briefing
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Listen to briefing
              </>
            )}
          </button>

          {(isPlayingThis || isPausedThis) && (
            <button
              type="button"
              onClick={handleReplay}
              title="Replay from start"
              aria-label="Replay briefing from start"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            title={showTranscript ? "Hide transcript" : "View transcript"}
            className="min-h-[48px] rounded-full bg-[#FDF8EC] px-4 py-2 text-sm font-medium text-[#082738] hover:opacity-85 transition-opacity inline-flex items-center gap-1.5 cursor-pointer"
          >
            Transcript
            {showTranscript ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Transcript */}
      {showTranscript && (
        <div className="mt-5 rounded-[24px] border border-[#DEDBD1] bg-[#FDF8EC] p-5 text-sm leading-relaxed text-[#082738]">
          <p className="mb-1.5 text-xs font-medium text-[#082738]/70">
            Synthesized narration transcript
          </p>
          {briefingText}
        </div>
      )}
    </div>
  );
}
