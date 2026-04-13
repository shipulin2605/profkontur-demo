const bcrypt = require('bcryptjs');

const SKILLS = [
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'SQL',
  'PostgreSQL',
  'Git',
  'Linux',
  'TCP/IP',
  'Техподдержка пользователей',
  'Python',
  'PLC',
  'SCADA',
  'Чтение электрических схем',
  'AutoCAD',
  'SolidWorks',
  'Контроль качества',
  '1С:Бухгалтерия',
  'Excel',
  'Складской учет',
  'Figma',
  'Adobe Illustrator',
  'UI/UX',
  'Сервисная коммуникация',
  'Английский B1',
  'Медицинская документация',
  'Асептика',
  'Работа с ЧПУ',
  'Компас-3D',
  'Полуавтоматическая сварка',
  'Лабораторная диагностика',
  'QA',
  'Power BI',
];

const DEMO_ADMIN = {
  email: 'admin@profkontur.ru',
  password: 'admin123',
};

const LEGACY_DEMO_EMAILS = [
  'admin@example.com',
  'ivan@student.com',
  'anna@student.com',
  'oleg@student.com',
  'hr@yandex.com',
  'hr@sber.com',
];

const DEMO_STUDENTS = [
  {
    email: 'ivan.petrov@student.profkontur.ru',
    password: 'student123',
    first_name: 'Иван',
    last_name: 'Петров',
    middle_name: 'Сергеевич',
    age: 19,
    city: 'Москва',
    institution: 'Колледж автоматизации и ИТ № 20',
    specialty: 'Информационные системы и программирование',
    course: 3,
    gpa: 4.8,
    readiness_status: 'open',
    graduation_year: 2027,
    photo_url: '/assets/avatars/student-01.svg',
    bio: 'Собирает учебные веб-сервисы для колледжа, любит понятные интерфейсы и аккуратный код.',
    additional_info: 'Готов к стажировке 20 часов в неделю, быстро включается в командные задачи и уверенно выступает на демо.',
    achievements: [
      'Финалист городского хакатона колледжей Москвы по веб-разработке',
      'Староста учебной команды на чемпионате "Профессионалы"',
    ],
    certificates: [
      'Сертификат "Frontend-разработка на React", 2025',
      'Git и командная разработка, учебный центр колледжа',
    ],
    practices: [
      'Учебная практика в digital-лаборатории колледжа: кабинет абитуриента на Next.js',
      'Производственная практика в студии "МедиаЛайн Digital": верстка лендингов и работа с API',
    ],
    preferred_roles: ['Frontend-разработчик', 'Стажер продуктовой команды'],
    desired_employment_types: ['internship', 'part_time'],
    skills: ['JavaScript', 'TypeScript', 'React', 'SQL', 'Git'],
  },
  {
    email: 'alina.vorontsova@student.profkontur.ru',
    password: 'student123',
    first_name: 'Алина',
    last_name: 'Воронцова',
    middle_name: 'Игоревна',
    age: 20,
    city: 'Санкт-Петербург',
    institution: 'Санкт-Петербургский колледж телекоммуникаций',
    specialty: 'Сетевое и системное администрирование',
    course: 4,
    gpa: 4.6,
    readiness_status: 'selective',
    graduation_year: 2026,
    photo_url: '/assets/avatars/student-02.svg',
    bio: 'Настраивает локальные сети и серверы для учебных классов, любит порядок в инфраструктуре и документации.',
    additional_info: 'Ищет стажировку с акцентом на инфраструктуру, техподдержку и сопровождение рабочих мест.',
    achievements: [
      '1 место в отборе колледжа по компетенции "Сетевое и системное администрирование"',
      'Настроила резервное копирование учебного сервера отдела практики',
    ],
    certificates: [
      'Linux Essentials, 2025',
      'Основы информационной безопасности в образовательной сети',
    ],
    practices: [
      'Практика в сервисной ИТ-службе колледжа: обслуживание классов и принтеров',
      'Стажировка в "Контур Диджитал": настройка тестовых окружений и мониторинга',
    ],
    preferred_roles: ['Стажер системного администратора', 'Специалист первой линии поддержки'],
    desired_employment_types: ['internship', 'part_time'],
    skills: ['Linux', 'TCP/IP', 'Техподдержка пользователей', 'Git', 'SQL'],
  },
  {
    email: 'dmitriy.kuznetsov@student.profkontur.ru',
    password: 'student123',
    first_name: 'Дмитрий',
    last_name: 'Кузнецов',
    middle_name: 'Андреевич',
    age: 20,
    city: 'Екатеринбург',
    institution: 'Уральский политехнический колледж',
    specialty: 'Автоматизация технологических процессов и производств',
    course: 4,
    gpa: 4.7,
    readiness_status: 'open',
    graduation_year: 2026,
    photo_url: '/assets/avatars/student-03.svg',
    bio: 'Сильный технарь по промышленной автоматике: PLC, датчики, визуализация и диагностика линий.',
    additional_info: 'Хочет совмещать производственную стажировку с дипломным проектом по цифровизации участка.',
    achievements: [
      'Победитель регионального кейс-чемпионата по промышленной автоматике',
      'Подготовил макет линии с визуализацией аварийных состояний в SCADA',
    ],
    certificates: [
      'PLC-программирование базового уровня',
      'AutoCAD для техников автоматизации',
    ],
    practices: [
      'Практика на учебном полигоне: программирование контроллеров и датчиков',
      'Производственная практика в "ВолгаАвтоматика": диагностика шкафов управления',
    ],
    preferred_roles: ['Стажер-инженер АСУ ТП', 'Техник по автоматизации'],
    desired_employment_types: ['internship', 'full_time'],
    skills: ['PLC', 'SCADA', 'Чтение электрических схем', 'AutoCAD', 'Контроль качества'],
  },
  {
    email: 'polina.sergeeva@student.profkontur.ru',
    password: 'student123',
    first_name: 'Полина',
    last_name: 'Сергеева',
    middle_name: 'Максимовна',
    age: 18,
    city: 'Казань',
    institution: 'Казанский колледж дизайна и сервиса',
    specialty: 'Дизайн по отраслям',
    course: 3,
    gpa: 4.9,
    readiness_status: 'open',
    graduation_year: 2027,
    photo_url: '/assets/avatars/student-04.svg',
    bio: 'Делает интерфейсы, макеты стендов и визуальные материалы для учебных мероприятий и партнеров колледжа.',
    additional_info: 'Ищет проекты, где можно совмещать дизайн интерфейсов и визуальную коммуникацию бренда.',
    achievements: [
      'Победитель конкурса колледжа на редизайн приемной кампании',
      'Собрала дизайн-систему для учебного портала практики',
    ],
    certificates: [
      'Figma: проектирование интерфейсов',
      'Adobe Illustrator для печатных материалов',
    ],
    practices: [
      'Учебная практика в медиацентре колледжа: афиши и бренд-материалы',
      'Стажировка в "МедиаЛайн Digital": баннеры, UI-kit, карточки вакансий',
    ],
    preferred_roles: ['Junior UI/UX дизайнер', 'Графический дизайнер'],
    desired_employment_types: ['project', 'part_time'],
    skills: ['Figma', 'Adobe Illustrator', 'UI/UX', 'Английский B1'],
  },
  {
    email: 'artem.sokolov@student.profkontur.ru',
    password: 'student123',
    first_name: 'Артем',
    last_name: 'Соколов',
    middle_name: 'Павлович',
    age: 20,
    city: 'Челябинск',
    institution: 'Челябинский механико-технологический колледж',
    specialty: 'Технология машиностроения',
    course: 4,
    gpa: 4.4,
    readiness_status: 'selective',
    graduation_year: 2026,
    photo_url: '/assets/avatars/student-05.svg',
    bio: 'Работает с 3D-моделями деталей и технологическими картами, быстро осваивает производственные регламенты.',
    additional_info: 'Предпочитает сменный график на реальном производстве и задачи по подготовке техпроцессов.',
    achievements: [
      'Лучший студент производственной практики участка мехобработки',
      'Сократил время подготовки чертежей в учебном проекте за счет шаблонов',
    ],
    certificates: [
      'SolidWorks для начинающих технологов',
      'Основы бережливого производства',
    ],
    practices: [
      'Практика в учебных мастерских: техкарты и контроль размеров',
      'Производственная практика на предприятии "СеверСтрой Машиностроение": подготовка КД',
    ],
    preferred_roles: ['Техник-технолог', 'Стажер производственного отдела'],
    desired_employment_types: ['internship', 'full_time'],
    skills: ['SolidWorks', 'Компас-3D', 'Контроль качества', 'Работа с ЧПУ'],
  },
  {
    email: 'maria.fedorova@student.profkontur.ru',
    password: 'student123',
    first_name: 'Мария',
    last_name: 'Федорова',
    middle_name: 'Алексеевна',
    age: 19,
    city: 'Нижний Новгород',
    institution: 'Нижегородский медицинский колледж',
    specialty: 'Сестринское дело',
    course: 3,
    gpa: 4.8,
    readiness_status: 'open',
    graduation_year: 2027,
    photo_url: '/assets/avatars/student-06.svg',
    bio: 'Уверенно ведет меддокументацию, бережно работает с пациентами и спокойно держится в смене.',
    additional_info: 'Открыта к предложениям по частичной занятости и стажировке в лаборатории или клинике.',
    achievements: [
      'Благодарность от базовой клиники за дисциплину и качественную работу с документацией',
      'Куратор волонтерской команды колледжа на профосмотрах',
    ],
    certificates: [
      'Асептика и антисептика: практический курс',
      'Первая помощь и сердечно-легочная реанимация',
    ],
    practices: [
      'Практика в городской поликлинике: прививочный кабинет и прием документации',
      'Стажировка в "МедЛаб Диагностика": подготовка проб и сопровождение пациентов',
    ],
    preferred_roles: ['Медицинская сестра стажер', 'Ассистент лаборатории'],
    desired_employment_types: ['part_time', 'internship'],
    skills: ['Медицинская документация', 'Асептика', 'Сервисная коммуникация'],
  },
  {
    email: 'egor.novikov@student.profkontur.ru',
    password: 'student123',
    first_name: 'Егор',
    last_name: 'Новиков',
    middle_name: 'Викторович',
    age: 18,
    city: 'Самара',
    institution: 'Самарский финансово-экономический колледж',
    specialty: 'Экономика и бухгалтерский учет',
    course: 3,
    gpa: 4.5,
    readiness_status: 'open',
    graduation_year: 2027,
    photo_url: '/assets/avatars/student-07.svg',
    bio: 'Любит цифры, таблицы и наведение порядка в первичке. Быстро разбирается в регламентах и отчетах.',
    additional_info: 'Готов к стажировке в бухгалтерии или финансовом блоке 3-4 дня в неделю.',
    achievements: [
      'Собрал шаблон ежемесячного отчета по закупкам для учебной компании',
      'Финалист олимпиады СПО по прикладной экономике',
    ],
    certificates: [
      '1С:Бухгалтерия. Базовый уровень',
      'Excel и Power BI для начинающих аналитиков',
    ],
    practices: [
      'Учебная практика в колледже: работа с первичными документами и кассой',
      'Стажировка в "ЛогиТрек": сверка документов по поставкам и учет ТМЦ',
    ],
    preferred_roles: ['Бухгалтер-стажер', 'Ассистент финансового отдела'],
    desired_employment_types: ['internship', 'part_time'],
    skills: ['1С:Бухгалтерия', 'Excel', 'Power BI', 'Контроль качества'],
  },
  {
    email: 'sofiya.lebedeva@student.profkontur.ru',
    password: 'student123',
    first_name: 'Софья',
    last_name: 'Лебедева',
    middle_name: 'Романовна',
    age: 18,
    city: 'Сочи',
    institution: 'Сочинский колледж сервиса и туризма',
    specialty: 'Гостиничное дело',
    course: 2,
    gpa: 4.3,
    readiness_status: 'open',
    graduation_year: 2028,
    photo_url: '/assets/avatars/student-08.svg',
    bio: 'Хорошо держит контакт с гостями, быстро учится на практике и уверенно работает по чек-листам сервиса.',
    additional_info: 'Ищет летнюю стажировку или проектную занятость в сервисе, ресепшене или бронировании.',
    achievements: [
      'Лучший волонтер сервисной службы на городском молодежном форуме',
      'Разработала памятку по стандарту встречи гостей для учебного отеля',
    ],
    certificates: [
      'Сервис и гостеприимство: стандарты front desk',
      'Английский для индустрии сервиса',
    ],
    practices: [
      'Практика в учебном отеле колледжа: ресепшен и работа с бронированием',
      'Стажировка в "Гранд Отель Нева": сопровождение гостей и подготовка смены',
    ],
    preferred_roles: ['Стажер службы приема и размещения', 'Администратор смены'],
    desired_employment_types: ['internship', 'project'],
    skills: ['Сервисная коммуникация', 'Английский B1', 'Excel'],
  },
  {
    email: 'kirill.orlov@student.profkontur.ru',
    password: 'student123',
    first_name: 'Кирилл',
    last_name: 'Орлов',
    middle_name: 'Денисович',
    age: 19,
    city: 'Пермь',
    institution: 'Пермский энергетический колледж',
    specialty: 'Монтаж, наладка и эксплуатация электрооборудования промышленных и гражданских зданий',
    course: 3,
    gpa: 4.6,
    readiness_status: 'selective',
    graduation_year: 2027,
    photo_url: '/assets/avatars/student-09.svg',
    bio: 'Работает со схемами, кабельными трассами и наладкой оборудования. Внимателен к технике безопасности.',
    additional_info: 'Интересны партнерские компании с ментором и понятной траекторией в энергосервисе.',
    achievements: [
      'Призер регионального этапа конкурса по электромонтажу',
      'Вел учет материалов и протоколы испытаний на практике',
    ],
    certificates: [
      'Чтение электрических схем: практический интенсив',
      'Охрана труда для производственных специальностей',
    ],
    practices: [
      'Учебная практика на монтажном полигоне колледжа',
      'Стажировка в "ЭнергоПоток": подготовка шкафов и исполнительной документации',
    ],
    preferred_roles: ['Электромонтажник-стажер', 'Техник по эксплуатации'],
    desired_employment_types: ['internship', 'full_time'],
    skills: ['Чтение электрических схем', 'Контроль качества', 'AutoCAD'],
  },
  {
    email: 'valeriya.mikhailova@student.profkontur.ru',
    password: 'student123',
    first_name: 'Валерия',
    last_name: 'Михайлова',
    middle_name: 'Олеговна',
    age: 20,
    city: 'Новосибирск',
    institution: 'Новосибирский колледж транспортных технологий',
    specialty: 'Операционная деятельность в логистике',
    course: 4,
    gpa: 4.7,
    readiness_status: 'open',
    graduation_year: 2026,
    photo_url: '/assets/avatars/student-10.svg',
    bio: 'Сильна в складских процессах, таблицах, планировании отгрузок и коммуникации между сменами.',
    additional_info: 'Готова к офферам на частичную занятость или полный день после выпуска.',
    achievements: [
      'Собрала учебный дашборд по отгрузкам и остаткам',
      'Куратор проектной команды по оптимизации приемки товара',
    ],
    certificates: [
      'Основы складской логистики и WMS',
      'Excel для операционного учета',
    ],
    practices: [
      'Практика на учебном складе колледжа: маркировка и приемка',
      'Стажировка в "ЛогиТрек": оформление отгрузок и контроль SLA',
    ],
    preferred_roles: ['Логист-координатор стажер', 'Специалист складской операции'],
    desired_employment_types: ['part_time', 'full_time'],
    skills: ['Складской учет', 'Excel', 'Контроль качества', 'Сервисная коммуникация'],
  },
  {
    email: 'nikolay.ryabov@student.profkontur.ru',
    password: 'student123',
    first_name: 'Николай',
    last_name: 'Рябов',
    middle_name: 'Михайлович',
    age: 21,
    city: 'Тула',
    institution: 'Тульский индустриальный колледж',
    specialty: 'Сварочное производство',
    course: 4,
    gpa: 4.4,
    readiness_status: 'open',
    graduation_year: 2026,
    photo_url: '/assets/avatars/student-11.svg',
    bio: 'Уверенно работает с полуавтоматом, читает простые чертежи и соблюдает производственную дисциплину.',
    additional_info: 'Рассматривает предложения на производственных площадках с наставником и прозрачной оплатой.',
    achievements: [
      'Лучший сварной шов на внутреннем чемпионате мастерских',
      'Благодарность наставника за скорость подготовки поста и аккуратность',
    ],
    certificates: [
      'Полуавтоматическая сварка: базовая квалификация',
      'Контроль качества сварных соединений',
    ],
    practices: [
      'Учебная практика в мастерских колледжа: сборка конструкций',
      'Производственная практика на заводе "СеверСтрой Машиностроение"',
    ],
    preferred_roles: ['Сварщик-стажер', 'Оператор участка металлоконструкций'],
    desired_employment_types: ['internship', 'full_time'],
    skills: ['Полуавтоматическая сварка', 'Контроль качества', 'Чтение электрических схем'],
  },
  {
    email: 'elizaveta.belova@student.profkontur.ru',
    password: 'student123',
    first_name: 'Елизавета',
    last_name: 'Белова',
    middle_name: 'Ильинична',
    age: 19,
    city: 'Ярославль',
    institution: 'Ярославский химико-технологический колледж',
    specialty: 'Лабораторная диагностика',
    course: 3,
    gpa: 4.8,
    readiness_status: 'selective',
    graduation_year: 2027,
    photo_url: '/assets/avatars/student-12.svg',
    bio: 'Аккуратно работает с пробами, журналами и лабораторным оборудованием, внимательно соблюдает регламент.',
    additional_info: 'Интересны предложения от лабораторий и производственных площадок с сильной наставнической базой.',
    achievements: [
      'Лучший результат на учебной аттестации по лабораторному контролю',
      'Подготовила чек-листы для ускорения приемки образцов',
    ],
    certificates: [
      'Лабораторная диагностика: базовый курс',
      'Контроль качества и прослеживаемость проб',
    ],
    practices: [
      'Практика в учебной лаборатории: подготовка реактивов и журналов',
      'Стажировка в "МедЛаб Диагностика": прием и маркировка образцов',
    ],
    preferred_roles: ['Лаборант-стажер', 'Ассистент специалиста КДЛ'],
    desired_employment_types: ['internship', 'part_time'],
    skills: ['Лабораторная диагностика', 'Контроль качества', 'Медицинская документация'],
  },
];

