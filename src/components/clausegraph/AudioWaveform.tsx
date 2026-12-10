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
      className="fixed bottom-4 left-1/2 z-[9990] flex w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-3 rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2 text-[#111111] shadow-[4px_4px_0_#111111] sm:bottom-6"
    >
      <div className="flex items-center gap-2 shrink-0">
        {isListening ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFD1E3] text-[#D9391E]">
            <Mic className="h-4 w-4" />
          </div>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#111111] bg-[#8FE3B8] text-[#111111]">
            <Volume2 className="h-4 w-4" />
          </div>
        )}

        <div className="hidden xs:flex items-center gap-1 h-5 px-1">
          <span
            className="w-1 rounded-full bg-[#0B7A4B]"
            style={{ height: playbackState === "speaking" || isListening ? "14px" : "6px" }}
          />
          <span
            className="w-1 rounded-full bg-[#111111]"
            style={{ height: playbackState === "speaking" || isListening ? "18px" : "8px" }}
          />
          <span
            className="w-1 rounded-full bg-[#0B7A4B]"
            style={{ height: playbackState === "speaking" || isListening ? "12px" : "5px" }}
          />
          <span
            className="w-1 rounded-full bg-[#111111]"
            style={{ height: playbackState === "speaking" || isListening ? "16px" : "9px" }}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B7A4B] truncate">
            {isListening ? "Listening..." : "Audio Narration"}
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
            className="rounded-full border border-[#111111] bg-[#FBF6E6] px-2 py-0.5 font-mono text-[9px] font-bold text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer shrink-0"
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
          <p className="truncate text-[11px] text-[#4A4A4A]">{currentSpeechText}</p>
        )}
      </div>

      <div className="flex items-center gap-1.5 border-l-2 border-[#111111] pl-2.5 shrink-0">
        {!isListening && (
          <button
            type="button"
            onClick={togglePlaybackRate}
            className="min-h-[36px] rounded-full border-2 border-[#111111] bg-[#FBF6E6] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer"
            title="Toggle playback speed"
          >
            {voiceSettings.rate}x
          </button>
        )}
        {isListening ? (
          <button
            type="button"
            onClick={stopListening}
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#D9391E] text-white hover:opacity-90 transition-opacity cursor-pointer"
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
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFF08A] text-[#111111] hover:bg-[#8FE3B8] transition-colors cursor-pointer"
                title="Pause audio"
              >
                <Pause className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={resume}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#0B7A4B] text-white hover:opacity-90 transition-opacity cursor-pointer"
                title="Resume audio"
              >
                <Play className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={stop}
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FBF6E6] text-[#111111] hover:bg-[#FFD1E3] transition-colors cursor-pointer"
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
