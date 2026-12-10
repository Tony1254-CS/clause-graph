import React, { useState } from "react";
import { Play, Pause, RotateCcw, Volume2, Sparkles, ChevronDown, ChevronUp, Radio } from "lucide-react";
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
  totalValuationUsd = 66970001,
  criticalIssuesCount = 1,
  exposureUsd = 450000,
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
    <div className="rounded-[24px] border-2 border-[#111111] bg-[#8FE3B8] p-4 sm:p-5 text-[#111111] shadow-[4px_4px_0_#111111]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Radio Badge & Info */}
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#0B7A4B] text-white">
            {isPlayingThis ? (
              <Radio className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#FFF08A] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0B7A4B]" />
                Live Voice Intelligence
              </span>
              <span className="font-mono text-[11px] font-bold text-[#111111]/80">45s Audio Briefing</span>
            </div>

            <h3 className="mt-1 font-display text-lg uppercase tracking-wide text-[#111111]">
              Executive Compliance Morning Briefing
            </h3>
            <p className="mt-0.5 text-xs text-[#111111]/85 line-clamp-1">
              AI General Counsel portfolio overview: Statutory shocks, exposure triage, and health score.
            </p>
          </div>
        </div>

        {/* Right: Audio Play Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePlayToggle}
            className={`min-h-[44px] inline-flex items-center gap-2 rounded-full border-2 border-[#111111] px-4 py-2 text-xs font-bold tracking-wide transition-colors cursor-pointer ${
              isPlayingThis
                ? "bg-[#0B7A4B] text-white"
                : "bg-[#FFFFFF] text-[#111111] hover:bg-[#FFF08A]"
            }`}
          >
            {isPlayingThis ? (
              <>
                <Pause className="h-3.5 w-3.5 fill-current" />
                Pause Briefing
              </>
            ) : isPausedThis ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Resume Briefing
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Listen to Briefing
              </>
            )}
          </button>

          {(isPlayingThis || isPausedThis) && (
            <button
              type="button"
              onClick={handleReplay}
              title="Replay from start"
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowTranscript((prev) => !prev)}
            title={showTranscript ? "Hide transcript" : "View transcript"}
            className="min-h-[44px] rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[#111111] hover:bg-[#FBF6E6] transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            Transcript
            {showTranscript ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Transcript */}
      {showTranscript && (
        <div className="mt-4 border-t-2 border-[#111111] pt-3 text-xs leading-relaxed text-[#111111] bg-[#FFFFFF] rounded-[16px] border-2 p-3.5 font-mono">
          <p className="text-[11px] text-[#0B7A4B] font-sans font-bold mb-1 uppercase tracking-wider">
            Synthesized Narration Transcript
          </p>
          {briefingText}
        </div>
      )}
    </div>
  );
}
