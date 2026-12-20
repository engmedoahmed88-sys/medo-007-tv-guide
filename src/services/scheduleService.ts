import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { CHANNELS } from '../data/channels';
import {
  CategoryId,
  DataConfidence,
  MovieShowtime,
  SchedulePayload,
} from '../types/schedule';

interface ShowTemplate {
  title: string;
  arabicTitle: string;
  year: number;
  genre: string[];
  rating: number;
  ageRating: string;
  durationMinutes: number;
  synopsis: string;
  posterColor: string;
  posterAccent: string;
  cast: string[];
  director: string;
  isPremiere?: boolean;
}

const CHANNEL_SHOWS: Record<string, ShowTemplate[]> = {
  // ===================== MOVIES =====================
  mbc2: [
    {
      title: 'Inception',
      arabicTitle: 'استهلال',
      year: 2010,
      genre: ['خيال علمي', 'أكشن'],
      rating: 8.8,
      ageRating: 'PG-13',
      durationMinutes: 148,
      synopsis: 'لص محترف يسرق الأسرار من العقل الباطن أثناء الأحلام يُكلف بمهمة عكسية: زرع فكرة داخل عقل هدفه.',
      posterColor: '#1E293B',
      posterAccent: '#F59E0B',
      cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'],
      director: 'Christopher Nolan',
    },
    {
      title: 'John Wick: Chapter 4',
      arabicTitle: 'جون ويك 4',
      year: 2023,
      genre: ['أكشن', 'إثارة'],
      rating: 7.7,
      ageRating: 'R',
      durationMinutes: 169,
      synopsis: 'يكتشف جون ويك طريقاً لهزيمة الطاولة العليا، لكن قبل أن ينال حريته يواجه عدواً جديداً بتحالفات عالمية.',
      posterColor: '#1C1917',
      posterAccent: '#F59E0B',
      cast: ['Keanu Reeves', 'Donnie Yen', 'Bill Skarsgård'],
      director: 'Chad Stahelski',
      isPremiere: true,
    },
    {
      title: 'Interstellar',
      arabicTitle: 'بين النجوم',
      year: 2014,
      genre: ['خيال علمي', 'دراما'],
      rating: 8.7,
      ageRating: 'PG-13',
      durationMinutes: 169,
      synopsis: 'فريق من المستكشفين يسافر عبر ثقب دودي في الفضاء في محاولة لضمان بقاء البشرية.',
      posterColor: '#0F172A',
      posterAccent: '#38BDF8',
      cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
      director: 'Christopher Nolan',
    },
    {
      title: 'The Dark Knight',
      arabicTitle: 'فارس الظلام',
      year: 2008,
      genre: ['أكشن', 'جريمة'],
      rating: 9.0,
      ageRating: 'PG-13',
      durationMinutes: 152,
      synopsis: 'يواجه باتمان أعظم اختبار نفسي وجسدي لمحاربة الفوضى التي ينشرها الجوكر في مدينة جوثام.',
      posterColor: '#111827',
      posterAccent: '#FBBF24',
      cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
      director: 'Christopher Nolan',
    },
  ],
  'bein-movies-1': [
    {
      title: 'Dune: Part Two',
      arabicTitle: 'كثيب: الجزء الثاني',
      year: 2024,
      genre: ['خيال علمي', 'مغامرة'],
      rating: 8.5,
      ageRating: 'PG-13',
      durationMinutes: 166,
      synopsis: 'يتحد بول أتريدس مع الفريمن في رحلة انتقامية ضد المتآمرين الذين دمروا عائلته.',
      posterColor: '#5C0B1B',
      posterAccent: '#FFFFFF',
      cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
      director: 'Denis Villeneuve',
      isPremiere: true,
    },
    {
      title: 'Oppenheimer',
      arabicTitle: 'أوبنهايمر',
      year: 2023,
      genre: ['دراما', 'تاريخي'],
      rating: 8.3,
      ageRating: 'R',
      durationMinutes: 180,
      synopsis: 'قصة العالم الأمريكي جيه روبرت أوبنهايمر ودوره في تطوير القنبلة الذرية خلال الحرب العالمية الثانية.',
      posterColor: '#4A0714',
      posterAccent: '#E1062C',
      cast: ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.'],
      director: 'Christopher Nolan',
      isPremiere: true,
    },
    {
      title: 'Top Gun: Maverick',
      arabicTitle: 'توب جان: مافريك',
      year: 2022,
      genre: ['أكشن', 'دراما'],
      rating: 8.2,
      ageRating: 'PG-13',
      durationMinutes: 130,
      synopsis: 'يعود مافريك لتدريب نخبة من طياري توب جان لمهمة مستحيلة.',
      posterColor: '#3B0812',
      posterAccent: '#FFFFFF',
      cast: ['Tom Cruise', 'Miles Teller', 'Jennifer Connelly'],
      director: 'Joseph Kosinski',
    },
  ],
  'bein-movies-2': [
    {
      title: 'Mad Max: Fury Road',
      arabicTitle: 'ماد ماكس: طريق الغضب',
      year: 2015,
      genre: ['أكشن', 'مغامرة'],
      rating: 8.1,
      ageRating: 'R',
      durationMinutes: 120,
      synopsis: 'في صحراء ما بعد الكارثة، يتعاون ماكس مع فيوريوسا للهرب من طاغية مسيطر وجيشه.',
      posterColor: '#69091B',
      posterAccent: '#FFFFFF',
      cast: ['Tom Hardy', 'Charlize Theron', 'Nicholas Hoult'],
      director: 'George Miller',
    },
    {
      title: 'Mission: Impossible – Fallout',
      arabicTitle: 'مهمة مستحيلة: السقوط',
      year: 2018,
      genre: ['أكشن', 'تجسس'],
      rating: 7.7,
      ageRating: 'PG-13',
      durationMinutes: 147,
      synopsis: 'إيثان هانت وفريقه في سباق مع الزمن بعد فشل مهمة حاسمة وتهديد نووي عالمي.',
      posterColor: '#3F0712',
      posterAccent: '#E1062C',
      cast: ['Tom Cruise', 'Henry Cavill', 'Rebecca Ferguson'],
      director: 'Christopher McQuarrie',
    },
    {
      title: 'Gladiator',
      arabicTitle: 'المصارع',
      year: 2000,
      genre: ['أكشن', 'تاريخي'],
      rating: 8.5,
      ageRating: 'R',
      durationMinutes: 155,
      synopsis: 'جنرال روماني سابق يسعى للانتقام من الإمبراطور الفاسد الذي قتل عائلته واستعبده.',
      posterColor: '#4D0A16',
      posterAccent: '#FFFFFF',
      cast: ['Russell Crowe', 'Joaquin Phoenix'],
      director: 'Ridley Scott',
    },
  ],
  'bein-movies-3': [
    {
      title: 'The Shawshank Redemption',
      arabicTitle: 'الخلاص من شاوشانك',
      year: 1994,
      genre: ['دراما'],
      rating: 9.3,
      ageRating: 'R',
      durationMinutes: 142,
      synopsis: 'صداقة عميقة تنشأ بين سجينين على مدار سنوات طويلة، ليجدا الأمل والخلاص خلف الأسوار.',
      posterColor: '#330812',
      posterAccent: '#FFFFFF',
      cast: ['Tim Robbins', 'Morgan Freeman'],
      director: 'Frank Darabont',
    },
    {
      title: 'Parasite',
      arabicTitle: 'طفيلي',
      year: 2019,
      genre: ['دراما', 'إثارة'],
      rating: 8.5,
      ageRating: 'R',
      durationMinutes: 132,
      synopsis: 'عائلة فقيرة تتسلل بذكاء للعمل داخل منزل عائلة ثرية لتنكشف أسرار غير متوقعة.',
      posterColor: '#450A17',
      posterAccent: '#E1062C',
      cast: ['Song Kang-ho', 'Lee Sun-kyun'],
      director: 'Bong Joon-ho',
    },
  ],
  'bein-movies-4': [
    {
      title: 'Inside Out 2',
      arabicTitle: 'قلباً وقالباً 2',
      year: 2024,
      genre: ['عائلي', 'أنيميشن'],
      rating: 7.6,
      ageRating: 'PG',
      durationMinutes: 96,
      synopsis: 'مشاعر جديدة تقتحم مقر القيادة داخل عقل رايلي مع دخولها مرحلة المراهقة.',
      posterColor: '#59081A',
      posterAccent: '#FFFFFF',
      cast: ['Amy Poehler', 'Maya Hawke'],
      director: 'Kelsey Mann',
      isPremiere: true,
    },
    {
      title: 'Spider-Man: Across the Spider-Verse',
      arabicTitle: 'سبايدرمان: عبر عالم العنكبوت',
      year: 2023,
      genre: ['أنيميشن', 'أكشن'],
      rating: 8.6,
      ageRating: 'PG',
      durationMinutes: 140,
      synopsis: 'ينطلق مايلز موراليس عبر الأكوان المتعددة حيث يلتقي بفريق من أبطال العنكبوت.',
      posterColor: '#4C0716',
      posterAccent: '#E1062C',
      cast: ['Shameik Moore', 'Hailee Steinfeld'],
      director: 'Joaquim Dos Santos',
    },
  ],
  'osn-premiere': [
    {
      title: 'The Batman',
      arabicTitle: 'باتمان',
      year: 2022,
      genre: ['أكشن', 'جريمة'],
      rating: 7.8,
      ageRating: 'PG-13',
      durationMinutes: 176,
      synopsis: 'في عامه الثاني لمحاربة الجريمة، يكشف باتمان فساداً متجذراً في جوثام أثناء مطاردة ريدلر.',
      posterColor: '#450A0A',
      posterAccent: '#FF1744',
      cast: ['Robert Pattinson', 'Zoë Kravitz', 'Paul Dano'],
      director: 'Matt Reeves',
      isPremiere: true,
    },
    {
      title: 'A Quiet Place: Day One',
      arabicTitle: 'مكان هادئ: اليوم الأول',
      year: 2024,
      genre: ['رعب', 'خيال علمي'],
      rating: 6.9,
      ageRating: 'PG-13',
      durationMinutes: 99,
      synopsis: 'تعيش امرأة في نيويورك اللحظات الأولى لغزو كائنات فضائية تصطاد عبر الصوت.',
      posterColor: '#18181B',
      posterAccent: '#FF1744',
      cast: ["Lupita Nyong'o", 'Joseph Quinn'],
      director: 'Michael Sarnoski',
      isPremiere: true,
    },
    {
      title: 'Knives Out',
      arabicTitle: 'أخرجوا السكاكين',
      year: 2019,
      genre: ['غموض', 'جريمة'],
      rating: 7.9,
      ageRating: 'PG-13',
      durationMinutes: 130,
      synopsis: 'محقق ذكي يحقق في وفاة روائي جريمة شهير وسط عائلة غريبة الأطوار.',
      posterColor: '#27272A',
      posterAccent: '#FF1744',
      cast: ['Daniel Craig', 'Ana de Armas', 'Chris Evans'],
      director: 'Rian Johnson',
    },
  ],
  'osn-action': [
    {
      title: 'Bullet Train',
      arabicTitle: 'قطار الرصاصة',
      year: 2022,
      genre: ['أكشن', 'كوميديا'],
      rating: 7.3,
      ageRating: 'R',
      durationMinutes: 127,
      synopsis: 'خمسة قتلة مأجورين على متن قطار فائق السرعة في اليابان يكتشفون أن مهامهم مترابطة.',
      posterColor: '#7F1D1D',
      posterAccent: '#FF1744',
      cast: ['Brad Pitt', 'Joey King'],
      director: 'David Leitch',
    },
    {
      title: 'The Bourne Ultimatum',
      arabicTitle: 'إنذار بورن',
      year: 2007,
      genre: ['أكشن', 'تجسس'],
      rating: 8.0,
      ageRating: 'PG-13',
      durationMinutes: 115,
      synopsis: 'جيسون بورن يطارد الحقيقة الكاملة حول ماضيه بينما يلاحقه مسؤولون أمنيون.',
      posterColor: '#1E293B',
      posterAccent: '#FF1744',
      cast: ['Matt Damon', 'Julia Stiles'],
      director: 'Paul Greengrass',
    },
  ],
  'osn-hollywood': [
    {
      title: 'The Prestige',
      arabicTitle: 'العظمة',
      year: 2006,
      genre: ['غموض', 'دراما'],
      rating: 8.5,
      ageRating: 'PG-13',
      durationMinutes: 130,
      synopsis: 'ساحران متنافسان في لندن القرن التاسع عشر يدخلان في صراع مهووس لابتكار الخدعة المثالية.',
      posterColor: '#2D0A14',
      posterAccent: '#FF4066',
      cast: ['Hugh Jackman', 'Christian Bale', 'Scarlett Johansson'],
      director: 'Christopher Nolan',
    },
    {
      title: 'Shutter Island',
      arabicTitle: 'جزيرة شاتر',
      year: 2010,
      genre: ['غموض', 'إثارة'],
      rating: 8.2,
      ageRating: 'R',
      durationMinutes: 138,
      synopsis: 'محقق فيدرالي يحقق في اختفاء مريضة من مصحة نفسية معزولة على جزيرة غامضة.',
      posterColor: '#0F172A',
      posterAccent: '#FF4066',
      cast: ['Leonardo DiCaprio', 'Mark Ruffalo'],
      director: 'Martin Scorsese',
    },
  ],
  'osn-family': [
    {
      title: 'Coco',
      arabicTitle: 'كوكو',
      year: 2017,
      genre: ['عائلي', 'أنيميشن'],
      rating: 8.4,
      ageRating: 'PG',
      durationMinutes: 105,
      synopsis: 'طفل شغوف بالموسيقى يدخل عالم الأرواح ليكتشف القصة الحقيقية وراء تاريخ عائلته.',
      posterColor: '#4C1D95',
      posterAccent: '#FB7185',
      cast: ['Anthony Gonzalez', 'Gael García Bernal'],
      director: 'Lee Unkrich',
    },
    {
      title: 'Ratatouille',
      arabicTitle: 'خلطبيطة بالصلصة',
      year: 2007,
      genre: ['عائلي', 'كوميديا'],
      rating: 8.1,
      ageRating: 'G',
      durationMinutes: 111,
      synopsis: 'فأر يمتلك موهبة طبخ استثنائية يتحالف مع عامل مطبخ في أشهر مطعم بباريس.',
      posterColor: '#7C2D12',
      posterAccent: '#FB7185',
      cast: ['Patton Oswalt', 'Ian Holm'],
      director: 'Brad Bird',
    },
  ],
  'osn-comedy': [
    {
      title: 'Game Night',
      arabicTitle: 'ليلة الألعاب',
      year: 2018,
      genre: ['كوميديا', 'غموض'],
      rating: 6.9,
      ageRating: 'R',
      durationMinutes: 100,
      synopsis: 'مجموعة أصدقاء يجتمعون لليلة ألعاب أسبوعية ليجدوا أنفسهم وسط لغز اختطاف حقيقي.',
      posterColor: '#3B0A1A',
      posterAccent: '#F43F5E',
      cast: ['Jason Bateman', 'Rachel McAdams'],
      director: 'John Francis Daley',
    },
    {
      title: 'Superbad',
      arabicTitle: 'سيء جداً',
      year: 2007,
      genre: ['كوميديا'],
      rating: 7.6,
      ageRating: 'R',
      durationMinutes: 113,
      synopsis: 'صديقان مقربان يحاولان قضاء ليلة لا تُنسى قبل التخرج من المدرسة الثانوية.',
      posterColor: '#881337',
      posterAccent: '#FDA4AF',
      cast: ['Jonah Hill', 'Michael Cera'],
      director: 'Greg Mottola',
    },
  ],
  'osn-tcm': [
    {
      title: 'Casablanca',
      arabicTitle: 'كازابلانكا',
      year: 1942,
      genre: ['كلاسيك', 'دراما'],
      rating: 8.5,
      ageRating: 'PG',
      durationMinutes: 102,
      synopsis: 'في الدار البيضاء خلال الحرب العالمية الثانية، يواجه صاحب ملهى ليلي اختباراً بين الحب والواجب.',
      posterColor: '#292524',
      posterAccent: '#FFFFFF',
      cast: ['Humphrey Bogart', 'Ingrid Bergman'],
      director: 'Michael Curtiz',
    },
    {
      title: 'The Godfather',
      arabicTitle: 'الأب الروحي',
      year: 1972,
      genre: ['كلاسيك', 'جريمة'],
      rating: 9.2,
      ageRating: 'R',
      durationMinutes: 175,
      synopsis: 'زعيم عائلة كورليوني ينقل إمبراطوريته السرية إلى ابنه المتردد في ملحمة سينمائية خالدة.',
      posterColor: '#1C1917',
      posterAccent: '#FF1744',
      cast: ['Marlon Brando', 'Al Pacino'],
      director: 'Francis Ford Coppola',
    },
    {
      title: '12 Angry Men',
      arabicTitle: '12 رجلاً غاضباً',
      year: 1957,
      genre: ['كلاسيك', 'دراما'],
      rating: 9.0,
      ageRating: 'Approved',
      durationMinutes: 96,
      synopsis: 'محلف واحد يشكك في إدانة شاب متهم بالقتل ويقنع باقي المحلفين بإعادة النظر في الأدلة.',
      posterColor: '#27272A',
      posterAccent: '#FFFFFF',
      cast: ['Henry Fonda', 'Lee J. Cobb'],
      director: 'Sidney Lumet',
    },
  ],
  'mix-movies': [
    {
      title: 'Fast Five',
      arabicTitle: 'السريع والغاضب 5',
      year: 2011,
      genre: ['أكشن', 'جريمة'],
      rating: 7.3,
      ageRating: 'PG-13',
      durationMinutes: 130,
      synopsis: 'دومينيك توريتو وفريقه يخططون لعملية سرقة ضخمة في ريو دي جانيرو.',
      posterColor: '#064E3B',
      posterAccent: '#10B981',
      cast: ['Vin Diesel', 'Paul Walker', 'Dwayne Johnson'],
      director: 'Justin Lin',
    },
    {
      title: 'The Conjuring',
      arabicTitle: 'الشعوذة',
      year: 2013,
      genre: ['رعب', 'غموض'],
      rating: 7.5,
      ageRating: 'R',
      durationMinutes: 112,
      synopsis: 'محققان في الظواهر الخارقة يساعدان عائلة تتعرض لوجود مظلم داخل مزرعة معزولة.',
      posterColor: '#022C22',
      posterAccent: '#34D399',
      cast: ['Patrick Wilson', 'Vera Farmiga'],
      director: 'James Wan',
    },
  ],
  'mix-one': [
    {
      title: 'Now You See Me',
      arabicTitle: 'الآن تراني',
      year: 2013,
      genre: ['غموض', 'جريمة'],
      rating: 7.2,
      ageRating: 'PG-13',
      durationMinutes: 115,
      synopsis: 'فريق من السحرة ينفذ سرقات بنكية مبهرة أثناء عروضهم المباشرة.',
      posterColor: '#064E3B',
      posterAccent: '#34D399',
      cast: ['Jesse Eisenberg', 'Mark Ruffalo'],
      director: 'Louis Leterrier',
    },
    {
      title: 'Edge of Tomorrow',
      arabicTitle: 'حافة الغد',
      year: 2014,
      genre: ['خيال علمي', 'أكشن'],
      rating: 7.9,
      ageRating: 'PG-13',
      durationMinutes: 113,
      synopsis: 'جندي يجد نفسه محاصراً في حلقة زمنية يعيد فيها نفس يوم المعركة ضد الغزاة.',
      posterColor: '#0F172A',
      posterAccent: '#10B981',
      cast: ['Tom Cruise', 'Emily Blunt'],
      director: 'Doug Liman',
    },
  ],
  'mix-hollywood': [
    {
      title: 'Jurassic Park',
      arabicTitle: 'الحديقة الجوراسية',
      year: 1993,
      genre: ['مغامرة', 'خيال علمي'],
      rating: 8.2,
      ageRating: 'PG-13',
      durationMinutes: 127,
      synopsis: 'زيارة علمية لمنتزه ديناصورات مستنسخة تتحول إلى صراع للبقاء.',
      posterColor: '#064E3B',
      posterAccent: '#FBBF24',
      cast: ['Sam Neill', 'Laura Dern', 'Jeff Goldblum'],
      director: 'Steven Spielberg',
    },
    {
      title: 'The Matrix',
      arabicTitle: 'الماتريكس',
      year: 1999,
      genre: ['خيال علمي', 'أكشن'],
      rating: 8.7,
      ageRating: 'R',
      durationMinutes: 136,
      synopsis: 'مبرمج يكتشف الحقيقة الصادمة عن الواقع وينضم إلى ثورة ضد الآلات.',
      posterColor: '#022C22',
      posterAccent: '#22C55E',
      cast: ['Keanu Reeves', 'Laurence Fishburne'],
      director: 'Lana & Lilly Wachowski',
    },
  ],
  'five-movies': [
    {
      title: 'The Equalizer',
      arabicTitle: 'المعادل',
      year: 2014,
      genre: ['أكشن', 'جريمة'],
      rating: 7.2,
      ageRating: 'R',
      durationMinutes: 132,
      synopsis: 'رجل يظن الجميع أنه ترك ماضيه الغامض يعود لاستخدام مهاراته لإنقاذ فتاة من عصابة خطيرة.',
      posterColor: '#052E16',
      posterAccent: '#22C55E',
      cast: ['Denzel Washington', 'Chloë Grace Moretz'],
      director: 'Antoine Fuqua',
      isPremiere: true,
    },
    {
      title: 'Fury',
      arabicTitle: 'غضب',
      year: 2014,
      genre: ['حرب', 'أكشن'],
      rating: 7.6,
      ageRating: 'R',
      durationMinutes: 134,
      synopsis: 'طاقم دبابة أمريكية يخوض مهمة شرسة خلف خطوط العدو في الأيام الأخيرة للحرب العالمية الثانية.',
      posterColor: '#14532D',
      posterAccent: '#4ADE80',
      cast: ['Brad Pitt', 'Shia LaBeouf', 'Logan Lerman'],
      director: 'David Ayer',
    },
    {
      title: 'World War Z',
      arabicTitle: 'حرب الزومبي العالمية',
      year: 2013,
      genre: ['أكشن', 'رعب'],
      rating: 7.0,
      ageRating: 'PG-13',
      durationMinutes: 116,
      synopsis: 'محقق سابق بالأمم المتحدة يسابق الزمن حول العالم لإيقاف وباء عالمي يهدد البشرية.',
      posterColor: '#064E3B',
      posterAccent: '#22C55E',
      cast: ['Brad Pitt', 'Mireille Enos'],
      director: 'Marc Forster',
    },
  ],

  // ===================== KIDS =====================
  spacetoon: [
    {
      title: 'Detective Conan',
      arabicTitle: 'المحقق كونان',
      year: 2023,
      genre: ['أنمي', 'غموض'],
      rating: 8.5,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'المحقق الشاب سينشي كودو في جسد طفل يحل أعقد الألغاز والجرائم بذكائه الحاد.',
      posterColor: '#1E3A8A',
      posterAccent: '#FACC15',
      cast: ['Conan Edogawa', 'Ran Mouri'],
      director: 'Spacetoon Action Planet',
    },
    {
      title: 'Captain Tsubasa',
      arabicTitle: 'كابتن ماجد',
      year: 2022,
      genre: ['رياضة', 'أنمي'],
      rating: 8.3,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'رحلة كابتن ماجد وفريقه نحو البطولات العالمية لكرة القدم بروح التحدي والصداقة.',
      posterColor: '#1D4ED8',
      posterAccent: '#38BDF8',
      cast: ['Tsubasa Ozora', 'Genzo Wakabayashi'],
      director: 'Spacetoon Sports Planet',
    },
    {
      title: 'Dragon Ball Super',
      arabicTitle: 'دراغون بول سوبر',
      year: 2021,
      genre: ['أكشن', 'أنمي'],
      rating: 8.4,
      ageRating: 'PG',
      durationMinutes: 60,
      synopsis: 'غوكو وأصدقاؤه يواجهون أقوى المقاتلين عبر الأكوان لحماية كوكب الأرض.',
      posterColor: '#1E40AF',
      posterAccent: '#F59E0B',
      cast: ['Goku', 'Vegeta'],
      director: 'Spacetoon Action Planet',
    },
  ],
  mbc3: [
    {
      title: 'SpongeBob SquarePants',
      arabicTitle: 'سبونج بوب سكوير بانتس',
      year: 2024,
      genre: ['كوميديا', 'أطفال'],
      rating: 8.2,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'مغامرات سبونج بوب وصديقه بسيط في قاع الهامور ومطعم مقرمشات سلطع.',
      posterColor: '#9A3412',
      posterAccent: '#FACC15',
      cast: ['SpongeBob', 'Patrick Star'],
      director: 'MBC 3',
    },
    {
      title: 'Miraculous Ladybug',
      arabicTitle: 'ميراكولوس: قصص الفتاة الدعسوقة والقط الأسود',
      year: 2023,
      genre: ['مغامرة', 'أطفال'],
      rating: 7.7,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'مارينيت وأدريان يتحولان إلى بطلين خارقين لحماية باريس من الأشرار.',
      posterColor: '#7C2D12',
      posterAccent: '#F97316',
      cast: ['Marinette', 'Adrien'],
      director: 'Thomas Astruc',
    },
    {
      title: 'Kung Fu Panda: Legends',
      arabicTitle: 'كونغ فو باندا',
      year: 2022,
      genre: ['كوميديا', 'أكشن'],
      rating: 7.9,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'بو التنين المقاتل يتدرب مع الغاضبين الخمسة لحماية وادي السلام.',
      posterColor: '#B45309',
      posterAccent: '#FDE047',
      cast: ['Po', 'Master Shifu'],
      director: 'DreamWorks',
    },
  ],
  'cartoon-network': [
    {
      title: 'The Amazing World of Gumball',
      arabicTitle: 'عالم غامبول المدهش',
      year: 2023,
      genre: ['كوميديا', 'أنيميشن'],
      rating: 8.3,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'مغامرات غامبول وشقيقه داروين الكوميدية المجنونة في مدينة إلمور.',
      posterColor: '#0F172A',
      posterAccent: '#38BDF8',
      cast: ['Gumball', 'Darwin'],
      director: 'Ben Bocquelet',
    },
    {
      title: 'Ben 10',
      arabicTitle: 'بن 10',
      year: 2022,
      genre: ['أكشن', 'خيال علمي'],
      rating: 7.6,
      ageRating: 'PG',
      durationMinutes: 60,
      synopsis: 'بن تينيسون يستخدم ساعة الأومنيتريكس للتحول إلى أبطال فضائيين وإنقاذ العالم.',
      posterColor: '#1E293B',
      posterAccent: '#22C55E',
      cast: ['Ben Tennyson', 'Gwen', 'Grandpa Max'],
      director: 'Cartoon Network Studios',
    },
    {
      title: 'Tom and Jerry Show',
      arabicTitle: 'توم وجيري',
      year: 2021,
      genre: ['كوميديا', 'كلاسيك'],
      rating: 8.5,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'المطاردة الكوميدية الأشهر في التاريخ بين القط توم والفأر الذكي جيري.',
      posterColor: '#111827',
      posterAccent: '#FFFFFF',
      cast: ['Tom', 'Jerry'],
      director: 'Warner Bros. Animation',
    },
  ],
  'five-kids': [
    {
      title: 'Toy Story',
      arabicTitle: 'حكاية لعبة',
      year: 1995,
      genre: ['أنيميشن', 'عائلي'],
      rating: 8.3,
      ageRating: 'G',
      durationMinutes: 90,
      synopsis: 'وودي وباز يطير يدخلان في مغامرة مشوقة لإثبات معنى الصداقة الحقيقية بين الألعاب.',
      posterColor: '#0C4A6E',
      posterAccent: '#38BDF8',
      cast: ['Woody', 'Buzz Lightyear'],
      director: 'John Lasseter',
    },
    {
      title: 'How to Train Your Dragon',
      arabicTitle: 'كيف تروض تنينك',
      year: 2010,
      genre: ['مغامرة', 'أنيميشن'],
      rating: 8.1,
      ageRating: 'PG',
      durationMinutes: 98,
      synopsis: 'صداقة غير متوقعة بين فتى فايكنغ وتنين نادر تغيّر مستقبل قريته بالكامل.',
      posterColor: '#0369A1',
      posterAccent: '#7DD3FC',
      cast: ['Hiccup', 'Toothless'],
      director: 'Dean DeBlois',
    },
    {
      title: 'Despicable Me',
      arabicTitle: 'أنا الحقير',
      year: 2010,
      genre: ['كوميديا', 'عائلي'],
      rating: 7.6,
      ageRating: 'PG',
      durationMinutes: 95,
      synopsis: 'غرو والمينيونز يخططون لسرقة القمر لكن ثلاث فتيات صغيرات يغيرن حياته للأبد.',
      posterColor: '#075985',
      posterAccent: '#FACC15',
      cast: ['Gru', 'Minions'],
      director: 'Pierre Coffin',
    },
  ],
  baraem: [
    {
      title: 'حديقة المرح',
      arabicTitle: 'حديقة المرح',
      year: 2023,
      genre: ['أطفال', 'تعليمي'],
      rating: 8.4,
      ageRating: 'G',
      durationMinutes: 45,
      synopsis: 'مغامرات تعليمية وممتعة للأطفال لتعلم الألوان والأرقام والقيم اليومية بمرح.',
      posterColor: '#0369A1',
      posterAccent: '#F97316',
      cast: ['شخصيات براعم'],
      director: 'Baraem TV',
    },
    {
      title: 'أحلى صباح',
      arabicTitle: 'أحلى صباح',
      year: 2024,
      genre: ['أطفال', 'ترفيهي'],
      rating: 8.2,
      ageRating: 'G',
      durationMinutes: 45,
      synopsis: 'برنامج تفاعلي صباحي مخصص للأطفال مع أغانٍ وقصص وأنشطة إبداعية.',
      posterColor: '#0284C7',
      posterAccent: '#FACC15',
      cast: ['فريق براعم'],
      director: 'Baraem TV',
    },
    {
      title: 'مغامرات فافا',
      arabicTitle: 'مغامرات فافا',
      year: 2023,
      genre: ['أنيميشن', 'أطفال'],
      rating: 8.1,
      ageRating: 'G',
      durationMinutes: 45,
      synopsis: 'رحلات يومية شيّقة تعلّم الأطفال الصداقة والتعاون واكتشاف العالم من حولهم.',
      posterColor: '#0C4A6E',
      posterAccent: '#FB923C',
      cast: ['فافا والأصدقاء'],
      director: 'Baraem Studios',
    },
  ],

  // ===================== DOCUMENTARIES =====================
  'natgeo-ad': [
    {
      title: 'Air Crash Investigation',
      arabicTitle: 'تحقيقات الكوارث الجوية',
      year: 2024,
      genre: ['وثائقي', 'علوم'],
      rating: 8.8,
      ageRating: 'PG',
      durationMinutes: 60,
      synopsis: 'تحقيقات علمية وهندسية دقيقة تكشف أسباب أشهر حوادث الطيران وكيف غيّرت معايير الأمان.',
      posterColor: '#422006',
      posterAccent: '#FACC15',
      cast: ['National Geographic Team'],
      director: 'Nat Geo Studios',
    },
    {
      title: 'Lost Treasures of Egypt',
      arabicTitle: 'كنوز مصر المفقودة',
      year: 2023,
      genre: ['تاريخ', 'آثار'],
      rating: 8.4,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'متابعة حصرية لبعثات التنقيب الأثرية في مصر وهي تكشف أسرار الفراعنة والمقابر القديمة.',
      posterColor: '#713F12',
      posterAccent: '#FDE047',
      cast: ['Egyptologists'],
      director: 'National Geographic',
    },
    {
      title: 'Cosmos: Possible Worlds',
      arabicTitle: 'الكون: عوالم محتملة',
      year: 2020,
      genre: ['فضاء', 'علوم'],
      rating: 9.1,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'رحلة بصرية مذهلة عبر المجرات والثقوب السوداء ومستقبل استكشاف الفضاء.',
      posterColor: '#1C1917',
      posterAccent: '#FACC15',
      cast: ['Neil deGrasse Tyson'],
      director: 'Ann Druyan',
    },
  ],
  'aljazeera-doc': [
    {
      title: 'Secrets of the Deep',
      arabicTitle: 'أسرار الأعماق',
      year: 2024,
      genre: ['طبيعة', 'بحار'],
      rating: 8.2,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'رحلة استكشافية نادرة إلى أعماق المحيطات وكائناتها المضيئة في الظلام الدامس.',
      posterColor: '#451A03',
      posterAccent: '#F59E0B',
      cast: ['Marine Explorers'],
      director: 'Al Jazeera Documentary',
    },
    {
      title: 'Architecture of Civilizations',
      arabicTitle: 'عمارة الحضارات',
      year: 2023,
      genre: ['تاريخ', 'ثقافة'],
      rating: 8.5,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'توثيق لأعظم الصروح المعمارية في العالم العربي والإسلامي وأسرار بنائها.',
      posterColor: '#78350F',
      posterAccent: '#FBBF24',
      cast: ['Historians'],
      director: 'Al Jazeera Documentary',
    },
  ],
  'discovery-osn': [
    {
      title: "How It's Made",
      arabicTitle: 'كيف تُصنع الأشياء',
      year: 2024,
      genre: ['هندسة', 'صناعة'],
      rating: 8.3,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'جولة داخل أحدث المصانع العالمية لاكتشاف مراحل تصنيع المنتجات اليومية والتقنية بدقة.',
      posterColor: '#0C4A6E',
      posterAccent: '#38BDF8',
      cast: ['Discovery Engineers'],
      director: 'Discovery Channel',
    },
    {
      title: 'Mega Engineering',
      arabicTitle: 'هندسة عملاقة',
      year: 2023,
      genre: ['هندسة', 'تكنولوجيا'],
      rating: 8.4,
      ageRating: 'G',
      durationMinutes: 60,
      synopsis: 'كواليس بناء أضخم الجسور والأبراج والمشاريع الهندسية حول العالم.',
      posterColor: '#082F49',
      posterAccent: '#38BDF8',
      cast: ['Civil & Mechanical Experts'],
      director: 'Discovery Channel',
    },
  ],
};

