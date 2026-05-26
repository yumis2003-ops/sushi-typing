import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import Matter from 'matter-js';

export interface PhysicsAreaRef {
  dropWord: (word: string) => void;
  clear: () => void;
}

export const PhysicsArea = forwardRef<PhysicsAreaRef, {}>((_props, ref) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);

  useEffect(() => {
    if (!sceneRef.current) return;

    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Composite = Matter.Composite,
          Bodies = Matter.Bodies;

    // エンジン初期化
    const engine = Engine.create();
    engineRef.current = engine;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // レンダラー初期化
    const render = Render.create({
      element: sceneRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent'
      }
    });
    renderRef.current = render;

    // 床と壁
    const thickness = 60;
    const ground = Bodies.rectangle(width / 2, height + thickness / 2, width, thickness, { isStatic: true, render: { fillStyle: 'transparent' } });
    const leftWall = Bodies.rectangle(0 - thickness / 2, height / 2, thickness, height, { isStatic: true, render: { fillStyle: 'transparent' } });
    const rightWall = Bodies.rectangle(width + thickness / 2, height / 2, thickness, height, { isStatic: true, render: { fillStyle: 'transparent' } });

    Composite.add(engine.world, [ground, leftWall, rightWall]);

    // テキスト描画のフック
    Matter.Events.on(render, 'afterRender', () => {
      const context = render.context;
      const bodies = Composite.allBodies(engine.world);

      context.font = 'bold 24px "M PLUS Rounded 1c", sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';

      bodies.forEach((body) => {
        // カスタムプロパティ plugin.text があれば描画
        if (body.plugin && body.plugin.text) {
          const { x, y } = body.position;
          context.save();
          context.translate(x, y);
          context.rotate(body.angle);
          
          context.fillStyle = '#fff';
          context.fillText(body.plugin.text, 0, 0);
          
          context.restore();
        }
      });
    });

    Render.run(render);
    const runner = Runner.create();
    Runner.run(runner, engine);

    // リサイズハンドリング
    const handleResize = () => {
      render.canvas.width = window.innerWidth;
      render.canvas.height = window.innerHeight;
      Matter.Body.setPosition(ground, { x: window.innerWidth / 2, y: window.innerHeight + thickness / 2 });
      Matter.Body.setPosition(rightWall, { x: window.innerWidth + thickness / 2, y: window.innerHeight / 2 });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      Render.stop(render);
      Runner.stop(runner);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, []);

  useImperativeHandle(ref, () => ({
    dropWord: (word: string) => {
      if (!engineRef.current) return;
      
      const width = window.innerWidth;
      const x = width / 2 + (Math.random() - 0.5) * 200; // 画面中央付近からランダム
      const y = -50; // 画面上部外
      
      // 文字数に応じてブロックの幅を調整
      const boxWidth = Math.max(word.length * 24 + 40, 80);
      const boxHeight = 50;

      const body = Matter.Bodies.rectangle(x, y, boxWidth, boxHeight, {
        restitution: 0.6,
        friction: 0.8,
        density: 0.05,
        render: {
          fillStyle: '#e6a86e', // 木の板っぽい色
          strokeStyle: '#b87c4a',
          lineWidth: 2
        },
        plugin: {
          text: word
        }
      });

      // 少しランダムに回転させておく
      Matter.Body.setAngle(body, (Math.random() - 0.5) * 0.5);

      Matter.Composite.add(engineRef.current.world, body);
    },
    clear: () => {
      if (!engineRef.current) return;
      // 床と壁以外を削除
      const bodies = Matter.Composite.allBodies(engineRef.current.world);
      const toRemove = bodies.filter(b => !b.isStatic);
      Matter.Composite.remove(engineRef.current.world, toRemove);
    }
  }));

  return (
    <div 
      ref={sceneRef} 
      className="physics-area" 
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 10 }}
    />
  );
});
