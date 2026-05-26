// src/typingEngine.ts

const ROMAN_MAP: Record<string, string[]> = {
  'あ': ['a'], 'い': ['i'], 'う': ['u', 'wu'], 'え': ['e'], 'お': ['o'],
  'か': ['ka', 'ca'], 'き': ['ki'], 'く': ['ku', 'cu', 'qu'], 'け': ['ke'], 'こ': ['ko', 'co'],
  'さ': ['sa'], 'し': ['shi', 'si', 'ci'], 'す': ['su'], 'せ': ['se', 'ce'], 'そ': ['so'],
  'た': ['ta'], 'ち': ['chi', 'ti'], 'つ': ['tsu', 'tu'], 'て': ['te'], 'と': ['to'],
  'な': ['na'], 'に': ['ni'], 'ぬ': ['nu'], 'ね': ['ne'], 'の': ['no'],
  'は': ['ha'], 'ひ': ['hi'], 'ふ': ['fu', 'hu'], 'へ': ['he'], 'ほ': ['ho'],
  'ま': ['ma'], 'み': ['mi'], 'む': ['mu'], 'め': ['me'], 'も': ['mo'],
  'や': ['ya'], 'ゆ': ['yu'], 'よ': ['yo'],
  'ら': ['ra'], 'り': ['ri'], 'る': ['ru'], 'れ': ['re'], 'ろ': ['ro'],
  'わ': ['wa'], 'を': ['wo'], 'ん': ['nn', 'xn'],
  'が': ['ga'], 'ぎ': ['gi'], 'ぐ': ['gu'], 'げ': ['ge'], 'ご': ['go'],
  'ざ': ['za'], 'じ': ['ji', 'zi'], 'ず': ['zu'], 'ぜ': ['ze'], 'ぞ': ['zo'],
  'だ': ['da'], 'ぢ': ['di'], 'づ': ['du'], 'で': ['de'], 'ど': ['do'],
  'ば': ['ba'], 'び': ['bi'], 'ぶ': ['bu'], 'べ': ['be'], 'ぼ': ['bo'],
  'ぱ': ['pa'], 'ぴ': ['pi'], 'ぷ': ['pu'], 'ぺ': ['pe'], 'ぽ': ['po'],
  'きゃ': ['kya'], 'きゅ': ['kyu'], 'きょ': ['kyo'],
  'しゃ': ['sha', 'sya'], 'しゅ': ['shu', 'syu'], 'しょ': ['sho', 'syo'],
  'ちゃ': ['cha', 'tya', 'cya'], 'ちゅ': ['chu', 'tyu', 'cyu'], 'ちょ': ['cho', 'tyo', 'cyo'],
  'にゃ': ['nya'], 'にゅ': ['nyu'], 'にょ': ['nyo'],
  'ひゃ': ['hya'], 'ひゅ': ['hyu'], 'ひょ': ['hyo'],
  'みゃ': ['mya'], 'みゅ': ['myu'], 'みょ': ['myo'],
  'りゃ': ['rya'], 'りゅ': ['ryu'], 'りょ': ['ryo'],
  'ぎゃ': ['gya'], 'ぎゅ': ['gyu'], 'ぎょ': ['gyo'],
  'じゃ': ['ja', 'zya', 'jya'], 'じゅ': ['ju', 'zyu', 'jyu'], 'じょ': ['jo', 'zyo', 'jyo'],
  'びゃ': ['bya'], 'びゅ': ['byu'], 'びょ': ['byo'],
  'ぴゃ': ['pya'], 'ぴゅ': ['pyu'], 'ぴょ': ['pyo'],
  'ふぁ': ['fa'], 'ふぃ': ['fi'], 'ふぇ': ['fe'], 'ふぉ': ['fo'],
  'てぃ': ['thi'], 'でぃ': ['dhi'],
  'ー': ['-'], '、': [','], '。': ['.'], '！': ['!'], '？': ['?'], ' ': [' ']
};

// っ の単独入力用
const SOKUON_ALONES = ['xtu', 'xtsu', 'ltu', 'ltsu'];

export type KanaNode = {
  kana: string;
  romans: string[];
};

export class TypingEngine {
  public originalKana: string;
  public nodes: KanaNode[] = [];
  public currentNodeIndex: number = 0;
  
  // ユーザーの入力状態管理
  public typedRoman: string = ''; // 正しく打たれたローマ字の履歴
  public displayRomanCurrentNode: string = ''; // 現在のノードで画面に表示する想定のローマ字（一番短いものを表示候補にする等）

  constructor(kanaText: string) {
    this.originalKana = kanaText;
    this.nodes = this.parseKana(kanaText);
    this.updateDisplayRoman();
  }

