
import type { GameStateData } from '../hooks/useGameEngine';
import { Lane } from './Lane';

type GameScreenProps = {
  game: GameStateData;
};

export const GameScreen: React.FC<GameScreenProps> = ({ game }) => {
  const { score, globalTimeLeft, currentWord, engine, wordTimeLeft, maxWordTime } = game;

  if (!currentWord || !engine) return null;

  const completedKana = engine.getCompletedKana();
  const remainingKana = engine.getRemainingKana();
  const typedRoman = engine.typedRoman;
  const expectedRoman = engine.displayRomanCurrentNode + engine.getRemainingDisplayRoman().substring(engine.displayRomanCurrentNode.length); // 簡易的な残りローマ字表示

  return (
    <div className="game-screen">
      <div className="header">
        <div className="time-display">残り時間: {globalTimeLeft}秒</div>
        <div className="score-display">{score} 円分お得</div>
      </div>

      <div className="lane-area">
        <Lane currentWord={currentWord} wordTimeLeft={wordTimeLeft} maxWordTime={maxWordTime} />
      </div>

      <div className="typing-area">
        <div className="kana-display">
          <span className="typed">{completedKana}</span>
          <span className="untyped">{remainingKana}</span>
        </div>
        
        <div className="roman-display">
          <span className="typed">{typedRoman}</span>
          <span className="untyped">{expectedRoman}</span>
        </div>
      </div>
    </div>
  );
};
