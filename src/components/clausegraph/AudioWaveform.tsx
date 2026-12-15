import { Volume2, Mic, Pause, Play, Square } from "lucide-react";
import { useVoice } from "@/lib/voice.context";

export function AudioWaveform() {
  const {
    playbackState,
    listeningState,
    stop,
    pause,
    resume,
    stopListening,
    currentSpeechText,
    voiceSettings,
    togglePlaybackRate,
    setVoicePersona,
  } = useVoice();

  const isSpeaking = playbackState === "speaking" || playbackState === "paused";
  const isListening = listeningState === "listening";

  if (!isSpeaking && !isListening) return null;

  return (
    <div
      role="region"
      aria-label="Audio Playback Bar"
      className="fixed bottom-4 left-1/2 z-[9990] flex w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] px-4 py-2.5 text-[#082738] sm:bottom-6"
    >
      <div className="flex items-center gap-2 shrink-0">
        {isListening ? (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4E5C3] text-[#082738]">
            <Mic className="h-4 w-4" />
          </div>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C7E3DE] text-[#082738]">
            <Volume2 className="h-4 w-4" />
          </div>
        )}

        <div className="hidden xs:flex items-center gap-1 h-5 px-1">
          <span
            className="w-1 rounded-full bg-[#082738]"
            style={{ height: playbackState === "speaking" || isListening ? "14px" : "6px" }}
          />
          <span
            className="w-1 rounded-full bg-[#082738]/60"
            style={{ height: playbackState === "speaking" || isListening ? "18px" : "8px" }}
          />
          <span
            className="w-1 rounded-full bg-[#082738]"
            style={{ height: playbackState === "speaking" || isListening ? "12px" : "5px" }}
          />
          <span
            className="w-1 rounded-full bg-[#082738]/60"
            style={{ height: playbackState === "speaking" || isListening ? "16px" : "9px" }}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-[#082738] truncate">
            {isListening ? "Listening..." : "Audio narration"}
          </span>
          <button
            type="button"
            onClick={() => {
              const next =
                voiceSettings.persona === "executive_female"
                  ? "executive_male"
                  : voiceSettings.persona === "executive_male"
                  ? "bengali_natural"
                  : "executive_female";
              setVoicePersona(next);
            }}
            className="rounded-full bg-[#EEEBE5] px-2.5 py-0.5 text-xs font-medium text-[#082738] hover:bg-[#C4E0EB] transition-colors cursor-pointer shrink-0"
            title="Click to cycle voice persona"
          >
            {voiceSettings.persona === "executive_female"
              ? "Aria"
              : voiceSettings.persona === "bengali_natural"
              ? "Bangla"
              : "Guy"}
          </button>
        </div>
        {currentSpeechText && (
          <p className="truncate text-xs text-[#082738]/70">{currentSpeechText}</p>
        )}
      </div>

      <div className="flex items-center gap-1.5 border-l border-[#DEDBD1] pl-2.5 shrink-0">
        {!isListening && (
          <button
            type="button"
            onClick={togglePlaybackRate}
            className="min-h-[36px] rounded-full bg-[#EEEBE5] px-2.5 py-0.5 text-xs font-medium text-[#082738] hover:bg-[#C4E0EB] transition-colors cursor-pointer"
            title="Toggle playback speed"
          >
            {voiceSettings.rate}x
          </button>
        )}
        {isListening ? (
          <button
            type="button"
            onClick={stopListening}
            className="on-navy flex h-10 w-10 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC] hover:opacity-90 transition-opacity cursor-pointer"
            title="Stop listening"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <>
            {playbackState === "speaking" ? (
              <button
                type="button"
                onClick={pause}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C4E0EB] text-[#082738] hover:bg-[#C7E3DE] transition-colors cursor-pointer"
                title="Pause audio"
              >
                <Pause className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={resume}
                className="on-navy flex h-10 w-10 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC] hover:opacity-90 transition-opacity cursor-pointer"
                title="Resume audio"
              >
                <Play className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={stop}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEEBE5] text-[#082738] hover:bg-[#F4E5C3] transition-colors cursor-pointer"
              title="Stop playback"
            >
              <Square className="h-3 w-3" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