/**
 * Generates an accurate 3-day schedule anchored to the user's current local day
 * across all 22 channels (Movies, Kids, Documentaries).
 */
export function buildLocalSchedule(referenceDate: Date = new Date()): MovieShowtime[] {
  const showtimes: MovieShowtime[] = [];
  const startOfToday = new Date(referenceDate);
  startOfToday.setHours(0, 0, 0, 0);

  const currentHour = referenceDate.getHours();
  const baseOffsetHours = Math.max(0, currentHour - 1);

  for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
    CHANNELS.forEach((channel, chIndex) => {
      const pool = CHANNEL_SHOWS[channel.id] || CHANNEL_SHOWS.mbc2;
      // Start at 00:00 each day so the full 24-hour timeline is populated cleanly
      let cursor = new Date(startOfToday);
      cursor.setDate(cursor.getDate() + dayOffset);
      const staggerMins = (chIndex % 4) * 15;
      cursor.setHours(0, staggerMins, 0, 0);

      const endOfDayMs = new Date(startOfToday).setDate(
        startOfToday.getDate() + dayOffset + 1
      );

      let slot = 0;
      while (cursor.getTime() < endOfDayMs && slot < 24) {
        const template = pool[(slot + dayOffset + chIndex) % pool.length];
        const start = new Date(cursor);
        const end = new Date(start.getTime() + template.durationMinutes * 60 * 1000);

        const episodeLabel =
          channel.category !== 'movies'
            ? `S${(dayOffset % 3) + 1} • E${slot + 1}`
            : undefined;

        showtimes.push({
          id: `${channel.id}-d${dayOffset}-s${slot}`,
          channelId: channel.id,
          category: channel.category as CategoryId,
          ...template,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          isRepeat: slot >= pool.length,
          episodeLabel,
          source: 'curated-epg',
        });

        const breakMins = channel.category === 'movies' ? 15 : 5;
        cursor = new Date(end.getTime() + breakMins * 60 * 1000);
        slot++;
      }
    });
  }

  return showtimes.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );
}

