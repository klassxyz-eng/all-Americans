"use client";

import { useEffect, useRef, useState } from "react";

function useInView<T extends HTMLElement>() {
    const ref = useRef<T | null>(null);
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        if (!ref.current || isInView) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.4 }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [isInView]);

    return { ref, isInView } as const;
}

export function TypingText({
    text,
    delay = 0,
    speed = 60,
    className,
}: {
    text: string;
    delay?: number;
    speed?: number;
    className?: string;
}) {
    const { ref, isInView } = useInView<HTMLSpanElement>();
    const [visibleText, setVisibleText] = useState(text);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (!isInView || !isMounted) return;
        
        setVisibleText("");
        let currentIndex = 0;
        const words = text.split(" ");
        const timer = setTimeout(() => {
            const interval = setInterval(() => {
                currentIndex += 1;
                setVisibleText(words.slice(0, currentIndex).join(" "));
                if (currentIndex >= words.length) {
                    clearInterval(interval);
                }
            }, speed);
            return () => clearInterval(interval);
        }, delay);

        return () => clearTimeout(timer);
    }, [delay, isInView, isMounted, speed, text]);

    return (
        <span ref={ref} className={className}>
            {visibleText}
        </span>
    );
}
