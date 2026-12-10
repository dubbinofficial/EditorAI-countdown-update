/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ConfettiOverlay } from './components/ConfettiOverlay';
import {
  calculateCountdown,
  formatCountdownUnit,
  TARGET_DATE,
  type CountdownState,
} from './utils/countdown';

interface CountdownUnit {
  key: keyof Pick<CountdownState, 'years' | 'months' | 'days' | 'minutes' | 'seconds'>;
  label: string;
}

const COUNTDOWN_UNITS: CountdownUnit[] = [
  { key: 'years', label: 'Years' },
  { key: 'months', label: 'Months' },
  { key: 'days', label: 'Days' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' },
];

export default function App() {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    calculateCountdown(new Date(), TARGET_DATE),
  );

  useEffect(() => {
    if (countdown.isReached) {
      return;
    }

    let timeoutId: number | undefined;

    const tick = () => {
      const now = new Date();
      const next = calculateCountdown(now, TARGET_DATE);
      setCountdown(next);

      if (next.isReached) {
        return;
      }

      const msIntoSecond = now.getTime() % 1000;
      const delay = 1000 - msIntoSecond + 15;
      timeoutId = window.setTimeout(tick, delay);
    };

    const initialNow = new Date();
    const initialState = calculateCountdown(initialNow, TARGET_DATE);
    setCountdown(initialState);

    if (!initialState.isReached) {
      const msIntoSecond = initialNow.getTime() % 1000;
      const delay = 1000 - msIntoSecond + 15;
      timeoutId = window.setTimeout(tick, delay);
    }

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [countdown.isReached]);

  return (
    <div className="min-h-screen w-full bg-black text-white flex flex-col px-6 py-6 sm:px-8 sm:py-8">
      <ConfettiOverlay active={countdown.isReached} />
      <main className="flex-1 flex flex-col items-center justify-center py-8">
        <div className="w-full max-w-5xl flex flex-col items-center text-center">
          <h1 className="font-display text-white text-[clamp(4.25rem,16vw,13.5rem)] leading-[0.88] tracking-[-0.01em] select-none">
            EditorAI
          </h1>

          <p className="font-display text-white text-[clamp(1.65rem,4.5vw,3.9rem)] leading-none tracking-[0.01em] mt-3 sm:mt-4 md:mt-5 select-none">
            5-6-2028
          </p>

          <section
            aria-label="Countdown to 5-6-2028"
            className="mt-10 sm:mt-12 md:mt-14 pt-8 sm:pt-10 border-t border-white/15 w-full max-w-3xl"
          >
            <div className="flex flex-wrap justify-center gap-y-7 gap-x-8 sm:grid sm:grid-cols-5 sm:gap-x-4">
              {COUNTDOWN_UNITS.map((unit) => (
                <div key={unit.key} className="flex flex-col items-center min-w-[4.5rem] sm:min-w-0">
                  <span className="font-display tabular-nums text-white text-[clamp(2.25rem,4.5vw,3.5rem)] leading-none tracking-[0.01em]">
                    {formatCountdownUnit(countdown[unit.key])}
                  </span>
                  <span className="mt-2.5 text-sm font-medium tracking-[0.08em] text-neutral-400">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="w-full pt-4 grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
        <p className="max-w-md text-left text-[10px] leading-snug text-neutral-500 md:justify-self-start">
          EditorAI is a fan-made project and is not affiliated with, sponsored by, or endorsed by
          RobTop Games AB. This countdown reflects the release schedule for the EditorAI mod only
          and is not an official Geometry Dash update.
        </p>

        <div className="justify-self-center">
          <a
            href="https://discord.gg/G4A6FwAHGh"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join EditorAI on Discord"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-neutral-500 transition-colors duration-150 hover:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            <svg
              viewBox="0 0 127.14 96.36"
              fill="currentColor"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
            </svg>
          </a>
        </div>

        <div className="hidden md:block" aria-hidden="true" />
      </footer>
    </div>
  );
}
