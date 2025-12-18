import { Movie, User } from './types';

const storedUser = localStorage.getItem('currentUser');
export const CURRENT_USER: User = storedUser ? JSON.parse(storedUser) : {
  id: 0, // Guest ID
  name: '訪客',
  avatar: 'https://ui-avatars.com/api/?name=Guest&background=random',
};

export const MOCK_MOVIES: Movie[] = [
  {
    id: 'm-001',
    title: '賽博龐克 2099',
    description: '在雨勢永不停歇的反烏托邦未來，一名孤獨的駭客發現了一個威脅要改寫現實本身的陰謀。霓虹與黑色電影風格的視覺傑作。',
    thumbnailUrl: 'https://picsum.photos/seed/cyber/800/450',
    videoUrl: '#',
    genre: ['科幻', '驚悚', '動作'],
    director: 'Ridley V.',
    year: 2024,
    rating: 8.5,
    cast: ['基努 R.', '安娜 D.']
  },
  {
    id: 'm-002',
    title: '寂靜森林',
    description: '一部心理恐怖片，設定在一座聲音無法傳出的森林中。一群徒步旅行者必須在不說話的情況下交流，才能在依靠聲音狩獵的實體中生存下來。',
    thumbnailUrl: 'https://picsum.photos/seed/forest/800/450',
    videoUrl: '#',
    genre: ['恐怖', '懸疑'],
    director: 'Jordan P.',
    year: 2023,
    rating: 7.9,
    cast: ['艾蜜莉 B.', '約翰 K.']
  },
  {
    id: 'm-003',
    title: '極速狂飆',
    description: '地下街頭賽車遇上國際間諜活動。高強度的動作、極速跑車，以及一場發生在時速 200 英里下的驚天搶劫。',
    thumbnailUrl: 'https://picsum.photos/seed/cars/800/450',
    videoUrl: '#',
    genre: ['動作', '犯罪'],
    director: 'Justin L.',
    year: 2022,
    rating: 6.8,
    cast: ['馮 D.', '保羅 W.']
  },
  {
    id: 'm-004',
    title: '愛在巴黎',
    description: '一位麵包師和一位時裝設計師在暴風雨中的艾菲爾鐵塔下偶然相遇。一個關於錯過與第二次機會的溫馨故事。',
    thumbnailUrl: 'https://picsum.photos/seed/love/800/450',
    videoUrl: '#',
    genre: ['愛情', '劇情'],
    director: 'Greta G.',
    year: 2023,
    rating: 8.1,
    cast: ['提摩西 C.', '佛蘿倫絲 P.']
  },
  {
    id: 'm-005',
    title: '火星邊境',
    description: '火星上的第一個殖民地面臨滅絕級別的事件。科學與生存的結合，植物學家和工程師團隊與時間賽跑。',
    thumbnailUrl: 'https://picsum.photos/seed/mars/800/450',
    videoUrl: '#',
    genre: ['科幻', '冒險'],
    director: 'Christopher N.',
    year: 2025,
    rating: 9.0,
    cast: ['麥特 D.', '潔西卡 C.']
  },
  {
    id: 'm-006',
    title: '最後的武士道',
    description: '一部探索日本封建時代武士時代終結的史詩歷史劇。榮譽、責任與戰爭的變遷。',
    thumbnailUrl: 'https://picsum.photos/seed/samurai/800/450',
    videoUrl: '#',
    genre: ['動作', '歷史', '劇情'],
    director: 'Akira K.',
    year: 1954,
    rating: 9.2,
    cast: ['三船 T.']
  }
];