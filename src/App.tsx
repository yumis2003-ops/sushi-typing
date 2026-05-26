import { useRef, useCallback } from 'react';
import './App.css';
import { useGameEngine } from './hooks/useGameEngine';
import { PhysicsArea } from './components/PhysicsArea';
import type { PhysicsAreaRef } from './components/PhysicsArea';
import { GameScreen } from './components/GameScreen';

function App() {
  const physicsRef = useRef<PhysicsAreaRef>(null);

  const handleWordComplete = useCallback((word: string) => {
    physicsRef.current?.dropWord(word);
  }, []);

  const game = useGameEngine(handleWordComplete);

  const handleRestart = () => {
    physicsRef.current?.clear();
    game.startGame();
  };

  return (
    <div className="app-container">
      {/* 背景の物理演算エリア (z-index: 10) */}
      <PhysicsArea ref={physicsRef} />

      {/* UIレイヤー (z-index: 20) */}
      <div className="ui-layer">
        
        {/* スタート画面 */}
        {game.state === 'START' && (
          <div className="modal-screen">
            <h1 className="title">物理タイピング 寿司</h1>
            <p className="subtitle">〜打って積んでお腹いっぱい〜</p>
            <button className="btn-primary" onClick={game.startGame}>
              ゲームスタート
            </button>
            <div className="instructions">
              【遊び方】<br />
              画面に流れてくるお題をタイピングしてください。<br />
              打ち終わった単語は画面下に積み上がります！
            </div>
          </div>
        )}

        {/* ゲーム画面 */}
        {game.state === 'PLAYING' && (
          <GameScreen game={game} />
        )}

        {/* リザルト画面 */}
        {game.state === 'RESULT' && (
          <div className="modal-screen result-screen">
            <h1 className="title">結果発表</h1>
            <div className="result-stats">
              <div className="stat">お得になった金額: <span>{game.score}</span> 円</div>
              <div className="stat">正しく打ったキー: <span>{game.totalTyped}</span> 回</div>
              <div className="stat">ミスタイプ: <span>{game.missCount}</span> 回</div>
            </div>
            <button className="btn-primary" onClick={handleRestart}>
              もう一度プレイ
            </button>
            <div className="instructions">
              ※積み上がったお寿司（単語）はそのまま残ります！<br />
              たくさん積んで山にしよう！
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
