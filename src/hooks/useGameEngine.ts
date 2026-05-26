import { useState, useEffect, useCallback } from 'react';
import { TypingEngine } from '../typingEngine';
import type { WordData } from '../data/words';
import { getRandomWord } from '../data/words';

export type GameState = 'START' | 'PLAYING' | 'RESULT';

export type GameStateData = {
  state: GameState;
  score: number;
  totalTyped: number;
  missCount: number;
  globalTimeLeft: number;
  currentWord: WordData | null;
  engine: TypingEngine | null;
  wordTimeLeft: number; // そのお寿司が流れて消えるまでの残り時間(ms)
  maxWordTime: number;
};

export const useGameEngine = (onWordComplete: (word: string) => void) => {
  const [state, setState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [totalTyped, setTotalTyped] = useState(0);
  const [missCount, setMissCount] = useState(0);
  const [globalTimeLeft, setGlobalTimeLeft] = useState(60); // 60秒
  const [currentWord, setCurrentWord] = useState<WordData | null>(null);
  const [engine, setEngine] = useState<TypingEngine | null>(null);
  const [wordTimeLeft, setWordTimeLeft] = useState(0);
  const [maxWordTime, setMaxWordTime] = useState(1);

  const startGame = useCallback(() => {
    setState('PLAYING');
    setScore(0);
    setTotalTyped(0);
    setMissCount(0);
    setGlobalTimeLeft(60);
    nextWord();
  }, []);

  const nextWord = useCallback(() => {
    const word = getRandomWord();
    setCurrentWord(word);
    setEngine(new TypingEngine(word.kana));
    
    // 文字数に応じて制限時間を決める (例: 1文字あたり1000ms + 2000ms)
    const time = word.kana.length * 800 + 2000;
    setWordTimeLeft(time);
    setMaxWordTime(time);
  }, []);

  // ゲームループ
  useEffect(() => {
    if (state !== 'PLAYING') return;

    const interval = setInterval(() => {
      setGlobalTimeLeft((prev) => {
        if (prev <= 1) {
          setState('RESULT');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state]);

  // お題のタイマーループ (60fps想定で更新)
  useEffect(() => {
    if (state !== 'PLAYING' || !currentWord) return;

    let lastTime = performance.now();
    let reqId: number;

    const loop = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;

      setWordTimeLeft((prev) => {
        const next = prev - dt;
        if (next <= 0) {
          // 時間切れ
          nextWord();
          return 0;
        }
        return next;
      });

      reqId = requestAnimationFrame(loop);
    };

    reqId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(reqId);
  }, [state, currentWord, nextWord]);

  // キー入力処理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (state !== 'PLAYING' || !engine || !currentWord) return;
      if (e.key.length !== 1) return; // Shift等の修飾キーは無視
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      e.preventDefault();

      const success = engine.inputKey(e.key);
      if (success) {
        setTotalTyped((prev) => prev + 1);
        setScore((prev) => prev + 10); // 1文字10点
        
        // 強制再レンダリングのために新しいインスタンスにする必要はないが、状態をトリガーする
        setEngine(Object.assign(Object.create(Object.getPrototypeOf(engine)), engine));

        if (engine.isFinished()) {
          // 単語完了！
          onWordComplete(currentWord.text);
          setScore((prev) => prev + currentWord.kana.length * 20); // ボーナス
          nextWord();
        }
      } else {
        setMissCount((prev) => prev + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, engine, currentWord, onWordComplete, nextWord]);

  return {
    state,
    score,
    totalTyped,
    missCount,
    globalTimeLeft,
    currentWord,
    engine,
    wordTimeLeft,
    maxWordTime,
    startGame,
    setState
  };
};
