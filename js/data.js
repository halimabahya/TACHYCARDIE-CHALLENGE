/**
 * TACHYCARDIE CHALLENGE — Données pédagogiques
 * Les prénoms et les questions sont volontairement séparés de la logique applicative.
 */
(function () {
  'use strict';

  const STUDENTS = [
    'MADIH MOHAMMED AMINE',
    'MADRARI SALMA',
    'CHAKIE AICHA',
    'AHARDOUN SALMA',
    'HMAMED MOUAD',
    'AIT LHOUSSAIN OUMAYMA',
    'EL MKADDEM MALAK',
    'AJYAL OUMAYMA',
    'EL BADISSI SALMA',
    'ABIAD SOUKAINA',
    'OUHAMMOU WIJDANE',
    'TLATI HIBA',
    'BADIDI HALIMA',
    'EL GHARROUS WIDAD',
    'EL AMRI SALMA',
    'GRIMI FATIMA ZAHRA',
    'ABBASSI MALAK',
    'KAHAICH OUARDA',
    'EL MOGHLAZI FATIMA ZAHRA',
    'DMAMI FATIMA ZAHRA',
    'EL MAKHFI HALIMA',
    'ELKABIR KHADIJA',
    'BOUTJALMOUSTE FATIMA',
    'EL MALYH KHADIJA',
    'BOUBERRAYA ASMAE',
    'LHAMA FATIMA ZAHRA',
    'AHMDANE BOUCHRA',
    'EL HAJJAMI AYA',
    'FATIMA ZAHRAE'
  ];

  const QUESTIONS = [
    {
      id: 1,
      question: 'Quel est le rôle principal du cœur ?',
      arabic: 'ما هو الدور الرئيسي للقلب؟',
      options: {
        A: "Produire l'air",
        B: "Pomper le sang dans tout l'organisme",
        C: 'Fabriquer les os'
      },
      correct: 'B',
      explanation:
        "Le cœur fonctionne comme une pompe. Il propulse le sang dans tout l'organisme pour apporter l'oxygène et les nutriments aux organes.",
      arabicExplanation:
        'القلب يعمل مثل المضخة، حيث يضخ الدم إلى جميع أنحاء الجسم لكي يوصل الأكسجين والمواد الغذائية إلى الأعضاء.'
    },
    {
      id: 2,
      question: 'Le cœur fonctionne comme :',
      arabic: 'القلب يعمل مثل:',
      options: {
        A: 'Un poumon',
        B: 'Un muscle immobile',
        C: 'Une pompe'
      },
      correct: 'C',
      explanation:
        'Le cœur est un organe musculaire creux qui fonctionne comme une pompe pour assurer la circulation sanguine.',
      arabicExplanation:
        'القلب عضو عضلي أجوف يعمل كمضخة لضمان دوران الدم في الجسم.'
    },
    {
      id: 3,
      question: 'Que signifie la fréquence cardiaque ?',
      arabic: 'ماذا يعني معدل ضربات القلب؟',
      options: {
        A: 'Le nombre de battements du cœur par minute',
        B: "La quantité d'air dans les poumons",
        C: 'La température du corps'
      },
      correct: 'A',
      explanation:
        'La fréquence cardiaque correspond au nombre de battements du cœur en une minute.',
      arabicExplanation:
        'معدل ضربات القلب هو عدد المرات التي ينبض فيها القلب خلال دقيقة واحدة.'
    },
    {
      id: 4,
      question:
        'Quelle est la fréquence cardiaque habituelle chez un adulte calme et au repos ?',
      arabic:
        'ما هو المعدل المعتاد لضربات القلب عند شخص بالغ وهادئ وفي حالة راحة؟',
      options: {
        A: '30 à 50 battements par minute',
        B: '60 à 100 battements par minute',
        C: '110 à 150 battements par minute'
      },
      correct: 'B',
      explanation:
        'Chez un adulte calme et au repos, la fréquence cardiaque habituelle est généralement comprise entre 60 et 100 battements par minute.',
      arabicExplanation:
        'عند الشخص البالغ الهادئ وفي حالة راحة، يكون معدل ضربات القلب عادة بين 60 و100 ضربة في الدقيقة.'
    },
    {
      id: 5,
      question: 'Après une course, le cœur bat plus vite. Est-ce toujours anormal ?',
      arabic:
        'بعد الجري، يبدأ القلب بالنبض بسرعة أكبر. هل هذا غير طبيعي دائماً؟',
      options: {
        A: 'Oui, toujours',
        B: 'Cela signifie obligatoirement une maladie cardiaque',
        C: "Non, cela peut être une réaction normale à l'effort"
      },
      correct: 'C',
      explanation:
        "Après un effort physique, le cœur peut accélérer. Une fréquence élevée ne signifie donc pas automatiquement une maladie cardiaque.",
      arabicExplanation:
        'بعد المجهود البدني، يمكن أن تتسارع ضربات القلب. لذلك فإن ارتفاع النبض لا يعني بالضرورة وجود مرض في القلب.'
    },
    {
      id: 6,
      question:
        "Chez l'adulte, au repos, à partir de quelle situation parle-t-on de tachycardie selon le cours ?",
      arabic:
        'عند الشخص البالغ وفي حالة الراحة، متى نتحدث عن تسرع القلب حسب الدرس؟',
      options: {
        A: 'Une fréquence supérieure à 100 battements par minute',
        B: 'Une fréquence inférieure à 60 battements par minute',
        C: 'Une fréquence exactement égale à 60'
      },
      correct: 'A',
      explanation:
        "La tachycardie est caractérisée chez l'adulte par une fréquence cardiaque supérieure à 100 battements par minute au repos.",
      arabicExplanation:
        'تسرع القلب عند الشخص البالغ هو عندما يتجاوز معدل ضربات القلب 100 ضربة في الدقيقة أثناء الراحة.'
    },
    {
      id: 7,
      question: 'La tachycardie est principalement :',
      arabic: 'تسرع القلب هو أساساً:',
      options: {
        A: 'Une diminution de la respiration',
        B: 'Une accélération de la fréquence cardiaque',
        C: 'Un arrêt du cœur'
      },
      correct: 'B',
      explanation:
        'La tachycardie signifie que le cœur bat plus rapidement que la normale au repos.',
      arabicExplanation:
        'تسرع القلب يعني أن القلب ينبض بسرعة أكبر من المعدل المعتاد أثناء الراحة.'
    },
    {
      id: 8,
      question:
        'Une fréquence cardiaque élevée signifie-t-elle automatiquement une maladie cardiaque ?',
      arabic:
        'هل ارتفاع معدل ضربات القلب يعني بالضرورة وجود مرض في القلب؟',
      options: {
        A: 'Oui, dans tous les cas',
        B: 'Oui, seulement chez les jeunes',
        C: "Non, elle peut être une réaction à une autre situation"
      },
      correct: 'C',
      explanation:
        "Une fréquence élevée peut être une réaction à un effort, une fièvre, une douleur ou une autre situation.",
      arabicExplanation:
        'قد يكون ارتفاع ضربات القلب رد فعل للمجهود أو الحمى أو الألم أو حالة أخرى، وليس بالضرورة مرضاً قلبياً.'
    },
    {
      id: 9,
      question:
        'Laquelle de ces situations est une cause physiologique de tachycardie ?',
      arabic: 'أي من الحالات التالية تعتبر سبباً فسيولوجياً لتسرع القلب؟',
      options: {
        A: "L'effort physique",
        B: "L'anémie",
        C: "L'hyperthyroïdie"
      },
      correct: 'A',
      explanation:
        "L'effort physique fait partie des causes physiologiques et émotionnelles présentées dans le cours.",
      arabicExplanation:
        'المجهود البدني من الأسباب الفسيولوجية والعاطفية المذكورة في الدرس.'
    },
    {
      id: 10,
      question: 'Le stress et la peur sont classés parmi les causes :',
      arabic: 'التوتر والخوف يصنفان ضمن أسباب:',
      options: {
        A: 'Électriques cardiaques',
        B: 'Physiologiques et émotionnelles',
        C: 'Uniquement médicamenteuses'
      },
      correct: 'B',
      explanation:
        'Le stress et la peur sont des causes physiologiques et émotionnelles de tachycardie.',
      arabicExplanation:
        'التوتر والخوف من الأسباب الفسيولوجية والعاطفية التي قد تؤدي إلى تسارع القلب.'
    },
    {
      id: 11,
      question: 'Laquelle de ces propositions est une cause médicale ?',
      arabic: 'أي من الاختيارات التالية يعتبر سبباً طبياً؟',
      options: {
        A: 'La peur',
        B: 'Le manque de sommeil',
        C: "L'anémie"
      },
      correct: 'C',
      explanation:
        "L'anémie fait partie des causes médicales citées dans le cours.",
      arabicExplanation:
        'فقر الدم من الأسباب الطبية المذكورة في الدرس.'
    },
    {
      id: 12,
      question: 'La déshydratation signifie :',
      arabic: 'ماذا يعني الجفاف؟',
      options: {
        A: "Un manque d'eau dans l'organisme",
        B: 'Un excès de sommeil',
        C: "Une augmentation de l'oxygène"
      },
      correct: 'A',
      explanation:
        "La déshydratation correspond à un manque d'eau dans l'organisme. Elle figure parmi les causes médicales citées dans le cours.",
      arabicExplanation:
        'الجفاف يعني نقص الماء في الجسم، وهو من الأسباب الطبية المذكورة في الدرس.'
    },
    {
      id: 13,
      question: "L'hypoglycémie correspond à :",
      arabic: 'ماذا يعني انخفاض سكر الدم؟',
      options: {
        A: 'Une augmentation de la température',
        B: 'Une diminution du taux de sucre dans le sang',
        C: 'Une augmentation de la tension'
      },
      correct: 'B',
      explanation:
        'L’hypoglycémie signifie une diminution du taux de sucre dans le sang.',
      arabicExplanation:
        'نقص سكر الدم يعني انخفاض نسبة السكر في الدم.'
    },
    {
      id: 14,
      question:
        "Quelle substance peut favoriser une accélération du cœur lorsqu'elle est consommée en excès ?",
      arabic:
        'أي مادة يمكن أن تساهم في تسارع القلب عند استهلاكها بكثرة؟',
      options: {
        A: "L'eau",
        B: 'Les légumes',
        C: 'La caféine'
      },
      correct: 'C',
      explanation:
        "L'excès de caféine et les boissons énergisantes font partie des éléments cités dans le cours.",
      arabicExplanation:
        'الإفراط في تناول الكافيين ومشروبات الطاقة من العوامل المذكورة في الدرس.'
    },
    {
      id: 15,
      question: 'Quel est le rôle du système électrique du cœur ?',
      arabic: 'ما هو دور النظام الكهربائي للقلب؟',
      options: {
        A: 'Contrôler et organiser les battements du cœur',
        B: 'Fabriquer les globules rouges',
        C: 'Digérer les aliments'
      },
      correct: 'A',
      explanation:
        "Le système électrique participe à l'organisation du rythme cardiaque. Une anomalie peut provoquer une accélération anormale.",
      arabicExplanation:
        'يساهم النظام الكهربائي للقلب في تنظيم ضرباته، وأي خلل فيه قد يؤدي إلى تسارع غير طبيعي.'
    },
    {
      id: 16,
      question: 'Que signifie le mot « palpitations » ?',
      arabic: 'ماذا تعني كلمة خفقان القلب؟',
      options: {
        A: 'Une douleur dans les jambes',
        B: 'La sensation que le cœur bat très vite ou très fort',
        C: 'Une sensation de faim'
      },
      correct: 'B',
      explanation:
        'Les palpitations sont une sensation ressentie par le patient : il a l’impression que son cœur bat très vite ou très fort.',
      arabicExplanation:
        'الخفقان هو إحساس يشعر به المريض بأن قلبه ينبض بسرعة كبيرة أو بقوة.'
    },
    {
      id: 17,
      question: 'Un vertige est :',
      arabic: 'ما هو الدوار؟',
      options: {
        A: 'Une sensation que la tête tourne',
        B: 'Une douleur au ventre',
        C: 'Une transpiration'
      },
      correct: 'A',
      explanation:
        'Le vertige est une sensation que la tête tourne. Il fait partie des symptômes cités dans le cours.',
      arabicExplanation:
        'الدوار هو إحساس بأن الرأس يدور، وهو من الأعراض المذكورة في الدرس.'
    },
    {
      id: 18,
      question: 'Quelle est la différence entre un symptôme et un signe ?',
      arabic: 'ما الفرق بين العَرَض والعلامة؟',
      options: {
        A: 'Ils ont exactement le même sens',
        B: 'Le symptôme est toujours mesuré avec un appareil',
        C: 'Le symptôme est ressenti par le patient, le signe est observé ou mesuré'
      },
      correct: 'C',
      explanation:
        'Le symptôme correspond à ce que ressent le patient. Le signe est ce que le soignant peut observer ou mesurer.',
      arabicExplanation:
        'العَرَض هو ما يشعر به المريض، أما العلامة فهي ما يستطيع مقدم الرعاية ملاحظته أو قياسه.'
    },
    {
      id: 19,
      question:
        'Lequel de ces éléments est un symptôme ressenti par le patient ?',
      arabic: 'أي من العناصر التالية يعتبر عرضاً يشعر به المريض؟',
      options: {
        A: 'La pâleur du visage',
        B: 'Les palpitations',
        C: 'La respiration rapide observée'
      },
      correct: 'B',
      explanation:
        'Les palpitations sont une sensation ressentie par le patient.',
      arabicExplanation: 'الخفقان إحساس يشعر به المريض بنفسه.'
    },
    {
      id: 20,
      question:
        'Lequel de ces éléments est un signe que le soignant peut observer ?',
      arabic:
        'أي من العناصر التالية علامة يستطيع مقدم الرعاية ملاحظتها؟',
      options: {
        A: 'La pâleur du visage',
        B: 'La peur ressentie',
        C: 'Les palpitations ressenties'
      },
      correct: 'A',
      explanation:
        'La pâleur du visage est un signe visible que le soignant peut observer.',
      arabicExplanation:
        'شحوب الوجه علامة ظاهرة يمكن لمقدم الرعاية ملاحظتها.'
    },
    {
      id: 21,
      question:
        'Chez un patient présentant une tachycardie, le pouls peut être :',
      arabic: 'عند مريض يعاني من تسرع القلب، كيف يمكن أن يكون النبض؟',
      options: {
        A: 'Toujours lent',
        B: 'Toujours absent',
        C: 'Rapide et parfois irrégulier'
      },
      correct: 'C',
      explanation:
        'Le cours indique que le pouls peut être rapide et parfois irrégulier.',
      arabicExplanation:
        'يشير الدرس إلى أن النبض قد يكون سريعاً وأحياناً غير منتظم.'
    },
    {
      id: 22,
      question:
        "Face à une anomalie, quel est l'un des premiers rôles de l'aide-soignant(e) ?",
      arabic:
        'عند ملاحظة حالة غير طبيعية، ما أحد الأدوار الأولى لمساعد التمريض؟',
      options: {
        A: 'Poser un diagnostic',
        B: "Observer l'état général du patient",
        C: 'Prescrire un médicament'
      },
      correct: 'B',
      explanation:
        "L'aide-soignant(e) observe l'état général du patient et repère les signes inhabituels. Il ou elle ne pose pas de diagnostic.",
      arabicExplanation:
        'يقوم مساعد التمريض بملاحظة الحالة العامة للمريض واكتشاف العلامات غير المعتادة، لكنه لا يشخص المرض.'
    },
    {
      id: 23,
      question:
        "Un patient se plaint de palpitations. Que doit faire l'aide-soignant(e) ?",
      arabic:
        'مريض يشتكي من خفقان القلب. ماذا يجب على مساعد التمريض أن يفعل؟',
      options: {
        A: 'Écouter ses plaintes et observer son état',
        B: 'Ignorer sa plainte',
        C: 'Lui donner directement un médicament'
      },
      correct: 'A',
      explanation:
        "L'aide-soignant(e) doit écouter les plaintes du patient, observer son état et transmettre les informations à l'infirmier.",
      arabicExplanation:
        'يجب على مساعد التمريض الاستماع إلى شكوى المريض وملاحظة حالته وإبلاغ الممرض بالمعلومات.'
    },
    {
      id: 24,
      question:
        "Pourquoi l'aide-soignant(e) surveille-t-il la régularité du pouls ?",
      arabic: 'لماذا يراقب مساعد التمريض انتظام النبض؟',
      options: {
        A: 'Pour connaître la taille du patient',
        B: 'Pour mesurer sa température uniquement',
        C: 'Pour observer si les battements sont réguliers ou irréguliers'
      },
      correct: 'C',
      explanation:
        'Le cours demande d’observer la fréquence et la régularité du pouls selon les consignes.',
      arabicExplanation:
        'يطلب الدرس ملاحظة سرعة النبض وانتظامه حسب التعليمات.'
    },
    {
      id: 25,
      question: 'Pourquoi faut-il rassurer un patient qui présente un malaise ?',
      arabic: 'لماذا يجب طمأنة المريض الذي يشعر بتوعك؟',
      options: {
        A: 'Pour remplacer les soins infirmiers',
        B: 'Pour lui apporter du calme et du confort',
        C: 'Pour lui demander de faire un effort'
      },
      correct: 'B',
      explanation:
        'L’aide-soignant(e) parle calmement, installe le patient confortablement et favorise le repos.',
      arabicExplanation:
        'يتحدث مساعد التمريض بهدوء، ويضع المريض في وضعية مريحة وآمنة ويساعده على الراحة.'
    },
    {
      id: 26,
      question: 'Que signifie transmettre les observations ?',
      arabic: 'ماذا يعني نقل الملاحظات؟',
      options: {
        A: "Communiquer les observations à l'infirmier",
        B: 'Garder les informations pour soi',
        C: 'Donner un diagnostic au patient'
      },
      correct: 'A',
      explanation:
        "Transmettre signifie communiquer à l'infirmier les observations, les valeurs mesurées, l'heure et l'évolution de l'état du patient.",
      arabicExplanation:
        'نقل الملاحظات يعني إبلاغ الممرض بما تمت ملاحظته، والقيم المقاسة، ووقت القياس، وتطور حالة المريض.'
    },
    {
      id: 27,
      question: "Quand faut-il prévenir immédiatement l'infirmier ?",
      arabic: 'متى يجب إبلاغ الممرض فوراً؟',
      options: {
        A: 'Seulement à la fin de la journée',
        B: 'Uniquement si le patient le demande',
        C: "Devant une anomalie, un signe de gravité ou une dégradation de l'état du patient"
      },
      correct: 'C',
      explanation:
        "Il faut prévenir immédiatement l'infirmier devant une anomalie ou un signe de gravité, sans attendre si l'état se dégrade.",
      arabicExplanation:
        'يجب إبلاغ الممرض فوراً عند وجود خلل أو علامة خطيرة أو تدهور حالة المريض، دون انتظار.'
    },
    {
      id: 28,
      question: 'Quel conseil fait partie de la prévention de la tachycardie ?',
      arabic: 'أي نصيحة تدخل ضمن الوقاية من تسرع القلب؟',
      options: {
        A: 'Éviter toute activité physique',
        B: 'Pratiquer une activité physique régulière et adaptée',
        C: "Boire moins d'eau"
      },
      correct: 'B',
      explanation:
        'Le cours conseille une activité physique régulière et adaptée, une alimentation équilibrée et une bonne hydratation.',
      arabicExplanation:
        'ينصح الدرس بممارسة نشاط بدني منتظم ومناسب، وتناول غذاء متوازن وشرب كمية كافية من الماء.'
    },
    {
      id: 29,
      question: "Quel est le message essentiel pour l'aide-soignant(e) ?",
      arabic: 'ما هي الرسالة الأساسية لمساعد التمريض؟',
      options: {
        A: 'Diagnostiquer et prescrire un traitement',
        B: "Ignorer les changements de l'état du patient",
        C: 'Observer, écouter, surveiller, rassurer et alerter à temps'
      },
      correct: 'C',
      explanation:
        "L'aide-soignant(e) ne pose pas de diagnostic. Son rôle essentiel est d'observer, écouter, surveiller, rassurer et alerter à temps.",
      arabicExplanation:
        'مساعد التمريض لا يشخص المرض. دوره الأساسي هو الملاحظة والاستماع والمراقبة والطمأنة والتبليغ في الوقت المناسب.'
    }
  ];

  const PROGRAM = Object.freeze({
    title: 'TACHYCARDIE CHALLENGE',
    subtitle: 'Quand le cœur bat trop vite...',
    school: 'ELOSIG',
    formation: "FORMATION D'AIDE-SOIGNANT(E)",
    year: 'Année 2026–2027'
  });

  window.TACHY_DATA = Object.freeze({
    STUDENTS: Object.freeze(STUDENTS),
    QUESTIONS: Object.freeze(QUESTIONS),
    TOTAL_STUDENTS: STUDENTS.length,
    TOTAL_QUESTIONS: QUESTIONS.length,
    PROGRAM: Object.freeze(PROGRAM)
  });
})();
