export type WordData = {
  id: string;
  text: string; // 表示用テキスト（漢字混じり等）
  kana: string; // ふりがな（ひらがなのみ）
};

export const wordsList: WordData[] = [
  // 短い単語 (3000円コース相当)
  { id: '1', text: 'お茶', kana: 'おちゃ' },
  { id: '2', text: 'まぐろ', kana: 'まぐろ' },
  { id: '3', text: 'いくら', kana: 'いくら' },
  { id: '4', text: 'えんがわ', kana: 'えんがわ' },
  { id: '5', text: 'わさび', kana: 'わさび' },
  { id: '6', text: 'しょうゆ', kana: 'しょうゆ' },
  { id: '7', text: 'あがり', kana: 'あがり' },
  { id: '8', text: 'うに', kana: 'うに' },
  { id: '9', text: 'えび', kana: 'えび' },
  { id: '10', text: 'いか', kana: 'いか' },
  { id: '11', text: 'たこ', kana: 'たこ' },
  { id: '12', text: 'たまご', kana: 'たまご' },
  
  // 中くらいの単語 (5000円コース相当)
  { id: '101', text: '回転寿司', kana: 'かいてんずし' },
  { id: '102', text: 'お持ち帰り', kana: 'おもちかえり' },
  { id: '103', text: '特上寿司', kana: 'とくじょうすし' },
  { id: '104', text: '茶碗蒸し', kana: 'ちゃわんむし' },
  { id: '105', text: 'ねぎとろ', kana: 'ねぎとろ' },
  { id: '106', text: 'あぶりサーモン', kana: 'あぶりさーもん' },
  { id: '107', text: '大盛り無料', kana: 'おおもりむりょう' },
  { id: '108', text: '鉄火巻き', kana: 'てっかまき' },
  { id: '109', text: 'かっぱ巻き', kana: 'かっぱまき' },
  { id: '110', text: 'おてもと', kana: 'おてもと' },
  
  // 長めの単語 (10000円コース相当)
  { id: '201', text: '本まぐろ大とろ', kana: 'ほんまぐろおおとろ' },
  { id: '202', text: '本日のおすすめ', kana: 'ほんじつのおすすめ' },
  { id: '203', text: 'お皿を5枚入れる', kana: 'おさらをごまいいれる' },
  { id: '204', text: 'タッチパネルで注文', kana: 'たっちぱねるでちゅうもん' },
  { id: '205', text: 'わさび抜きでお願いします', kana: 'わさびぬきでおねがいします' },
  { id: '206', text: '期間限定キャンペーン', kana: 'きかんげんていきゃんぺーん' },
  { id: '207', text: '新鮮な魚介類を使用', kana: 'しんせんなぎょかいるいをしよう' },
  { id: '208', text: 'お会計をお願いします', kana: 'おかいけいをおねがいします' }
];

// ランダムにお題を取得する関数
export const getRandomWord = (): WordData => {
  const index = Math.floor(Math.random() * wordsList.length);
  return wordsList[index];
};
