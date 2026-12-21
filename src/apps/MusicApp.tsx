import { useEffect, useRef, useState } from "react";
import {
    ChevronLeft,
    Heart,
    Pause,
    Play,
    SkipBack,
    SkipForward,
} from "lucide-react";
import { motion } from "motion/react";

import AppWindow from "../components/AppWindow";

import { texts } from "../config/texts";

interface MusicAppProps {
    onBack: () => void;
    onContinue: () => void;
    volume: number;
}

export default function MusicApp({
    onBack,
    onContinue,
    volume,
}: MusicAppProps) {
    const audioRef = useRef<HTMLAudioElement | null>(
        null,
    );

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = volume / 100;
    }, [volume]);

    const [isPlaying, setIsPlaying] =
        useState(false);

    const [progress, setProgress] =
        useState(0);

    const [duration, setDuration] =
        useState(0);

    const [liked, setLiked] =
        useState(false);

    const [loaded, setLoaded] =
        useState(false);

    useEffect(() => {
        const audio = audioRef.current;

        if (!audio) return;

        const handleLoadedMetadata = () => {
            setDuration(audio.duration);
            setLoaded(true);
        };

        const handleTimeUpdate = () => {
            setProgress(audio.currentTime);
        };

        const handleEnded = () => {
            setIsPlaying(false);
            setProgress(0);
        };

        audio.addEventListener(
            "loadedmetadata",
            handleLoadedMetadata,
        );

        audio.addEventListener(
            "timeupdate",
            handleTimeUpdate,
        );

        audio.addEventListener(
            "ended",
            handleEnded,
        );

        return () => {
            audio.removeEventListener(
                "loadedmetadata",
                handleLoadedMetadata,
            );

            audio.removeEventListener(
                "timeupdate",
                handleTimeUpdate,
            );

            audio.removeEventListener(
                "ended",
                handleEnded,
            );
        };
    }, []);

    const togglePlay = async () => {
        const audio = audioRef.current;

        if (!audio) return;

        if (audio.paused) {
            try {
                await audio.play();
                setIsPlaying(true);
            } catch {
                setIsPlaying(false);
            }
        } else {
            audio.pause();
            setIsPlaying(false);
        }
    };

    const seek = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const audio = audioRef.current;

        if (!audio) return;

        const time = Number(event.target.value);

        audio.currentTime = time;
        setProgress(time);
    };

    const formatTime = (time: number) => {
        if (!Number.isFinite(time)) {
            return "0:00";
        }

        const minutes = Math.floor(time / 60);

        const seconds = Math.floor(time % 60)
            .toString()
            .padStart(2, "0");

        return `${minutes}:${seconds}`;
    };

    return (
        <AppWindow
            title="Music"
            onBack={onBack}
        >
            <div className="music-app">
                <audio
                    ref={audioRef}
                    src={`${import.meta.env.BASE_URL}music/birthday-song.mp3`}
                    preload="metadata"
                />

                <motion.div
                    className={`music-art ${isPlaying
                            ? "music-art-playing"
                            : ""
                        }`}
                    initial={{
                        opacity: 0,
                        scale: 0.88,
                    }}
                    animate={{
                        opacity: 1,
                        scale: 1,
                    }}
                >
                    <img
                        src={`${import.meta.env.BASE_URL}music/cover.jpg`}
                        alt="Album cover"
                    />

                    <div className="music-art-glow" />
                </motion.div>

                <div className="music-info">
                    <div>
                        <h1>
                            {texts.music.songTitle}
                        </h1>

                        <p>
                            {texts.music.songSubtitle}
                        </p>
                    </div>

                    <button
                        className={`music-like ${liked
                                ? "music-liked"
                                : ""
                            }`}
                        onClick={() =>
                            setLiked((value) => !value)
                        }
                        aria-label={texts.music.likeAriaLabel}
                    >
                        <Heart
                            size={21}
                            fill={
                                liked
                                    ? "currentColor"
                                    : "none"
                            }
                        />
                    </button>
                </div>

                <div className="music-progress">
                    {loaded ? (
                        <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            value={progress}
                            onChange={seek}
                            aria-label={texts.music.progressAriaLabel}
                        />
                    ) : (
                        <div className="music-progress-loading" />
                    )}

                    <div className="music-times">
                        <span>
                            {formatTime(progress)}
                        </span>

                        <span>
                            {formatTime(duration)}
                        </span>
                    </div>
                </div>

                <div className="music-controls">
                    <button
                        aria-label={texts.music.prevAriaLabel}
                        disabled
                    >
                        <SkipBack size={21} />
                    </button>

                    <button
                        className="music-play-button"
                        onClick={togglePlay}
                        aria-label={
                            isPlaying
                                ? texts.music.pauseAriaLabel
                                : texts.music.playAriaLabel
                        }
                    >
                        {isPlaying ? (
                            <Pause
                                size={24}
                                fill="currentColor"
                            />
                        ) : (
                            <Play
                                size={24}
                                fill="currentColor"
                            />
                        )}
                    </button>

                    <button
                        aria-label={texts.music.nextAriaLabel}
                        disabled
                    >
                        <SkipForward size={21} />
                    </button>
                </div>

                <motion.button
                    className="music-next glass"
                    initial={{
                        opacity: 0,
                        y: 10,
                    }}
                    animate={{
                        opacity: 1,
                        y: 0,
                    }}
                    transition={{
                        delay: 0.6,
                    }}
                    onClick={onContinue}
                >
                    {texts.music.continue}
                    <ChevronLeft
                        size={16}
                        style={{
                            transform:
                                "rotate(180deg)",
                        }}
                    />
                </motion.button>
            </div>
        </AppWindow>
    );
}
