
import type { WordData } from '../data/words';

type LaneProps = {
  currentWord: WordData | null;
  wordTimeLeft: number;
  maxWordTime: number;
};

export const Lane: React.FC<LaneProps> = ({ currentWord, wordTimeLeft, maxWordTime }) => {
  // 1.0 (開始) -> 0.0 (終了)
  const progress = maxWordTime > 0 ? Math.max(0, wordTimeLeft / maxWordTime) : 0;
  
  // 右(100%) から 左(-20%) へ流れるようにする
  const leftPosition = progress * 120 - 20; 

  return (
    <div className="lane-container">
      {/* レーンの背景（黒いベルトなど） */}
      <div className="lane-belt" />
      
      {currentWord && (
        <div 
          className="sushi-plate" 
          style={{ left: `${leftPosition}%` }}
        >
          <div className="sushi-visual">🍣</div>
          <div className="sushi-word">
            <span className="sushi-text">{currentWord.text}</span>
          </div>
        </div>
      )}
    </div>
  );
};