const DEMO_EMPLOYERS = [
  {
    email: 'hr@kontur-digital.ru',
    password: 'employer123',
    company_name: 'Контур Диджитал',
    industry: 'ИТ и цифровые продукты',
    city: 'Москва',
    description: 'Партнер колледжей по стажировкам в frontend, support и аналитике.',
    website: 'https://profkontur.local/partners/kontur-digital',
    logo_url: '/assets/logo-profkontur.svg',
  },
  {
    email: 'hr@volga-automation.ru',
    password: 'employer123',
    company_name: 'ВолгаАвтоматика',
    industry: 'Промышленная автоматизация',
    city: 'Екатеринбург',
    description: 'Инженерные проекты по автоматизации, шкафам управления и пусконаладке.',
    website: 'https://profkontur.local/partners/volga-automation',
    logo_url: '/assets/logo-profkontur.svg',
  },
  {
    email: 'hr@logitrack.ru',
    password: 'employer123',
    company_name: 'ЛогиТрек',
    industry: 'Логистика и складские операции',
    city: 'Новосибирск',
    description: 'Сетевой оператор складской логистики и операционного учета.',
    website: 'https://profkontur.local/partners/logitrack',
    logo_url: '/assets/logo-profkontur.svg',
  },
  {
    email: 'hr@grandneva.ru',
    password: 'employer123',
    company_name: 'Гранд Отель Нева',
    industry: 'Гостиничный сервис',
    city: 'Санкт-Петербург',
    description: 'Отель-партнер по практике и стажировкам для сервиса и front desk.',
    website: 'https://profkontur.local/partners/grand-neva',
    logo_url: '/assets/logo-profkontur.svg',
  },
  {
    email: 'hr@medlab-d.ru',
    password: 'employer123',
    company_name: 'МедЛаб Диагностика',
    industry: 'Медицина и лабораторные сервисы',
    city: 'Нижний Новгород',
    description: 'Частная лаборатория с программой наставничества для студентов СПО.',
    website: 'https://profkontur.local/partners/medlab',
    logo_url: '/assets/logo-profkontur.svg',
  },
  {
    email: 'hr@severstroy-mach.ru',
    password: 'employer123',
    company_name: 'СеверСтрой Машиностроение',
    industry: 'Производство и металлообработка',
    city: 'Челябинск',
    description: 'Производственная площадка с вакансиями для технологов, операторов ЧПУ и сварщиков.',
    website: 'https://profkontur.local/partners/severstroy',
    logo_url: '/assets/logo-profkontur.svg',
  },
  {
    email: 'hr@energopotok.ru',
    password: 'employer123',
    company_name: 'ЭнергоПоток',
    industry: 'Энергетика и монтаж',
    city: 'Пермь',
    description: 'Подрядчик по монтажу и эксплуатации электрооборудования.',
    website: 'https://profkontur.local/partners/energopotok',
    logo_url: '/assets/logo-profkontur.svg',
  },
];

