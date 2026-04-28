(() => {
  const data = window.chemistryContent || (typeof chemistryContent !== 'undefined' ? chemistryContent : null);
  if (!data) return;

  const specialPacks = window.advancedOrganicPacks || {};
  const QUIZ_TOTAL_POINTS = 10;
  const QUIZ_ITEM_POINTS = 1;

  const cleanTitle = (title) => String(title || '').replace(/^§\s*\d+\.\s*/u, '').trim();
  const compact = (text) => String(text || '').replace(/\s+/g, ' ').trim();
  const escapeHtml = (text) => String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  const normalizeAnswer = (text) => String(text || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[.,;:!?%()=*]/g, '')
    .replace(/[-—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const normalizeFormulaish = (text) => normalizeAnswer(text)
    .replace(/с/g, 'c')
    .replace(/н/g, 'h')
    .replace(/о/g, 'o')
    .replace(/р/g, 'p')
    .replace(/к/g, 'k')
    .replace(/х/g, 'x')
    .replace(/в/g, 'b');
  const extractSectionNumber = (title) => {
    const match = String(title || '').match(/§\s*(\d+)/u);
    return match ? match[1] : '';
  };

  const params = new URLSearchParams(window.location.search);
  const gradeId = params.get('grade');
  const chapterId = params.get('chapter');
  const topicId = params.get('topic');

  const findGrade = (id) => data.grades.find((item) => item.id === id);
  const findChapter = (grade, id) => grade ? grade.chapters.find((item) => item.id === id) : null;
  const findTopic = (chapter, id) => {
    if (!chapter || !id) return null;

    const direct = chapter.topics.find((item) => item.id === id);
    if (direct) return direct;

    const legacyIndexMatch = String(id).match(/topic-(\d+)$/u);
    if (legacyIndexMatch) {
      const index = Number(legacyIndexMatch[1]) - 1;
      if (index >= 0 && index < chapter.topics.length) return chapter.topics[index];
    }

    const section = extractSectionNumber(id);
    if (section) {
      const bySection = chapter.topics.find((item) => item.id.endsWith('-' + section) || extractSectionNumber(item.title) === section);
      if (bySection) return bySection;
    }

    return null;
  };

  const grade = findGrade(gradeId);
  const chapter = findChapter(grade, chapterId);
  const topic = findTopic(chapter, topicId);

  const fallback = () => {
    const main = document.querySelector('main');
    if (!main) return;
    main.innerHTML = `
      <section class="subpage-hero">
        <a class="back-link" href="classes.html">&lt; Сыныптарға қайту</a>
        <div class="subpage-head">
          <div>
            <span class="eyebrow">Дерек табылмады</span>
            <h1>Бұл тақырып ашылмады</h1>
            <p>Сілтемені қайта тексеріп, сынып пен тарау беті арқылы қайта кіріп көріңіз.</p>
          </div>
        </div>
      </section>
    `;
  };

  if (!grade || !chapter || !topic) {
    fallback();
    return;
  }

  const gradeHref = `${gradeId}.html`;
  const chapterHref = `chapter.html?grade=${encodeURIComponent(gradeId)}&chapter=${encodeURIComponent(chapterId)}`;
  const shortTitle = cleanTitle(topic.title);
  const sectionNumber = extractSectionNumber(topic.title);
  const lower = `${shortTitle} ${chapter.title}`.toLowerCase();
  const hasAny = (parts) => parts.some((part) => lower.includes(part));
  const fill = (text) => String(text || '').replaceAll('{topic}', shortTitle);

  const inferFamily = () => {
    if (hasAny(['алкан', 'парафин', 'циклоалкан'])) return 'alkane';
    if (hasAny(['алкен', 'алкадиен', 'этилен', 'полимерлену'])) return 'alkene';
    if (hasAny(['алкин', 'ацетилен'])) return 'alkyne';
    if (hasAny(['бензол', 'аромат', 'арен'])) return 'arene';
    if (hasAny(['спирт', 'фенол'])) return 'alcohol';
    if (hasAny(['галоген', 'хлор', 'бром', 'иод'])) return 'halogen';
    if (hasAny(['қышқыл', 'негіз', 'ph', 'рн', 'титрлеу'])) return 'acid-base';
    return 'generic';
  };

  const LIBRARY = {
    generic: {
      summary: `${shortTitle} тақырыбы негізгі ұғым, құрылым, қасиет және қолданылу бағытында қарастырылады.`,
      conspect: [
        'Тақырыптың негізгі ұғымын дұрыс атау және қысқа анықтамамен ашу маңызды.',
        'Құрылым, құрамы және жіктелуі тақырыпты түсінудің тірегі болады.',
        'Қасиет пен реакцияны міндетті түрде мысалмен дәлелдеу керек.',
        'Қорытындыда практикалық маңызы немесе қолданылуы аталады.'
      ],
      textbook: [
        '{topic} бойынша негізгі ұғымды анықтап жазыңыз.',
        'Тақырыпқа қатысты формула, белгі немесе заңдылықты көрсетіңіз.',
        'Құрылым мен қасиет арасындағы байланысты бір мысалмен түсіндіріңіз.',
        'Ұқсас тақырыппен салыстырып, бір айырмашылығын жазыңыз.',
        'Тақырыптың маңызын бір қорытынды сөйлеммен түйіндеңіз.'
      ],
      problems: [
        { task: '{topic} бойынша формула не теңдеу құрып, белгісіз шаманы табыңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Берілген реакция бойынша зат мөлшерін немесе массаны есептеңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Берілген мәліметтерден қорытынды жасап, дұрыс жауапты дәлелдеңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Құрылымдық не сапалық талдау жасап, класс не өнімді анықтаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Нәтижені өлшем бірлікпен тексеріп, қысқаша түсінік жазыңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Ұғым', type: 'choice', prompt: '{topic} тақырыбын ашуда ең маңыздысы не?', options: ['Ұғым мен дәлел', 'Тек атау', 'Тек сурет'], answer: 0, explanation: 'Тақырыпты түсіну үшін ұғымды дәлелмен байланыстыру қажет.' },
        { stage: '2-саты', title: 'Тірек сөз', type: 'text', prompt: '{topic} бойынша бір негізгі тірек сөз жазыңыз.', answers: ['ұғым', 'құрылым', 'қасиет', 'реакция'], explanation: 'Тақырыпты ашатын негізгі тірек сөздердің бірі жеткілікті.' },
        { stage: '3-саты', title: 'Талдау', type: 'choice', prompt: 'Сатылай талдауда қай қадам міндетті?', options: ['Қорытынды жасау', 'Тек көшіру', 'Тек жаттау'], answer: 0, explanation: 'Соңында оқушы қорытынды жасап, ойын жинақтайды.' },
        { stage: '4-саты', title: 'Дәлел', type: 'text', prompt: 'Тақырыпты түсіндіруде қандай әрекет маңызды?', answers: ['дәлелдеу', 'салыстыру', 'талдау'], explanation: 'Талдау, салыстыру және дәлелдеу негізгі әрекеттер болып саналады.' },
        { stage: '5-саты', title: 'Қорытынды', type: 'choice', prompt: 'Жақсы жауаптың белгісі қайсы?', options: ['Нақты әрі логикалық жауап', 'Өте қысқа атау', 'Тек суретке қарау'], answer: 0, explanation: 'Жауап нақты, логикалық және дәлелді болуы керек.' }
      ]
    },
    alkane: {
      summary: `${shortTitle} тақырыбы қаныққан көмірсутектердің формуласы, изомериясы және қасиеттері арқылы ашылады.`,
      conspect: ['Алкандар - тек дара байланысы бар қаныққан көмірсутектер.', 'Жалпы формуласы CnH2n+2, гомологтық қатарға жатады.', 'Алкандарға жану және орынбасу реакциялары тән.', 'Алкандар табиғи газ бен мұнай құрамында және отын ретінде кең қолданылады.'],
      textbook: ['Алкандардың жалпы формуласын жазып, n=5 үшін молекулалық формуланы анықтаңыз.', 'Метаннан бастап алты мүшелі гомологтық қатарды жазыңыз және атаңыз.', 'C5H12 формуласына сәйкес барлық құрылымдық изомерлерді көрсетіңіз.', 'Пропанның толық жану реакция теңдеуін жазыңыз.', 'Метанның хлормен орынбасу реакциясын теңдеумен дәлелдеңіз.', 'Алкандардың қолданылуына екі мысал жазыңыз.'],
      problems: [
        { task: 'Салыстырмалы молекулалық массасы 44 болатын алканның формуласын анықтаңыз.', source: 'Химия есептер жинағы, алкандар бөлімі' },
        { task: '22,4 л метан жанғанда түзілетін көмірқышқыл газының көлемін есептеңіз.', source: 'Химия есептер жинағы, алкандар бөлімі' },
        { task: '28 г этан толық жанғанда түзілетін судың зат мөлшерін табыңыз.', source: 'Химия есептер жинағы, алкандар бөлімі' },
        { task: 'Этан мен пропанның сутек бойынша салыстырмалы тығыздығын есептеңіз.', source: 'Химия есептер жинағы, алкандар бөлімі' },
        { task: '60 м3 этан жанғанда түзілетін CO2 көлемін анықтаңыз.', source: 'Химия есептер жинағы, алкандар бөлімі' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Жалпы формула', type: 'choice', prompt: 'Алкандардың жалпы формуласы қайсы?', options: ['CnH2n+2', 'CnH2n', 'CnH2n-2'], answer: 0, explanation: 'Алкандар үшін жалпы формула CnH2n+2.' },
        { stage: '2-саты', title: 'Формула', type: 'text', prompt: 'Этанның формуласын жазыңыз.', answers: ['c2h6'], explanation: 'Этанның молекулалық формуласы C2H6.' },
        { stage: '3-саты', title: 'Реакция', type: 'text', prompt: 'Алкандарға тән бір реакцияны жазыңыз.', answers: ['жану', 'орынбасу'], explanation: 'Алкандарға жану және орынбасу реакциялары тән.' },
        { stage: '4-саты', title: 'Қатар', type: 'choice', prompt: 'Метан қай қатардың бірінші мүшесі?', options: ['Алкандар', 'Алкендер', 'Алкиндер'], answer: 0, explanation: 'Метан - алкандардың бірінші мүшесі.' },
        { stage: '5-саты', title: 'Қолданылуы', type: 'choice', prompt: 'Алкандар көбіне қайда кездеседі?', options: ['Табиғи газ бен мұнайда', 'Тек суда', 'Тек минералдарда'], answer: 0, explanation: 'Алкандар табиғи газ бен мұнай құрамында жиі кездеседі.' }
      ]
    },
    alkene: {
      summary: `${shortTitle} тақырыбы қос байланыс, изомерия және қосылу реакциялары арқылы қарастырылады.`,
      conspect: ['Алкендер - құрамында бір қос байланысы бар қанықпаған көмірсутектер.', 'Жалпы формуласы CnH2n, қос байланыс реакцияға ең белсенді орын болады.', 'Оларға қосылу, тотығу және полимерлену реакциялары тән.', 'Алкендер полимер өндіруде және органикалық синтезде маңызды шикізат болып саналады.'],
      textbook: ['Алкендердің жалпы формуласын жазып, n=5 болса молекулалық формуланы анықтаңыз.', 'Этеннен бастап алты мүшелі гомологтық қатардың формулаларын жазыңыз және атаңыз.', 'C4H8 формуласына сәйкес алкендердің құрылымдық изомерлерін жазыңыз.', 'Бутен-1-дің толық гидрлену реакция теңдеуін жазыңыз.', 'Пропенге бром суы әсер еткендегі реакция теңдеуін жазыңыз.', 'Этеннің полимерлену реакция теңдеуін жазып, алынатын полимерді атаңыз.'],
      problems: [
        { task: '6,72 л көмірқышқыл газы және 3,6 г су түзілген болса, алкеннің формуласын анықтаңыз.', source: 'Химия есептер жинағы, алкендер бөлімі' },
        { task: 'Салыстырмалы молекулалық массасы 42 болатын алкеннің формуласын табыңыз.', source: 'Химия есептер жинағы, алкендер бөлімі' },
        { task: '14 г этен толық гидрленгенде түзілетін этанның массасын есептеңіз.', source: 'Химия есептер жинағы, алкендер бөлімі' },
        { task: 'Пропенге 1 моль бром қосылғанда түзілетін өнімнің формуласын жазыңыз.', source: 'Химия есептер жинағы, алкендер бөлімі' },
        { task: 'Этиленнен 80% шығыммен 55,5 г этанол алу үшін қажет этилен массасын анықтаңыз.', source: 'Химия есептер жинағы, алкендер бөлімі' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Байланыс типі', type: 'choice', prompt: 'Алкендерде қандай байланыс болады?', options: ['Қос байланыс', 'Тек дара байланыс', 'Үш байланыс'], answer: 0, explanation: 'Алкендерге тән белгі - қос байланыс.' },
        { stage: '2-саты', title: 'Формула', type: 'text', prompt: 'Этеннің формуласын жазыңыз.', answers: ['c2h4'], explanation: 'Этеннің молекулалық формуласы C2H4.' },
        { stage: '3-саты', title: 'Сапалық реакция', type: 'choice', prompt: 'Алкендер бром суын не істейді?', options: ['Түссіздендіреді', 'Қызылға бояйды', 'Өзгертпейді'], answer: 0, explanation: 'Қанықпағандықты бром суын түссіздендіру арқылы анықтайды.' },
        { stage: '4-саты', title: 'Химиялық қасиет', type: 'text', prompt: 'Алкендерге тән бір реакцияны атаңыз.', answers: ['қосылу', 'полимерлену', 'тотығу'], explanation: 'Алкендерге қосылу және полимерлену реакциялары тән.' },
        { stage: '5-саты', title: 'Жалпы формула', type: 'choice', prompt: 'Алкендердің жалпы формуласы қайсы?', options: ['CnH2n', 'CnH2n+2', 'CnH2n-2'], answer: 0, explanation: 'Алкендердің жалпы формуласы CnH2n.' }
      ]
    },
    alkyne: {
      summary: `${shortTitle} тақырыбы үш байланыс, алу жолдары және қосылу реакциялары арқылы ашылады.`,
      conspect: ['Алкиндер - құрамында бір үш байланысы бар қанықпаған көмірсутектер.', 'Жалпы формуласы CnH2n-2, үш байланыс олардың ерекше қасиетін анықтайды.', 'Алкиндерге қосылу және тотығу реакциялары тән.', 'Этин өндірісте дәнекерлеуде және синтезде қолданылатын маңызды зат.'],
      textbook: ['Алкиндердің жалпы формуласын жазып, n=4 үшін молекулалық формуланы анықтаңыз.', 'Этиннен бастап бес мүшелі гомологтық қатарды жазыңыз және атаңыз.', 'C4H6 формуласына сәйкес алкин изомерлерін көрсетіңіз.', 'Бутин-1-дің толық гидрлену реакция теңдеуін жазыңыз.', 'Этинге бромның қосылу теңдеуін жазыңыз.', 'Алкиндердің қолданылуын екі мысалмен түсіндіріңіз.'],
      problems: [
        { task: 'Салыстырмалы молекулалық массасы 26 болатын алкинді атаңыз.', source: 'Химия есептер жинағы, алкиндер бөлімі' },
        { task: '2,24 л этин жанғанда түзілетін көмірқышқыл газының көлемін есептеңіз.', source: 'Химия есептер жинағы, алкиндер бөлімі' },
        { task: 'Алкинге 2 моль сутек қосылғанда алынатын өнімді анықтаңыз.', source: 'Химия есептер жинағы, алкиндер бөлімі' },
        { task: 'C4H6 үшін мүмкін құрылымдарды жазып, қайсысы алкин екенін белгілеңіз.', source: 'Химия есептер жинағы, алкиндер бөлімі' },
        { task: 'Құрамында қоспасы бар кальций карбидінен алынатын ацетилен көлемін есептеңіз.', source: 'Химия есептер жинағы, алкиндер бөлімі' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Негізгі белгі', type: 'choice', prompt: 'Алкиндердің басты белгісі қандай?', options: ['Үш байланыс', 'Қос байланыс', 'Тек дара байланыс'], answer: 0, explanation: 'Алкиндерде үш байланыс болады.' },
        { stage: '2-саты', title: 'Формула', type: 'text', prompt: 'Этиннің формуласын жазыңыз.', answers: ['c2h2'], explanation: 'Этиннің формуласы C2H2.' },
        { stage: '3-саты', title: 'Жалпы формула', type: 'choice', prompt: 'Алкиндердің жалпы формуласы қайсы?', options: ['CnH2n-2', 'CnH2n', 'CnH2n+2'], answer: 0, explanation: 'Алкиндердің жалпы формуласы CnH2n-2.' },
        { stage: '4-саты', title: 'Химиялық қасиет', type: 'text', prompt: 'Алкинге тән бір реакцияны атаңыз.', answers: ['қосылу', 'тотығу'], explanation: 'Қосылу реакциялары алкиндер үшін өте тән.' },
        { stage: '5-саты', title: 'Қолданылуы', type: 'choice', prompt: 'Этин қайда жиі қолданылады?', options: ['Дәнекерлеуде', 'Тек суда ерітуге', 'Тек тыңайтқыш ретінде'], answer: 0, explanation: 'Этин дәнекерлеу жұмыстарында кең қолданылады.' }
      ]
    },
    arene: {
      summary: `${shortTitle} тақырыбы ароматты сақина, орынбасу реакциялары және қолданылуы арқылы қарастырылады.`,
      conspect: ['Арендер молекуласында бензол сақинасы болады.', 'Ароматтық жүйенің тұрақтылығы арендердің ерекше қасиетін түсіндіреді.', 'Оларға қосылудан гөрі орынбасу реакциялары тән.', 'Бензол және оның туындылары өндірісте маңызды шикізат болып табылады.'],
      textbook: ['Бензол сақинасының құрылысын сызып, оның ерекшелігін түсіндіріңіз.', 'Бензол, толуол, этилбензол қатарын жазып, айырмасын атаңыз.', 'C8H10 формуласына сәйкес арен изомерлерін атаңыз.', 'Бензолдың хлорлану немесе нитрлену реакция теңдеуін жазыңыз.', 'Бензол мен алкеннің бром суымен әрекеттесуін салыстырыңыз.', 'Ароматты көмірсутектердің екі қолданылу саласын жазыңыз.'],
      problems: [
        { task: '78 г бензол жанғанда түзілетін көмірқышқыл газының мөлшерін есептеңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Бензолдың салыстырмалы молекулалық массасын анықтаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'C8H10 үшін ароматты қосылыстардың санын атаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Бензолдың орынбасу реакциясының өнімін формуламен көрсетіңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Бензол сақинасы бар бір өндірістік шикізатты атап, қолданылуын түсіндіріңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Негізгі белгі', type: 'choice', prompt: 'Арендердің басты белгісі не?', options: ['Бензол сақинасы', 'Үш байланыс', 'Тек гидроксил тобы'], answer: 0, explanation: 'Арендер бензол сақинасы бар қосылыстарға жатады.' },
        { stage: '2-саты', title: 'Формула', type: 'text', prompt: 'Бензолдың формуласын жазыңыз.', answers: ['c6h6'], explanation: 'Бензолдың молекулалық формуласы C6H6.' },
        { stage: '3-саты', title: 'Реакция типі', type: 'choice', prompt: 'Арендерге қай реакция көбірек тән?', options: ['Орынбасу', 'Тек жану', 'Тек гидролиз'], answer: 0, explanation: 'Ароматты жүйе тұрақты болғандықтан орынбасу реакциялары жиі жүреді.' },
        { stage: '4-саты', title: 'Ерекшелік', type: 'text', prompt: 'Бензолға тән бір ерекшелікті жазыңыз.', answers: ['сақина', 'ароматты', 'тұрақты'], explanation: 'Бензол сақиналы және ароматты тұрақты жүйе түзеді.' },
        { stage: '5-саты', title: 'Қолданылуы', type: 'choice', prompt: 'Бензолдың қолданылуы қай салада бар?', options: ['Органикалық синтезде', 'Тек тағам ретінде', 'Тек минерал ретінде'], answer: 0, explanation: 'Бензол органикалық синтездің маңызды шикізаты.' }
      ]
    },
    alcohol: {
      summary: `${shortTitle} тақырыбы гидроксил тобы, қасиеттері және қолданылуы арқылы ашылады.`,
      conspect: ['Спирттер мен фенолдардың негізгі белгісі - гидроксил тобы.', 'Гидроксил тобының молекулада орналасуы олардың қасиетіне әсер етеді.', 'Спирттерге тотығу, орынбасу және кей жағдайда натриймен әрекеттесу тән.', 'Этанол еріткіш, антисептик және өндірістік шикізат ретінде қолданылады.'],
      textbook: ['Спирттердің функционалдық тобын көрсетіңіз.', 'Біратомды және көпатомды спирттерге мысал келтіріңіз.', 'Этанолдың натриймен әрекеттесу реакция теңдеуін жазыңыз.', 'Спирт пен фенолдың бір ұқсастығы мен бір айырмашылығын көрсетіңіз.', 'Салыстырмалы молекулалық массасы 46 болатын спирттің формуласын атаңыз.', 'Спирттердің қолданылуын екі мысалмен түсіндіріңіз.'],
      problems: [
        { task: 'Салыстырмалы молекулалық массасы 46 болатын спиртті анықтаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: '9,2 г этанол жанғанда түзілетін судың массасын есептеңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Этанолдың формуласы бойынша ондағы оттек атомдарының санын көрсетіңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Фенол мен спирттің қайсысы қышқылдау қасиет көрсететінін түсіндіріңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Көпатомды спиртке бір мысал келтіріп, қолданылуын жазыңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Функционалдық топ', type: 'choice', prompt: 'Спирттердің функционалдық тобы қайсы?', options: ['-OH', '-COOH', '-NH2'], answer: 0, explanation: 'Спирттерге гидроксил тобы тән.' },
        { stage: '2-саты', title: 'Формула', type: 'text', prompt: 'Этанолдың формуласын жазыңыз.', answers: ['c2h5oh', 'c2h6o'], explanation: 'Этанолды C2H5OH деп жаза аламыз.' },
        { stage: '3-саты', title: 'Химиялық қасиет', type: 'choice', prompt: 'Спирттерге тән әрекеттесудің бірін таңдаңыз.', options: ['Натриймен әрекеттесу', 'Тек ядролық реакция', 'Тек тұнба түзу'], answer: 0, explanation: 'Спирттер натриймен әрекеттесіп, сутек бөле алады.' },
        { stage: '4-саты', title: 'Айырмашылық', type: 'text', prompt: 'Фенолдың спирттен бір айырмасын жазыңыз.', answers: ['ароматты сақина', 'сақинаға жалғанған', 'ароматты'], explanation: 'Фенолда гидроксил тобы ароматты сақинаға байланысқан.' },
        { stage: '5-саты', title: 'Қолданылуы', type: 'choice', prompt: 'Этанолдың кең тараған қолданылуы қайсы?', options: ['Антисептик және еріткіш ретінде', 'Тек құрылыс материалы ретінде', 'Тек тыңайтқыш ретінде'], answer: 0, explanation: 'Этанол антисептик және еріткіш ретінде жиі қолданылады.' }
      ]
    },
    halogen: {
      summary: `${shortTitle} тақырыбы галогендердің орны, қасиеті және тотығтырғыш белсенділігі арқылы қарастырылады.`,
      conspect: ['Галогендер - периодтық жүйенің 17-тобындағы белсенді бейметалдар.', 'Сыртқы қабатында жеті электрон болғандықтан, олар электрон қосып алуға бейім.', 'Тотығтырғыш қасиеті күшті, топ бойынша бұл қасиет өзгереді.', 'Хлор, бром, иодтың тұрмыста және өндірісте маңызы зор.'],
      textbook: ['Галогендердің периодтық жүйедегі орнын көрсетіңіз.', 'Хлор, бром, иодтың белсенділік қатарын жазыңыз.', 'Хлордың сутекпен немесе натриймен әрекеттесу теңдеуін жазыңыз.', 'Белсендірек галогеннің тұздан әлсізін ығыстыруын мысалмен көрсетіңіз.', 'Галогендердің екі қолданылуын және бір қауіпсіздік ережесін жазыңыз.'],
      problems: [
        { task: '71 г хлордың зат мөлшерін есептеңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Қай галоген күшті тотықтырғыш екенін түсіндіріңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Хлорсутектің формуласы бойынша молекулалық массасын анықтаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Галогендердің топ бойынша радиусының өзгеруін қысқаша түсіндіріңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Белсендірек галогеннің тұз ерітіндісінен әлсізін ығыстыруына мысал келтіріңіз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' }
      ],
      quiz: [
        { stage: '1-саты', title: 'Орны', type: 'choice', prompt: 'Галогендер қай топта орналасқан?', options: ['17-топта', '1-топта', '14-топта'], answer: 0, explanation: 'Галогендер 17-топқа жатады.' },
        { stage: '2-саты', title: 'Қасиет', type: 'text', prompt: 'Галогендердің бір күшті қасиетін жазыңыз.', answers: ['тотықтырғыш', 'күшті тотықтырғыш'], explanation: 'Галогендер күшті тотықтырғыш қасиет көрсетеді.' },
        { stage: '3-саты', title: 'Қолданылуы', type: 'choice', prompt: 'Хлорды қайда жиі қолданады?', options: ['Су тазартуда', 'Тек бояуда', 'Тек шыны жасауда'], answer: 0, explanation: 'Хлор су тазарту процесінде қолданылады.' },
        { stage: '4-саты', title: 'Заңдылық', type: 'text', prompt: 'Топ бойынша төмендегенде қандай көрсеткіш артады?', answers: ['радиус', 'атом радиусы'], explanation: 'Топ бойынша төмендеген сайын атом радиусы артады.' },
        { stage: '5-саты', title: 'Қауіпсіздік', type: 'choice', prompt: 'Галогендермен жұмыс істегенде не маңызды?', options: ['Қауіпсіздік ережесін сақтау', 'Тек атауын жаттау', 'Ештеңе қажет емес'], answer: 0, explanation: 'Белсенді заттармен жұмыс істегенде қауіпсіздік ережесі міндетті.' }
      ]
    },
    'acid-base': {
      summary: `${shortTitle} тақырыбы ерітінді ортасы, pH және бейтараптану заңдылықтары арқылы ашылады.`,
      conspect: ['Қышқыл-негіздік орта ерітіндідегі иондарға байланысты анықталады.', 'pH көрсеткіші ортаның қышқыл, бейтарап немесе сілтілік екенін көрсетеді.', 'Индикаторлар мен титрлеу нәтижесі ортаның қасиетін дәлелдеуге көмектеседі.', 'Бұл тақырып зертханалық тәжірибеде және күнделікті өмірде жиі кездеседі.'],
      textbook: ['pH ұғымын түсіндіріп, қышқыл, бейтарап және сілтілік ортаға мысал келтіріңіз.', 'Индикатордың түс өзгерісін орта түрімен байланыстырыңыз.', 'Қышқыл мен негіздің бір ұқсастығы мен бір айырмашылығын жазыңыз.', 'Бейтараптану реакциясының теңдеуін құрастырыңыз.', 'Титрлеудің мақсатын қысқаша түсіндіріңіз.'],
      problems: [
        { task: 'pH=3 болған ерітіндінің орта түрін анықтаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'pH=11 ерітіндісі үшін ортаны атаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Бейтараптану теңдеуі бойынша тұз массасын есептеуге арналған жазба құрыңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Индикатор нәтижесі бойынша белгісіз ерітіндінің ортасын болжаңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' },
        { task: 'Титрлеу нәтижесі арқылы белгісіз концентрацияны анықтау сызбасын құрыңыз.', source: 'Химия есептер жинағына сай күрделендірілген тапсырма' }
      ],
      quiz: [
        { stage: '1-саты', title: 'pH', type: 'choice', prompt: 'Қышқыл орта үшін pH қандай?', options: ['7-ден кіші', '7-ге тең', '7-ден үлкен'], answer: 0, explanation: 'Қышқыл ортада pH 7-ден кіші болады.' },
        { stage: '2-саты', title: 'Көрсеткіш', type: 'text', prompt: 'Ерітінді ортасын сипаттайтын көрсеткішті жазыңыз.', answers: ['ph', 'рн'], explanation: 'Ерітінді ортасын сипаттауда pH көрсеткіші қолданылады.' },
        { stage: '3-саты', title: 'Титрлеу', type: 'choice', prompt: 'Титрлеудің мақсаты не?', options: ['Ерітінді концентрациясын анықтау', 'Тек түс өзгерту', 'Тек қыздыру'], answer: 0, explanation: 'Титрлеу белгісіз концентрацияны анықтауға көмектеседі.' },
        { stage: '4-саты', title: 'Сілтілік орта', type: 'text', prompt: 'Сілтілік орта үшін pH қандай болады?', answers: ['7 ден үлкен', 'үлкен'], explanation: 'Сілтілік ортада pH 7-ден үлкен.' },
        { stage: '5-саты', title: 'Бейтарап орта', type: 'choice', prompt: 'Бейтарап орта үшін pH неге тең?', options: ['7', '1', '14'], answer: 0, explanation: 'Бейтарап ортада pH шамамен 7.' }
      ]
    }
  };

  const family = inferFamily();
  const template = specialPacks[sectionNumber] || LIBRARY[family] || LIBRARY.generic;

  const buildConspect = () => {
    const summary = compact(template.summary || topic.summary) || `${shortTitle} тақырыбы ${chapter.title} аясында сатылай талдау арқылы қарастырылады.`;
    const conspect = Array.isArray(template.conspect) && template.conspect.length ? template.conspect : LIBRARY.generic.conspect;
    return [
      { title: 'Кіріспе', text: summary },
      { title: 'Тірек ұғым', text: conspect[0] || '' },
      { title: 'Құрылым және қасиет', text: `${conspect[1] || ''} ${conspect[2] || ''}`.trim() },
      { title: 'Маңызы', text: conspect[3] || '' }
    ];
  };

  const buildStepwiseTasks = () => {
    if (Array.isArray(template.stepwise) && template.stepwise.length) {
      return template.stepwise.map((item) => ({
        stage: fill(item.stage),
        task: fill(item.task),
        support: fill(item.support)
      }));
    }
    const stages = ['Анықтау', 'Құрылысын тану', 'Қасиетін дәлелдеу', 'Салыстыру және есеп', 'Қорытынды'];
    const lessonFlow = Array.isArray(topic.lessonFlow) && topic.lessonFlow.length ? topic.lessonFlow : [
      `${shortTitle} ұғымын анықтау.`,
      'Тақырыптың негізгі құрылымдық белгісін табу.',
      'Қасиетін немесе реакциясын мысалмен дәлелдеу.',
      'Ұқсас затпен салыстыру не қысқа есеп шығару.',
      'Қорытынды шығару.'
    ];
    const supports = Array.isArray(topic.interactiveTasks) && topic.interactiveTasks.length ? topic.interactiveTasks : [
      'Тақтада кілт сөздерді сәйкестендір.',
      'Қысқа сызба немесе формула жаз.',
      'Реакцияны ауызша дәлелде.',
      'Жұппен салыстырып жауап бер.',
      'Бір сөйлемдік қорытынды айт.'
    ];
    return lessonFlow.slice(0, 5).map((task, index) => ({
      stage: stages[index] || `Қадам ${index + 1}`,
      task,
      support: supports[index] || supports[supports.length - 1]
    }));
  };

  const buildTextbookTasks = () => {
    const source = Array.isArray(template.textbook) && template.textbook.length ? template.textbook : LIBRARY.generic.textbook;
    return Array.from(new Set(source.map(fill))).slice(0, 8);
  };

  const buildProblemBookTasks = () => {
    const source = Array.isArray(template.problems) && template.problems.length ? template.problems : LIBRARY.generic.problems;
    return {
      intro: template.problemIntro || `${shortTitle} тақырыбына сәйкес ${source.length} күрделі есеп берілді. Әр есепті шығарып, қысқа дәлел жазыңыз.`,
      items: source.map((item) => {
        if (typeof item === 'string') {
          return { task: fill(item), source: 'Химия есептер жинағына сай күрделендірілген есеп' };
        }
        return {
          task: fill(item.task),
          source: item.source || 'Химия есептер жинағына сай күрделендірілген есеп'
        };
      })
    };
  };

  const buildAssessment = () => ({
    intro: `${shortTitle} бойынша 10 тест берілді. Әр дұрыс жауап ${QUIZ_ITEM_POINTS} балл.`,
    criteria: Array.isArray(template.criteria) && template.criteria.length ? template.criteria : [
      'Негізгі ұғымды дұрыс атауы',
      'Формула не құрылымды нақты көрсетуі',
      'Реакцияны немесе дәлелді сауатты жазуы',
      'Салыстыру мен қорытындыны түсінікті беруі'
    ]
  });

  const buildSupplementalQuiz = () => {
    const conspect = Array.isArray(template.conspect) && template.conspect.length ? template.conspect : LIBRARY.generic.conspect;
    const familyLabels = {
      generic: 'органикалық химияның жалпы тақырыптары',
      alkane: 'алкандар',
      alkene: 'алкендер',
      alkyne: 'алкиндер',
      arene: 'арендер',
      alcohol: 'спирттер мен фенолдар',
      halogen: 'галогендер',
      'acid-base': 'қышқыл-негіздік тақырыптар'
    };
    const familyLabel = familyLabels[family] || familyLabels.generic;
    const summaryFact = compact(template.summary || topic.summary) || `${shortTitle} тақырыбы органикалық химияға қатысты.`;
    const fact1 = conspect[0] || summaryFact;
    const fact2 = conspect[1] || fact1;
    const fact3 = conspect[3] || summaryFact;

    return [
      { stage: 'Тест 6', title: 'Дұрыс тұжырым', type: 'choice', prompt: `${shortTitle} туралы дұрыс тұжырымды таңдаңыз.`, options: [fact1, 'Бұл тақырып тек ядролық реакцияларды қарастырады.', 'Бұл тақырыпта органикалық заттар қолданылмайды.'], answer: 0, explanation: fact1 },
      { stage: 'Тест 7', title: 'Жіктеу', type: 'choice', prompt: `${shortTitle} қай бағытқа көбірек жатады?`, options: [familyLabel, 'металдар өндірісі', 'астрономиялық бақылаулар'], answer: 0, explanation: `Бұл тақырып ${familyLabel} бағытына жатады.` },
      { stage: 'Тест 8', title: 'Ерекшелік', type: 'choice', prompt: 'Осы тақырыпқа тән ерекшелікті таңдаңыз.', options: [fact2, 'Бұл тақырыпта көміртек қосылыстары мүлде қарастырылмайды.', 'Барлық құбылыс тек физика заңымен түсіндіріледі.'], answer: 0, explanation: fact2 },
      { stage: 'Тест 9', title: 'Практикалық маңызы', type: 'choice', prompt: 'Тақырыптың маңызы қай жауапта дұрыс берілген?', options: [fact3, 'Практикалық маңызы жоқ.', 'Тек тарих пәніне қатысты.'], answer: 0, explanation: fact3 },
      { stage: 'Тест 10', title: 'Қорытынды', type: 'choice', prompt: `${shortTitle} тақырыбын меңгеруде не маңызды?`, options: ['Формула, құрылым және қасиетті бірге талдау', 'Тек атауын жаттау', 'Есеп шығармай өту'], answer: 0, explanation: 'Тақырыпты толық түсіну үшін формула, құрылым және қасиетті байланыстыра талдау қажет.' }
    ];
  };

  const buildQuiz = () => {
    const source = Array.isArray(template.quiz) && template.quiz.length ? template.quiz : LIBRARY.generic.quiz;
    const fullSet = [...source, ...buildSupplementalQuiz()].slice(0, 10);
    return fullSet.map((item, index) => ({
      ...item,
      stage: `Тест ${index + 1}`,
      title: fill(item.title || ''),
      prompt: fill(item.prompt),
      explanation: fill(item.explanation),
      options: item.options ? item.options.map(fill) : undefined,
      placeholder: item.placeholder || 'Жауабыңызды жазыңыз'
    }));
  };

  const renderQuiz = (quiz) => {
    const container = document.getElementById('quickCheckList');
    if (!container) return;
    container.innerHTML = quiz.map((item, index) => {
      const top = `
        <div class="quiz-item-top">
          <h3>${escapeHtml(item.stage || `Тест ${index + 1}`)}</h3>
          <span class="quiz-point-tag">${QUIZ_ITEM_POINTS} балл</span>
        </div>`;
      const prompt = item.title
        ? `<p class="quiz-prompt"><strong>${escapeHtml(item.title)}.</strong> ${escapeHtml(item.prompt)}</p>`
        : `<p class="quiz-prompt">${escapeHtml(item.prompt)}</p>`;
      if (item.type === 'choice') {
        const options = item.options.map((option, optionIndex) => `
          <label class="quiz-option">
            <input type="radio" name="quiz-${index}" value="${optionIndex}">
            <span>${escapeHtml(option)}</span>
          </label>`).join('');
        return `
          <article class="quiz-item" data-quiz-index="${index}">
            ${top}
            ${prompt}
            <div class="quiz-options">${options}</div>
            <div class="stage-card-actions">
              <button class="secondary-btn stage-check-btn" type="button" data-check-index="${index}">Осы тесті тексеру</button>
            </div>
            <p class="quiz-feedback" hidden></p>
          </article>`;
      }
      return `
        <article class="quiz-item" data-quiz-index="${index}">
          ${top}
          ${prompt}
          <input class="quiz-input" type="text" data-text-answer="${index}" placeholder="${escapeHtml(item.placeholder)}">
          <div class="stage-card-actions">
            <button class="secondary-btn stage-check-btn" type="button" data-check-index="${index}">Осы тесті тексеру</button>
          </div>
          <p class="quiz-feedback" hidden></p>
        </article>`;
    }).join('');
  };

  const evaluateSingle = (quiz, index) => {
    const item = quiz[index];
    if (!item) return 0;
    const card = document.querySelector(`[data-quiz-index="${index}"]`);
    if (!card) return 0;
    const feedback = card.querySelector('.quiz-feedback');
    let isCorrect = false;

    if (item.type === 'choice') {
      const checked = card.querySelector(`input[name="quiz-${index}"]:checked`);
      isCorrect = checked ? Number(checked.value) === item.answer : false;
    } else {
      const input = card.querySelector('[data-text-answer]');
      const value = input ? input.value : '';
      const normalizedValue = normalizeAnswer(value);
      const normalizedFormulaValue = normalizeFormulaish(value);
      const answers = (item.answers || []).flatMap((answer) => [normalizeAnswer(answer), normalizeFormulaish(answer)]);
      isCorrect = answers.includes(normalizedValue) || answers.includes(normalizedFormulaValue);
    }

    card.classList.remove('is-correct', 'is-wrong');
    card.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    if (feedback) {
      feedback.hidden = false;
      feedback.textContent = `${isCorrect ? 'Дұрыс.' : 'Қайта қарап көріңіз.'} ${item.explanation}`;
    }
    return isCorrect ? QUIZ_ITEM_POINTS : 0;
  };

  const updateScoreSummary = (quiz, finalCheck = false) => {
    const cards = [...document.querySelectorAll('.quiz-item[data-quiz-index]')];
    const checkedCount = cards.filter((card) => {
      const feedback = card.querySelector('.quiz-feedback');
      return feedback && !feedback.hidden;
    }).length;
    const score = cards.filter((card) => card.classList.contains('is-correct')).length * QUIZ_ITEM_POINTS;
    const scoreNode = document.getElementById('quizScoreText');
    const assessmentResult = document.getElementById('assessmentResult');

    if (scoreNode) {
      if (checkedCount === 0) {
        scoreNode.textContent = 'Әзірге тексерілген жоқ.';
      } else if (finalCheck) {
        scoreNode.textContent = `Нәтиже: ${score}/${QUIZ_TOTAL_POINTS} балл. ${score === QUIZ_TOTAL_POINTS ? 'Өте жақсы, барлық 5 саты орындалды.' : score >= 8 ? 'Жақсы нәтиже, 1-2 сатыны нақтылау жеткілікті.' : score >= 6 ? 'Негізгі бағыт дұрыс, бірақ қайталау керек.' : 'Конспект пен есептерді қайта қарап шыққан дұрыс.'}`;
      } else {
        scoreNode.textContent = `Ағымдағы нәтиже: ${score}/${QUIZ_TOTAL_POINTS} балл. ${checkedCount}/${quiz.length} тест тексерілді.`;
      }
    }

    if (assessmentResult) {
      assessmentResult.textContent = checkedCount === 0
        ? '10 тест әлі орындалған жоқ.'
        : `Ағымдағы нәтиже: ${score}/${QUIZ_TOTAL_POINTS} балл. Әр тест 1 балл. Барлық 10 тест тексерілгенде толық баға шығады.`;
    }

    return score;
  };

  const evaluateQuiz = (quiz) => {
    let score = 0;
    quiz.forEach((item, index) => {
      score += evaluateSingle(quiz, index);
    });
    updateScoreSummary(quiz, true);
    return score;
  };

  const resetQuiz = () => {
    document.querySelectorAll('.quiz-item').forEach((card) => {
      card.classList.remove('is-correct', 'is-wrong');
      const feedback = card.querySelector('.quiz-feedback');
      if (feedback) {
        feedback.hidden = true;
        feedback.textContent = '';
      }
    });
    document.querySelectorAll('input[type="radio"]').forEach((input) => { input.checked = false; });
    document.querySelectorAll('[data-text-answer]').forEach((input) => { input.value = ''; });
    const scoreNode = document.getElementById('quizScoreText');
    const assessmentResult = document.getElementById('assessmentResult');
    if (scoreNode) scoreNode.textContent = 'Әзірге тексерілген жоқ.';
    if (assessmentResult) assessmentResult.textContent = '10 тест әлі орындалған жоқ.';
  };

  const conspectBlocks = buildConspect();
  const stepwise = buildStepwiseTasks();
  const textbookTasks = buildTextbookTasks();
  const assessment = buildAssessment();
  const problemBook = buildProblemBookTasks();
  const quiz = buildQuiz();
  const summaryText = compact(template.summary || topic.summary);

  document.title = `${topic.title} | ${grade.label} | Сатылай талдау`;
  document.getElementById('backToChapter').href = chapterHref;
  document.getElementById('crumbTopicGradeLink').href = gradeHref;
  document.getElementById('crumbTopicGradeLink').textContent = grade.label;
  document.getElementById('crumbTopicChapterLink').href = chapterHref;
  document.getElementById('crumbTopicChapterLink').textContent = chapter.title;
  document.getElementById('crumbTopicCurrent').textContent = topic.title;
  document.getElementById('pageTopicGradeChip').textContent = `${grade.label} • ${chapter.title}`;
  document.getElementById('pageTopicTitle').textContent = topic.title;
  document.getElementById('pageTopicSummary').textContent = summaryText;
  document.getElementById('topicMetaText').textContent = `${stepwise.length} саты, ${problemBook.items.length} күрделі есеп, ${quiz.length} тест, жалпы ${QUIZ_TOTAL_POINTS} балл.`;
  document.getElementById('topicStepCount').textContent = `${stepwise.length} саты`;
  document.getElementById('topicTaskCount').textContent = `${quiz.length} тест`;
  document.getElementById('conspectLead').textContent = `${shortTitle} тақырыбы бойынша қысқа конспект төменде берілді.`;
  document.getElementById('assessmentIntro').textContent = `${assessment.intro} Тесті жеке-жеке де, барлығын бірге де тексеруге болады. Жалпы ұпай — ${QUIZ_TOTAL_POINTS} балл.`;
  document.getElementById('assessmentCriteria').innerHTML = assessment.criteria.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  document.getElementById('conspectGrid').innerHTML = conspectBlocks.map((item) => `
    <article class="conspect-card">
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.text)}</p>
    </article>`).join('');
  document.getElementById('textbookTaskList').innerHTML = textbookTasks.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  document.getElementById('stepwiseGrid').innerHTML = stepwise.map((item, index) => `
    <article class="stepwise-card">
      <span class="step-number">${String(index + 1).padStart(2, '0')}</span>
      <h3>${escapeHtml(item.stage)}</h3>
      <p>${escapeHtml(item.task)}</p>
      <small>${escapeHtml(item.support)}</small>
    </article>`).join('');

  const problemBookCard = document.getElementById('problemBookCard');
  const problemBookIntro = document.getElementById('problemBookIntro');
  const problemBookList = document.getElementById('problemBookList');
  if (problemBookCard && problemBookIntro && problemBookList) {
    problemBookCard.hidden = !problemBook.items.length;
    problemBookIntro.textContent = problemBook.intro;
    problemBookList.innerHTML = problemBook.items.map((item) => `
      <li>
        <strong>${escapeHtml(item.task)}</strong>
        <span>${escapeHtml(item.source)}</span>
      </li>`).join('');
  }

  renderQuiz(quiz);

  const checkButton = document.getElementById('checkQuizBtn');
  const resetButton = document.getElementById('resetQuizBtn');
  const quizContainer = document.getElementById('quickCheckList');

  if (quizContainer) {
    quizContainer.addEventListener('click', (event) => {
      const target = event.target.closest('[data-check-index]');
      if (!target) return;
      const index = Number(target.dataset.checkIndex);
      evaluateSingle(quiz, index);
      updateScoreSummary(quiz, false);
    });
  }

  if (checkButton) {
    checkButton.addEventListener('click', () => {
      evaluateQuiz(quiz);
    });
  }
  if (resetButton) resetButton.addEventListener('click', resetQuiz);
})();

