import { Play, Pause, RotateCcw, Volume2, Radio } from "lucide-react";
import { useVoice } from "@/lib/voice.context";

interface ExecutiveBriefingProps {
  contractCount: number;
  totalValuationUsd: number;
  criticalIssuesCount: number;
  exposureUsd: number;
  atRiskCount: number;
}

export function ExecutiveBriefingCard({
  contractCount,
  totalValuationUsd,
  criticalIssuesCount,
  exposureUsd,
  atRiskCount,
}: ExecutiveBriefingProps) {
  const { speak, stop, pause, resume, playbackState, activeSpeechId } = useVoice();

  const BRIEFING_ID = "executive-morning-briefing-daily";
  const isPlayingThis = activeSpeechId === BRIEFING_ID && playbackState === "speaking";
  const isPausedThis = activeSpeechId === BRIEFING_ID && playbackState === "paused";

  const dollars = (n: number) => `${Math.round(n).toLocaleString("en-US")} dollars`;
  const briefingText = [
    "Welcome to your ClauseGraph briefing.",
    `You have ${contractCount} ${contractCount === 1 ? "contract" : "contracts"} worth ${dollars(totalValuationUsd)}.`,
    atRiskCount > 0
      ? `Your latest simulation found ${atRiskCount} at risk, worth ${dollars(exposureUsd)}.`
      : "No contract is currently flagged as at risk.",
    criticalIssuesCount > 0
      ? `${criticalIssuesCount} ${criticalIssuesCount === 1 ? "item is" : "items are"} waiting for your review.`
      : "Nothing is waiting for your review.",
  ].join(" ");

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
        <div className="flex items-center gap-4 min-w-0">
          <div className="on-navy flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC]">
            {isPlayingThis ? <Radio className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF8EC] px-3 py-0.5 text-xs font-medium text-[#082738]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#082738]" />
                Live voice intelligence
              </span>
            </div>

            <h3 className="font-editorial mt-2 text-xl leading-snug text-[#082738]">
              Executive Compliance Morning Briefing
            </h3>
          </div>
        </div>

        {/* Right: Audio Play Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePlayToggle}
            className={`min-h-[48px] inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer ${
              isPlayingThis ? "on-navy bg-[#082738] text-[#FDF8EC]" : "bg-[#FDF8EC] text-[#082738]"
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
        </div>
      </div>
    </div>
  );
}