const DEMO_OFFERS = [
  {
    employer: 'Контур Диджитал',
    student_email: 'ivan.petrov@student.profkontur.ru',
    title: 'Стажер Frontend-разработчик',
    description: 'Работа над личным кабинетом партнерской платформы, ревью кода с наставником и участие в еженедельных демо.',
    salary_from: 70000,
    salary_to: 90000,
    employment_type: 'internship',
    status: 'reviewing',
    moderation_status: 'approved',
  },
  {
    employer: 'ЛогиТрек',
    student_email: 'ivan.petrov@student.profkontur.ru',
    title: 'Стажер по внутренним инструментам',
    description: 'Поддержка интерфейсов для склада и автоматизация отчетов по операциям.',
    salary_from: 65000,
    salary_to: 80000,
    employment_type: 'part_time',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'Контур Диджитал',
    student_email: 'alina.vorontsova@student.profkontur.ru',
    title: 'Стажер системной поддержки',
    description: 'Настройка рабочих мест, помощь в сопровождении окружений и документации по инцидентам.',
    salary_from: 60000,
    salary_to: 75000,
    employment_type: 'internship',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'ВолгаАвтоматика',
    student_email: 'dmitriy.kuznetsov@student.profkontur.ru',
    title: 'Техник АСУ ТП',
    description: 'Участие в пусконаладке, диагностике шкафов управления и выезде на объекты с наставником.',
    salary_from: 75000,
    salary_to: 98000,
    employment_type: 'full_time',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'ЭнергоПоток',
    student_email: 'dmitriy.kuznetsov@student.profkontur.ru',
    title: 'Стажер по промышленной автоматике',
    description: 'Подготовка исполнительной документации и отладка сигналов на тестовом стенде.',
    salary_from: 68000,
    salary_to: 86000,
    employment_type: 'internship',
    status: 'reviewing',
    moderation_status: 'approved',
  },
  {
    employer: 'МедиаЛайн Digital',
    student_email: 'polina.sergeeva@student.profkontur.ru',
    title: 'Junior UI-дизайнер',
    description: 'Создание карточек вакансий, обновление UI-kit и подготовка макетов для лендингов.',
    salary_from: 60000,
    salary_to: 85000,
    employment_type: 'project',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'Контур Диджитал',
    student_email: 'polina.sergeeva@student.profkontur.ru',
    title: 'Стажер продуктового дизайна',
    description: 'Работа с дизайн-командой платформы, компоненты и прототипы интерфейсов.',
    salary_from: 65000,
    salary_to: 90000,
    employment_type: 'internship',
    status: 'accepted',
    moderation_status: 'approved',
  },
  {
    employer: 'СеверСтрой Машиностроение',
    student_email: 'artem.sokolov@student.profkontur.ru',
    title: 'Техник-технолог стажер',
    description: 'Подготовка технологических карт, работа с чертежами и сопровождение участка.',
    salary_from: 62000,
    salary_to: 78000,
    employment_type: 'full_time',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'МедЛаб Диагностика',
    student_email: 'maria.fedorova@student.profkontur.ru',
    title: 'Ассистент лаборатории',
    description: 'Подготовка пациентов, сопровождение образцов и ведение документации под контролем старшего специалиста.',
    salary_from: 55000,
    salary_to: 68000,
    employment_type: 'part_time',
    status: 'reviewing',
    moderation_status: 'approved',
  },
  {
    employer: 'ЛогиТрек',
    student_email: 'egor.novikov@student.profkontur.ru',
    title: 'Бухгалтер-стажер по товародвижению',
    description: 'Сверка первичных документов, аналитика по поставкам и поддержка учета ТМЦ.',
    salary_from: 52000,
    salary_to: 67000,
    employment_type: 'internship',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'Гранд Отель Нева',
    student_email: 'sofiya.lebedeva@student.profkontur.ru',
    title: 'Стажер службы приема и размещения',
    description: 'Работа на стойке, коммуникация с гостями и сопровождение стандартов front desk.',
    salary_from: 50000,
    salary_to: 62000,
    employment_type: 'project',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'ЭнергоПоток',
    student_email: 'kirill.orlov@student.profkontur.ru',
    title: 'Электромонтажник-стажер',
    description: 'Подготовка трасс, сборка шкафов и ведение исполнительной документации.',
    salary_from: 65000,
    salary_to: 82000,
    employment_type: 'full_time',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'ЛогиТрек',
    student_email: 'valeriya.mikhailova@student.profkontur.ru',
    title: 'Логист-координатор стажер',
    description: 'Работа с окнами отгрузки, документами и сопровождение смены на складе.',
    salary_from: 58000,
    salary_to: 76000,
    employment_type: 'part_time',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'СеверСтрой Машиностроение',
    student_email: 'nikolay.ryabov@student.profkontur.ru',
    title: 'Сварщик-стажер',
    description: 'Сборка металлоконструкций, проверка швов и работа под руководством мастера участка.',
    salary_from: 70000,
    salary_to: 88000,
    employment_type: 'full_time',
    status: 'pending',
    moderation_status: 'approved',
  },
  {
    employer: 'МедЛаб Диагностика',
    student_email: 'elizaveta.belova@student.profkontur.ru',
    title: 'Лаборант-стажер',
    description: 'Прием, маркировка и сортировка образцов, ведение журналов и контроль качества.',
    salary_from: 56000,
    salary_to: 71000,
    employment_type: 'internship',
    status: 'reviewing',
    moderation_status: 'approved',
  },
];