  // ひらがな文字列を解析してノード配列を生成
  private parseKana(kana: string): KanaNode[] {
    const nodes: KanaNode[] = [];
    let i = 0;
    while (i < kana.length) {
      // 2文字の組み合わせ（きゃ、しゃ等）をチェック
      if (i + 1 < kana.length) {
        const twoChar = kana.substring(i, i + 2);
        if (ROMAN_MAP[twoChar]) {
          nodes.push({ kana: twoChar, romans: [...ROMAN_MAP[twoChar]] });
          i += 2;
          continue;
        }
      }
      // 1文字
      const singleChar = kana[i];
      if (singleChar === 'っ') {
        // 次の文字がある場合、その文字の子音をチェックする（遅延評価でもよいが、ここで生成する）
        nodes.push({ kana: 'っ', romans: [...SOKUON_ALONES] }); // 仮に単独入力だけ入れておく。後で調整。
      } else if (ROMAN_MAP[singleChar]) {
        nodes.push({ kana: singleChar, romans: [...ROMAN_MAP[singleChar]] });
      } else {
        // 未定義の文字はそのまま
        nodes.push({ kana: singleChar, romans: [singleChar] });
      }
      i++;
    }

    // 「っ」と「ん」の特殊処理
    for (let j = 0; j < nodes.length; j++) {
      if (nodes[j].kana === 'っ' && j + 1 < nodes.length) {
        const nextNode = nodes[j + 1];
        // 次のノードの各ローマ字候補の最初の子音を取得
        const firstConsonants = nextNode.romans.map(r => r[0]).filter(c => /[a-z]/.test(c) && !/[aiueo]/.test(c));
        const uniqueConsonants = Array.from(new Set(firstConsonants));
        nodes[j].romans.push(...uniqueConsonants);
      }
    }

    return nodes;
  }

  // 1回のキー入力に対する処理
  // return: true (正解), false (不正解)
  public inputKey(key: string): boolean {
    if (this.isFinished()) return false;

    key = key.toLowerCase();
    const currentNode = this.nodes[this.currentNodeIndex];

    // 「ん」の省略打鍵（n1回で次の子音へ）
    // 現在が「ん」で、まだ何も打ってない、かつ、キーが 'n' 以外で、かつ、次のノードでそのキーが受け付けられる場合
    if (currentNode.kana === 'ん' && this.displayRomanCurrentNode.length > 0 && currentNode.romans.includes('n')) {
      // 既に 'n' を1回打っている状態で、もう一回 'n' が来たら通常処理（'nn' の消費）。
      // しかし、'n' を1回打っていて、次のキーが子音（例: k）だったら「ん」を完了させて次へ進む。
      // ...という処理は少し複雑なので、簡単に：
    }

    // 現在のノードに対して入力を試みる
    let matched = false;
    let nextRomans: string[] = [];

    // 'ん' で 'n' が1回打たれた後の特別処理
    // currentNode.romans の中に 'n' がある（すでに1つ n が打たれて残りが n または空）場合、
    // 次の文字への先行入力（子音）を許容する
    if (currentNode.kana === 'ん' && currentNode.romans.includes('n') && key !== 'n' && key !== 'y' && !['a','i','u','e','o'].includes(key)) {
       // 次のノードの先頭文字かチェック
       if (this.currentNodeIndex + 1 < this.nodes.length) {
         const nextNode = this.nodes[this.currentNodeIndex + 1];
         if (nextNode.romans.some(r => r.startsWith(key))) {
           // 現在の「ん」を強制完了させる
           this.currentNodeIndex++;
           this.updateDisplayRoman();
           return this.inputKey(key); // 再帰呼び出しで次のノードとして処理
         }
       }
    }

    for (const roman of currentNode.romans) {
      if (roman.startsWith(key)) {
        matched = true;
        const remainder = roman.substring(1);
        if (remainder === '') {
          // このローマ字パターンは完全に消費された
          // nextRomans を空にすれば完了扱いになる
          nextRomans = [];
          break; // 1つでも完全一致すればノード完了
        } else {
          nextRomans.push(remainder);
        }
      }
    }

    if (matched) {
      this.typedRoman += key;
      if (nextRomans.length === 0) {
        // ノード完了
        this.currentNodeIndex++;
        // もし「ん」を打っている途中で、特別に 'n' を許容する状態を作るため、
        // 初期状態で「ん」のromansに 'n' を入れておく。
      } else {
        // ノード続行
        currentNode.romans = nextRomans;
      }
      this.updateDisplayRoman();
      return true;
    }

    // 「ん」の n 1回打ち許容の初期設定（最初の入力で n が打たれたら、残りの候補に 'n' を追加しておく。そうすれば上で先行入力の処理に入る）
    if (currentNode.kana === 'ん' && key === 'n') {
      const isFirstN = currentNode.romans.some(r => r.startsWith('nn'));
      if (isFirstN) {
         currentNode.romans = ['n', 'xn']; // 残り1打
         this.typedRoman += key;
         this.updateDisplayRoman();
         return true;
      }
    }

    return false; // 不正解
  }

  public isFinished(): boolean {
    return this.currentNodeIndex >= this.nodes.length;
  }

  // 表示用の残りのローマ字（一番短いものを選択）
  public getRemainingDisplayRoman(): string {
    if (this.isFinished()) return '';
    let result = '';
    
    for (let i = this.currentNodeIndex; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      // 最短のローマ字候補を選ぶ
      const shortest = node.romans.reduce((a, b) => a.length <= b.length ? a : b, node.romans[0]);
      result += shortest;
    }
    return result;
  }

  private updateDisplayRoman() {
    if (!this.isFinished()) {
      const node = this.nodes[this.currentNodeIndex];
      this.displayRomanCurrentNode = node.romans[0];
    } else {
      this.displayRomanCurrentNode = '';
    }
  }

  public getCompletedKana(): string {
    return this.nodes.slice(0, this.currentNodeIndex).map(n => n.kana).join('');
  }
  
  public getRemainingKana(): string {
    return this.nodes.slice(this.currentNodeIndex).map(n => n.kana).join('');
  }
}