const EPG_CACHE_KEY = '@movies_guide_epg_cache_v4';
const EPG_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

/**
 * Cloud EPG JSON generated automatically every 6 hours by GitHub Actions
 * (.github/workflows/update-epg.yml -> public/epg-live.json).
 */
const REMOTE_EPG_URL =
  process.env.EXPO_PUBLIC_EPG_URL ||
  (Platform.OS === 'web' ? './epg-live.json' : '');

interface RemoteEpgFile {
  lastUpdated: string;
  channelsLiveCount: number;
  showtimes: MovieShowtime[];
}

async function fetchCloudEpgJson(): Promise<RemoteEpgFile | null> {
  if (!REMOTE_EPG_URL) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(REMOTE_EPG_URL, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as RemoteEpgFile;
    if (Array.isArray(data?.showtimes) && data.showtimes.length > 0) {
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchMovieSchedule(
  forceRefresh: boolean = false
): Promise<SchedulePayload> {
  // 1. Return valid cached payload ONLY if it is confirmed live and fresh
  if (!forceRefresh) {
    try {
      const cachedRaw = await AsyncStorage.getItem(EPG_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as SchedulePayload;
        const ageMs = Date.now() - new Date(cached.lastUpdated).getTime();
        if (
          Array.isArray(cached.showtimes) &&
          cached.showtimes.length > 0 &&
          cached.confidence !== 'estimated-demo' &&
          ageMs < EPG_CACHE_TTL_MS
        ) {
          return cached;
        }
      }
    } catch {
      // ignore corrupted cache
    }
  }

  // 2. Fetch 100% REAL live schedules (bein.com + sat.tv + elCinema + XMLTV).
  // Never fabricate fake movies for channels that have no live EPG source!
  const cloud = await fetchCloudEpgJson();

  if (cloud && cloud.showtimes.length > 0) {
    const liveChannelSet = new Set(cloud.showtimes.map((s) => s.channelId));
    const sorted = [...cloud.showtimes].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
    const payload: SchedulePayload = {
      showtimes: sorted,
      confidence: 'confirmed-live',
      lastUpdated: cloud.lastUpdated || new Date().toISOString(),
      liveMatchedCount: liveChannelSet.size,
    };
    try {
      await AsyncStorage.setItem(EPG_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
    return payload;
  }

  // Pure offline fallback only when remote JSON is completely unreachable
  return {
    showtimes: [],
    confidence: 'estimated-demo',
    lastUpdated: new Date().toISOString(),
    liveMatchedCount: 0,
  };
}

/**
 * Normalizes Arabic & Latin text for accurate search (unifies alef, teh marbuta, alef maksura, strips diacritics).
 */
export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic diacritics
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks whether a show airs during Tonight's Prime Time (19:30 to 00:30 local time).
 */
export function isTonightPrimeTime(show: MovieShowtime, now: Date = new Date()): boolean {
  const start = new Date(show.startTime);
  const primeStart = new Date(now);
  primeStart.setHours(19, 30, 0, 0);
  const primeEnd = new Date(now);
  primeEnd.setDate(primeEnd.getDate() + 1);
  primeEnd.setHours(0, 30, 0, 0);

  return start.getTime() >= primeStart.getTime() && start.getTime() <= primeEnd.getTime();
}

export type ShowStatus = 'live' | 'upcoming' | 'ended';

export function getShowtimeStatus(show: MovieShowtime, now: Date = new Date()): ShowStatus {
  const nowMs = now.getTime();
  const startMs = new Date(show.startTime).getTime();
  const endMs = new Date(show.endTime).getTime();

  if (nowMs >= startMs && nowMs < endMs) return 'live';
  if (nowMs < startMs) return 'upcoming';
  return 'ended';
}

export function getLiveProgress(show: MovieShowtime, now: Date = new Date()): number {
  const startMs = new Date(show.startTime).getTime();
  const endMs = new Date(show.endTime).getTime();
  const total = endMs - startMs;
  if (total <= 0) return 0;
  const elapsed = now.getTime() - startMs;
  return Math.max(0, Math.min(1, elapsed / total));
}

export function formatShowTime(iso: string, lang: 'ar' | 'en' = 'ar'): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatHourLabel(date: Date, lang: 'ar' | 'en' = 'ar'): string {
  return date.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatCountdown(
  iso: string,
  now: Date = new Date(),
  lang: 'ar' | 'en' = 'ar'
): string {
  const diffMins = Math.round((new Date(iso).getTime() - now.getTime()) / 60000);
  if (diffMins <= 0) return lang === 'ar' ? 'يبدأ الآن' : 'Starting now';
  if (diffMins < 60) {
    return lang === 'ar' ? `بعد ${diffMins} دقيقة` : `In ${diffMins}m`;
  }
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  if (mins === 0) {
    return lang === 'ar' ? `بعد ${hours} ساعة` : `In ${hours}h`;
  }
  return lang === 'ar' ? `بعد ${hours} س ${mins} د` : `In ${hours}h ${mins}m`;
}