const EXTRA_EMPLOYERS = [
  {
    email: 'hr@medialine-digital.ru',
    password: 'employer123',
    company_name: 'МедиаЛайн Digital',
    industry: 'Digital-агентство',
    city: 'Казань',
    description: 'Агентство, которое берет студентов СПО на практику по дизайну и web production.',
    website: 'https://profkontur.local/partners/medialine',
    logo_url: '/assets/logo-profkontur.svg',
  },
];

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function makeEducationSummary(student) {
  return `${student.institution}, ${student.specialty}, ${student.course} курс`;
}

async function upsertSkills(client) {
  for (const skill of SKILLS) {
    await client.query(
      'INSERT INTO skills (name) VALUES ($1) ON CONFLICT (name) DO NOTHING',
      [skill]
    );
  }
}

async function upsertUser(client, { email, password, role, account_status = 'active' }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const result = await client.query(
    `INSERT INTO users (email, password_hash, role, account_status)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       role = EXCLUDED.role,
       account_status = EXCLUDED.account_status
     RETURNING id, email, role`,
    [email, passwordHash, role, account_status]
  );
  return result.rows[0];
}

async function replaceStudentSkills(client, studentId, skills) {
  await client.query('DELETE FROM student_skills WHERE student_id = $1', [studentId]);

  for (const skillName of unique(skills)) {
    const skillResult = await client.query(
      `INSERT INTO skills (name) VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [skillName]
    );
    await client.query(
      `INSERT INTO student_skills (student_id, skill_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [studentId, skillResult.rows[0].id]
    );
  }
}

async function upsertStudentProfile(client, userId, student) {
  const education = makeEducationSummary(student);
  const result = await client.query(
    `INSERT INTO students (
       user_id, first_name, last_name, middle_name, age, city, education, bio, photo_url,
       is_visible, institution, specialty, course, gpa, achievements, certificates,
       practices, additional_info, readiness_status, preferred_roles,
       desired_employment_types, graduation_year, updated_at
     )
     VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9,
       TRUE, $10, $11, $12, $13, $14, $15,
       $16, $17, $18, $19,
       $20, $21, NOW()
     )
     ON CONFLICT (user_id) DO UPDATE SET
       first_name = EXCLUDED.first_name,
       last_name = EXCLUDED.last_name,
       middle_name = EXCLUDED.middle_name,
       age = EXCLUDED.age,
       city = EXCLUDED.city,
       education = EXCLUDED.education,
       bio = EXCLUDED.bio,
       photo_url = EXCLUDED.photo_url,
       is_visible = TRUE,
       institution = EXCLUDED.institution,
       specialty = EXCLUDED.specialty,
       course = EXCLUDED.course,
       gpa = EXCLUDED.gpa,
       achievements = EXCLUDED.achievements,
       certificates = EXCLUDED.certificates,
       practices = EXCLUDED.practices,
       additional_info = EXCLUDED.additional_info,
       readiness_status = EXCLUDED.readiness_status,
       preferred_roles = EXCLUDED.preferred_roles,
       desired_employment_types = EXCLUDED.desired_employment_types,
       graduation_year = EXCLUDED.graduation_year,
       updated_at = NOW()
     RETURNING id`,
    [
      userId,
      student.first_name,
      student.last_name,
      student.middle_name || null,
      student.age || null,
      student.city || null,
      education,
      student.bio || null,
      student.photo_url || null,
      student.institution || null,
      student.specialty || null,
      student.course || null,
      student.gpa || null,
      student.achievements || [],
      student.certificates || [],
      student.practices || [],
      student.additional_info || null,
      student.readiness_status || 'open',
      student.preferred_roles || [],
      student.desired_employment_types || [],
      student.graduation_year || null,
    ]
  );

  await replaceStudentSkills(client, result.rows[0].id, student.skills || []);
  return result.rows[0];
}

async function upsertEmployerProfile(client, userId, employer) {
  const result = await client.query(
    `INSERT INTO employers (
       user_id, company_name, industry, city, description, website, logo_url, updated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       company_name = EXCLUDED.company_name,
       industry = EXCLUDED.industry,
       city = EXCLUDED.city,
       description = EXCLUDED.description,
       website = EXCLUDED.website,
       logo_url = EXCLUDED.logo_url,
       updated_at = NOW()
     RETURNING id, company_name`,
    [
      userId,
      employer.company_name,
      employer.industry || null,
      employer.city || null,
      employer.description || null,
      employer.website || null,
      employer.logo_url || null,
    ]
  );

  return result.rows[0];
}

async function seedDemoData(client) {
  const employerMap = new Map();
  const studentMap = new Map();

  if (LEGACY_DEMO_EMAILS.length) {
    await client.query(
      'DELETE FROM users WHERE email = ANY($1::text[])',
      [LEGACY_DEMO_EMAILS]
    );
  }

  await upsertSkills(client);

  await upsertUser(client, {
    email: DEMO_ADMIN.email,
    password: DEMO_ADMIN.password,
    role: 'admin',
    account_status: 'active',
  });

  for (const student of DEMO_STUDENTS) {
    const user = await upsertUser(client, {
      email: student.email,
      password: student.password,
      role: 'student',
      account_status: 'active',
    });
    const profile = await upsertStudentProfile(client, user.id, student);
    studentMap.set(student.email, profile.id);
  }

  for (const employer of [...DEMO_EMPLOYERS, ...EXTRA_EMPLOYERS]) {
    const user = await upsertUser(client, {
      email: employer.email,
      password: employer.password,
      role: 'employer',
      account_status: 'active',
    });
    const profile = await upsertEmployerProfile(client, user.id, employer);
    employerMap.set(employer.company_name, profile.id);
  }

  const demoEmployerIds = [...employerMap.values()];
  if (demoEmployerIds.length) {
    await client.query('DELETE FROM offers WHERE employer_id = ANY($1::int[])', [demoEmployerIds]);
  }

  for (const offer of DEMO_OFFERS) {
    const employerId = employerMap.get(offer.employer);
    const studentId = studentMap.get(offer.student_email);
    if (!employerId || !studentId) {
      continue;
    }

    await client.query(
      `INSERT INTO offers (
         employer_id, student_id, title, description, salary_from, salary_to,
         employment_type, status, moderation_status, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       ON CONFLICT (employer_id, student_id) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         salary_from = EXCLUDED.salary_from,
         salary_to = EXCLUDED.salary_to,
         employment_type = EXCLUDED.employment_type,
         status = EXCLUDED.status,
         moderation_status = EXCLUDED.moderation_status,
         updated_at = NOW()`,
      [
        employerId,
        studentId,
        offer.title,
        offer.description || null,
        offer.salary_from || null,
        offer.salary_to || null,
        offer.employment_type || 'internship',
        offer.status || 'pending',
        offer.moderation_status || 'approved',
      ]
    );
  }

  return {
    students: DEMO_STUDENTS.length,
    employers: employerMap.size,
    offers: DEMO_OFFERS.length,
    accounts: [
      { role: 'admin', email: DEMO_ADMIN.email, password: DEMO_ADMIN.password },
      { role: 'student', email: DEMO_STUDENTS[0].email, password: DEMO_STUDENTS[0].password },
      { role: 'student', email: DEMO_STUDENTS[5].email, password: DEMO_STUDENTS[5].password },
      { role: 'employer', email: DEMO_EMPLOYERS[0].email, password: DEMO_EMPLOYERS[0].password },
      { role: 'employer', email: DEMO_EMPLOYERS[1].email, password: DEMO_EMPLOYERS[1].password },
    ],
  };
}

module.exports = {
  DEMO_ADMIN,
  DEMO_STUDENTS,
  DEMO_EMPLOYERS: [...DEMO_EMPLOYERS, ...EXTRA_EMPLOYERS],
  DEMO_OFFERS,
  SKILLS,
  seedDemoData,
};
