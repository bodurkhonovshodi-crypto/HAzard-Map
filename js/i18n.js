// ============================================================
//  TRANSLATIONS: English, Russian, Tajik
//  Every line is [English, Русский, Тоҷикӣ]. The English text is the key:
//  in the code, t("Some text") shows the text in the chosen language.
//  {n}, {place} … are filled in by the code; keep them in the translation.
//  To fix a translation, change it here. To add a text, add a line.
//  Tajik and Russian were written by Claude: please have a native speaker check them.
//  This file also runs on the server for Telegram alerts (tools/telegram_alerts.mjs).
// ============================================================

// Accounts live in the Floot app: people sign in there to download data.
const ACCOUNT_URL = "https://phm.floot.app";
const SIGN_IN_URL = ACCOUNT_URL + "/login?next=%2Fdata";

const LANGS = { en: "EN", ru: "РУ", tg: "ТҶ" };
const LANG_NAMES = { en: "English", ru: "Русский", tg: "Тоҷикӣ" };

const TRANSLATIONS = [
  // --- pages and header ---
  ["Map", "Карта", "Харита"],
  ["Data", "Данные", "Маълумот"],
  ["Past disasters", "Прошлые бедствия", "Офатҳои гузашта"],
  ["Simulation", "Моделирование", "Моделсозӣ"],
  ["Pamir Hazard Watch", "Памир: мониторинг опасностей", "Помир: назорати хатарҳо"],
  ["GBAO · Tajikistan · 37–39°N", "ГБАО · Таджикистан · 37–39° с. ш.", "ВМКБ · Тоҷикистон · 37–39° а. ш."],
  ["Language", "Язык", "Забон"],

  // --- levels and hazards ---
  ["Normal", "Норма", "Муқаррарӣ"],
  ["Watch", "Внимание", "Диққат"],
  ["Warning", "Опасность", "Хатар"],
  ["Avalanche", "Лавины", "Тарма"],
  ["Rockfall", "Камнепады", "Сангрезӣ"],
  ["Mudflow", "Сели", "Сел"],
  ["Earthquake", "Землетрясение", "Заминҷунбӣ"],
  ["Landslide", "Оползни", "Ярч"],
  ["Flood", "Наводнения", "Обхезӣ"],
  ["avalanche", "лавины", "тарма"],
  ["rockfall", "камнепады", "сангрезӣ"],
  ["mudflow", "сели", "сел"],
  ["earthquake", "землетрясение", "заминҷунбӣ"],
  ["Earthquake damage", "Ущерб от землетрясения", "Хисорот аз заминҷунбӣ"],

  // --- map page tabs ---
  ["Weather", "Погода", "Обу ҳаво"],
  ["Alerts", "Оповещения", "Огоҳиҳо"],
  ["Quakes", "Землетрясения", "Заминҷунбӣ"],
  ["Report", "Отчёт", "Ҳисобот"],
  ["Layers", "Слои", "Қабатҳо"],
  ["Rules", "Правила", "Қоидаҳо"],

  // --- weather tab ---
  ["Live forecast", "Прогноз онлайн", "Пешгӯии зинда"],
  ["Test scenario", "Тестовый сценарий", "Сенарияи санҷишӣ"],
  ["Test scenario: type any values or pick a preset. These are not real weather.",
   "Тестовый сценарий: введите любые значения или выберите готовый вариант. Это не настоящая погода.",
   "Сенарияи санҷишӣ: ҳар рақамро ворид кунед ё варианти тайёрро интихоб кунед. Ин обу ҳавои воқеӣ нест."],
  ["Loading forecast from Open-Meteo…", "Загрузка прогноза Open-Meteo…", "Пешгӯӣ аз Open-Meteo бор мешавад…"],
  ["Live forecast from Open-Meteo for today and the next 2 days, updated {time}. Temperature is corrected to the altitude where avalanches start; rain and snow come from the model grid and are not.",
   "Прогноз Open-Meteo на сегодня и 2 следующих дня, обновлён в {time}. Температура пересчитана на высоту зарождения лавин; дождь и снег взяты из сетки модели без поправки.",
   "Пешгӯии Open-Meteo барои имрӯз ва 2 рӯзи оянда, соати {time} нав шуд. Ҳарорат ба баландии оғози тармаҳо ҳисоб шудааст; борон ва барф аз шабакаи модел бе ислоҳ гирифта шудаанд."],
  ["Could not load the forecast (no internet, or the service is busy). Showing a test scenario instead. Press “Live forecast” to try again.",
   "Не удалось загрузить прогноз (нет интернета или сервис занят). Вместо него показан тестовый сценарий. Нажмите «Прогноз онлайн», чтобы попробовать снова.",
   "Пешгӯӣ бор нашуд (интернет нест ё хидмат банд аст). Ба ҷояш сенарияи санҷишӣ нишон дода мешавад. Барои кӯшиши дубора «Пешгӯии зинда»-ро пахш кунед."],
  ["Snowstorm", "Снегопад", "Барфборӣ"],
  ["Spring warm-up", "Весеннее потепление", "Гармшавии баҳорӣ"],
  ["Heavy rain", "Сильный дождь", "Борони шадид"],
  ["Calm day", "Спокойный день", "Рӯзи ором"],
  ["New snow, 1 day", "Новый снег, 1 день", "Барфи нав, 1 рӯз"],
  ["Snow, 3 days", "Снег, 3 дня", "Барф, 3 рӯз"],
  ["Rain, 1 day", "Дождь, 1 день", "Борон, 1 рӯз"],
  ["Max temp", "Макс. темп.", "Ҳарорати баланд"],
  ["cm", "см", "см"],
  ["mm", "мм", "мм"],
  ["Why:", "Почему:", "Сабаб:"],
  ["No rule triggered.", "Ни одно правило не сработало.", "Ягон қоида кор накард."],
  ["forecast at {n} m", "прогноз на высоте {n} м", "пешгӯӣ дар баландии {n} м"],
  ["avalanche sites", "лавинные очаги", "ҷойҳои тарма"],
  ["rockfall zones", "зоны камнепадов", "минтақаҳои сангрезӣ"],
  ["villages with damaged houses", "сёла с повреждёнными домами", "деҳаҳо бо хонаҳои осебдида"],
  ["past mudflows", "прошлые сели", "селҳои гузашта"],
  ["places on the map", "мест на карте", "ҷой дар харита"],
  ["sections: warning", "участков с опасностью", "қитъа бо хатар"],
  ["sections: watch", "участков с вниманием", "қитъа бо диққат"],

  // --- alerts tab ---
  ["What people in each area would receive.", "Что получат люди в каждом районе.", "Он чи, ки мардум дар ҳар минтақа мегиранд."],
  ["Turn on desktop alerts", "Включить уведомления", "Огоҳиномаҳоро фаъол кунед"],
  ["Desktop alerts on", "Уведомления включены", "Огоҳиномаҳо фаъоланд"],
  ["Desktop alerts blocked", "Уведомления заблокированы", "Огоҳиномаҳо манъ шудаанд"],
  ["No weather alerts. All sections are normal.", "Погодных оповещений нет. На всех участках норма.", "Огоҳии обу ҳаво нест. Дар ҳамаи қитъаҳо вазъ муқаррарӣ аст."],
  ["live", "онлайн", "зинда"],
  ["test", "тест", "санҷиш"],
  ["Get these alerts on Telegram", "Получайте эти оповещения в Telegram", "Ин огоҳиҳоро дар Telegram гиред"],

  // --- rules tab ---
  ["Draft thresholds. Change them here to test, or for good in <code>js/rules.js</code>. Real values should come from specialists and past events.",
   "Черновые пороги. Меняйте их здесь для проверки или навсегда в <code>js/rules.js</code>. Настоящие значения должны дать специалисты и прошлые события.",
   "Ҳадҳои пешакӣ. Барои санҷиш дар ин ҷо ё ба таври доимӣ дар <code>js/rules.js</code> иваз кунед. Қиматҳои воқеиро бояд мутахассисон ва ҳодисаҳои гузашта муайян кунанд."],
  ["New snow in 1 day for Watch (cm)", "Новый снег за 1 день для «Внимания» (см)", "Барфи нав дар 1 рӯз барои «Диққат» (см)"],
  ["New snow in 1 day for Warning (cm)", "Новый снег за 1 день для «Опасности» (см)", "Барфи нав дар 1 рӯз барои «Хатар» (см)"],
  ["Snow over 3 days for Watch (cm)", "Снег за 3 дня для «Внимания» (см)", "Барф дар 3 рӯз барои «Диққат» (см)"],
  ["Snow over 3 days for Warning (cm)", "Снег за 3 дня для «Опасности» (см)", "Барф дар 3 рӯз барои «Хатар» (см)"],
  ["Fresh snow before a warm day (cm)", "Свежий снег перед тёплым днём (см)", "Барфи тоза пеш аз рӯзи гарм (см)"],
  ["Warm day temperature (°C)", "Температура тёплого дня (°C)", "Ҳарорати рӯзи гарм (°C)"],
  ["Rain on fresh snow (mm)", "Дождь на свежий снег (мм)", "Борон бар барфи тоза (мм)"],
  ["Rain in 1 day for Watch (mm)", "Дождь за 1 день для «Внимания» (мм)", "Борон дар 1 рӯз барои «Диққат» (мм)"],
  ["Rain in 1 day for Warning (mm)", "Дождь за 1 день для «Опасности» (мм)", "Борон дар 1 рӯз барои «Хатар» (мм)"],
  ["Snow that melts and loosens rock (cm)", "Тающий снег, расшатывающий породы (см)", "Барфи обшаванда, ки сангҳоро суст мекунад (см)"],
  ["Hot summer day at forecast altitude (°C)", "Жаркий летний день на высоте прогноза (°C)", "Рӯзи гарми тобистон дар баландии пешгӯӣ (°C)"],
  ["Rain on a hot summer day for Warning (mm)", "Дождь в жаркий летний день для «Опасности» (мм)", "Борон дар рӯзи гарми тобистон барои «Хатар» (мм)"],

  // --- why a level was given (js/rules.js) ---
  ["{n} cm new snow in one day", "{n} см нового снега за сутки", "{n} см барфи нав дар як шабонарӯз"],
  ["{n} cm snow over 3 days", "{n} см снега за 3 дня", "{n} см барф дар 3 рӯз"],
  ["warm day ({t} °C) after {n} cm fresh snow: wet-snow avalanches", "тёплый день ({t} °C) после {n} см свежего снега: мокрые лавины", "рӯзи гарм ({t} °C) пас аз {n} см барфи тоза: тармаҳои барфи тар"],
  ["rain ({r} mm) on fresh snow", "дождь ({r} мм) на свежий снег", "борон ({r} мм) бар барфи тоза"],
  ["{r} mm rain in one day: high rockfall risk", "{r} мм дождя за сутки: высокий риск камнепадов", "{r} мм борон дар як шабонарӯз: хатари баланди сангрезӣ"],
  ["{r} mm rain in one day: rockfall risk", "{r} мм дождя за сутки: риск камнепадов", "{r} мм борон дар як шабонарӯз: хатари сангрезӣ"],
  ["snow melting on the slopes ({t} °C): rockfall risk", "таяние снега на склонах ({t} °C): риск камнепадов", "обшавии барф дар нишебиҳо ({t} °C): хатари сангрезӣ"],
  ["{r} mm rain in one day: mudflow and flood risk", "{r} мм дождя за сутки: риск селей и паводков", "{r} мм борон дар як шабонарӯз: хатари сел ва обхезӣ"],
  ["{r} mm rain in one day: mudflow risk", "{r} мм дождя за сутки: риск селей", "{r} мм борон дар як шабонарӯз: хатари сел"],
  ["hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk", "жаркий день ({t} °C) и {r} мм дождя: риск селей от таяния ледников", "рӯзи гарм ({t} °C) бо {r} мм борон: хатари сел аз обшавии пиряхҳо"],
  ["hot day ({t} °C): fast glacier melt, mudflow risk in side valleys", "жаркий день ({t} °C): быстрое таяние ледников, риск селей в боковых долинах", "рӯзи гарм ({t} °C): обшавии тези пиряхҳо, хатари сел дар водиҳои паҳлӯӣ"],

  // --- alert messages (js/rules.js) ---
  ["{what} warning: {place}", "Опасность ({what}): {place}", "Хатар ({what}): {place}"],
  ["{what} watch: {place}", "Внимание ({what}): {place}", "Диққат ({what}): {place}"],
  ["In this area: {known}.", "В этом районе — {known}.", "Дар ин минтақа — {known}."],
  ["{n} known avalanche sites", "известных лавинных очагов: {n}", "ҷойҳои маълуми тарма: {n}"],
  ["{n} rockfall zones", "зон камнепадов: {n}", "минтақаҳои сангрезӣ: {n}"],
  [" and ", ", ", ", "],
  ["Avoid travel on this road. If you must go, do not stop under slopes and follow road service instructions.",
   "Не ездите по этой дороге. Если ехать необходимо, не останавливайтесь под склонами и следуйте указаниям дорожной службы.",
   "Аз ин роҳ сафар накунед. Агар ҳатман рафтанӣ бошед, дар зери нишебиҳо истед накунед ва ба дастурҳои хадамоти роҳ амал кунед."],
  ["Travel with care and check for updates before leaving.",
   "Будьте осторожны в пути и проверяйте новости перед выездом.",
   "Бо эҳтиёт сафар кунед ва пеш аз баромадан хабарҳои навро санҷед."],
  ["Stay away from the foot of steep rocky slopes in the marked zones. Do not stand, park or play below cliffs. Be ready to leave if local authorities say so.",
   "Держитесь подальше от подножия крутых скалистых склонов в отмеченных зонах. Не стойте, не ставьте машины и не играйте под скалами. Будьте готовы уйти, если скажут местные власти.",
   "Аз домани нишебиҳои сангини нишонгузоришуда дур бошед. Дар зери кӯҳпораҳо наистед, мошин нагузоред ва бозӣ накунед. Агар мақомоти маҳаллӣ гӯянд, барои рафтан омода бошед."],
  ["Watch for falling stones below rocky slopes and keep children away from the zones on the map.",
   "Следите за падающими камнями под скалистыми склонами и не пускайте детей в зоны, отмеченные на карте.",
   "Дар зери нишебиҳои сангин аз афтидани сангҳо ҳушёр бошед ва кӯдаконро аз минтақаҳои дар харита нишондодашуда дур нигоҳ доред."],
  ["Stay away from riverbeds and side gullies. Do not cross fast, muddy streams.",
   "Держитесь подальше от русел рек и боковых оврагов. Не переходите быстрые мутные потоки.",
   "Аз маҷрои дарёҳо ва ҷарҳои паҳлӯӣ дур бошед. Аз ҷараёнҳои тез ва лойолуд нагузаред."],
  ["Watch side gullies and rivers. Be ready to move to higher ground.",
   "Следите за боковыми оврагами и реками. Будьте готовы подняться выше.",
   "Ҷарҳои паҳлӯӣ ва дарёҳоро зери назар гиред. Барои ба ҷои баландтар рафтан омода бошед."],
  ["All clear: {place}", "Отбой: {place}", "Хатар гузашт: {place}"],
  ["The forecast no longer shows a hazard here. Stay careful on damaged roads and slopes.",
   "Прогноз больше не показывает здесь опасности. Будьте осторожны на повреждённых дорогах и склонах.",
   "Пешгӯӣ дигар дар ин ҷо хатар нишон намедиҳад. Дар роҳҳо ва нишебиҳои осебдида эҳтиёт бошед."],

  // --- Telegram messages (tools/telegram_alerts.mjs) ---
  ["Test message: Pamir Hazard Watch alerts are working.", "Тестовое сообщение: оповещения «Памир: мониторинг опасностей» работают.", "Паёми санҷишӣ: огоҳиҳои «Помир: назорати хатарҳо» кор мекунанд."],
  ["Now:", "Сейчас:", "Ҳоло:"],
  ["all sections are normal", "на всех участках норма", "дар ҳамаи қитъаҳо вазъ муқаррарӣ аст"],
  ["Still in force", "Всё ещё действует", "Ҳанӯз амал мекунад"],
  ["Map and details: {url}", "Карта и подробности: {url}", "Харита ва тафсилот: {url}"],
  ["Automatic alert from the weather forecast and the USGS earthquake catalogue. Thresholds are drafts: always follow instructions from local authorities and the Committee of Emergency Situations (KChS).",
   "Автоматическое оповещение по прогнозу погоды и каталогу землетрясений USGS. Пороги предварительные: всегда следуйте указаниям местных властей и КЧС.",
   "Огоҳии худкор аз рӯи пешгӯии обу ҳаво ва феҳристи заминҷунбиҳои USGS. Ҳадҳо пешакӣ мебошанд: ҳамеша ба дастурҳои мақомоти маҳаллӣ ва КҲФ амал кунед."],

  // --- map toolbar, layers, rules (v6.2) ---
  ["Basemap", "Подложка", "Харитаи асосӣ"],
  ["Topographic", "Топографическая", "Топографӣ"],
  ["Street map", "Улицы", "Кӯчаҳо"],
  ["Satellite", "Спутник", "Моҳвора"],
  ["Check a place: click the map", "Проверить место: нажмите на карту", "Санҷиши ҷой: харитаро пахш кунед"],
  ["Click anywhere on the map to check that place", "Нажмите в любом месте карты, чтобы проверить это место", "Барои санҷиш дар ҳар ҷои харита пахш кунед"],
  ["My location", "Моё местоположение", "Ҷойгиршавии ман"],
  ["Full screen", "Во весь экран", "Тамоми экран"],
  ["Exit full screen", "Выйти из полноэкранного режима", "Баромадан аз тамоми экран"],
  ["Full screen is not allowed here.", "Полноэкранный режим здесь недоступен.", "Тамоми экран дар ин ҷо иҷозат нест."],
  ["This browser cannot share its location.", "Этот браузер не может передать местоположение.", "Ин браузер ҷойгиршавиро дода наметавонад."],
  ["Location not available. Allow location access in your browser, or search a place instead.",
   "Местоположение недоступно. Разрешите доступ к местоположению в браузере или найдите место через поиск.",
   "Ҷойгиршавӣ дастрас нест. Дар браузер иҷозат диҳед ё ҷойро бо ҷустуҷӯ ёбед."],
  ["New earthquake", "Новое землетрясение", "Заминҷунбии нав"],
  ["Show on map", "Показать на карте", "Дар харита нишон додан"],
  ["Tip: right-click (or long-press on a phone) anywhere on the map for a place report.",
   "Совет: нажмите правой кнопкой мыши (или удерживайте палец на телефоне) в любом месте карты, чтобы получить отчёт о месте.",
   "Маслиҳат: барои ҳисобот дар бораи ҷой дар ҳар ҷои харита тугмаи рости мушро пахш кунед (дар телефон ангуштро нигоҳ доред)."],
  ["Other layers", "Другие слои", "Қабатҳои дигар"],
  ["Monitoring", "Наблюдение", "Назорат"],
  ["Valley alert labels", "Подписи долин с уровнем опасности", "Номҳои водиҳо бо сатҳи хатар"],
  ["Your changes are saved in this browser.", "Ваши изменения сохранены в этом браузере.", "Тағйиротҳои шумо дар ҳамин браузер нигоҳ дошта шудаанд."],
  ["Using the default thresholds from js/rules.js.", "Используются пороги по умолчанию из js/rules.js.", "Ҳадҳои пешфарз аз js/rules.js истифода мешаванд."],
  ["Reset to defaults", "Сбросить", "Ба ҳолати аввал баргардонидан"],
  ["Several known hazards close by", "Рядом несколько известных опасностей", "Дар наздикӣ якчанд хатари маълум ҳаст"],
  ["Some known hazards nearby", "Поблизости есть известные опасности", "Дар атроф баъзе хатарҳои маълум ҳастанд"],
  ["No known hazard sites recorded nearby", "Поблизости известных опасных мест не отмечено", "Дар атроф ҷойҳои хатарноки маълум қайд нашудаанд"],
  ["Most Pamir earthquakes are deep (100–250 km under the Hindu Kush) and are felt less than shallow ones of the same magnitude. Shallow earthquakes near steep slopes can start rockfall and landslides.",
   "Большинство землетрясений Памира глубокие (100–250 км под Гиндукушем) и ощущаются слабее мелких той же магнитуды. Мелкие землетрясения рядом с крутыми склонами могут вызвать камнепады и оползни.",
   "Аксари заминҷунбиҳои Помир чуқуранд (100–250 км дар зери Ҳиндукуш) ва нисбат ба заминҷунбиҳои начуқури ҳамон бузургӣ камтар ҳис мешаванд. Заминҷунбиҳои начуқур дар наздикии нишебиҳои баланд метавонанд сангрезӣ ва ярчро ба вуҷуд оранд."],
  ["USGS map", "Карта USGS", "Харитаи USGS"],

  // --- sign in for downloads (v6.3) ---
  ["Sign in", "Войти", "Ворид шудан"],
  ["Sign in to download the data", "Войдите, чтобы скачать данные", "Барои боргирии маълумот ворид шавед"],
  ["Downloads need a free account", "Для скачивания нужна бесплатная учётная запись", "Барои боргирӣ ҳисоби ройгон лозим аст"],
  ["Browse the site register and the map freely. To download the datasets, sign in or create a free account; you then download them on the account page.",
   "Реестр мест и карта открыты для всех. Чтобы скачать наборы данных, войдите или создайте бесплатную учётную запись — скачивание происходит на странице учётной записи.",
   "Феҳристи ҷойҳо ва харита барои ҳама кушодаанд. Барои боргирии маълумот ворид шавед ё ҳисоби ройгон созед — боргирӣ дар саҳифаи ҳисоб анҷом мешавад."],
  ["Sign in to download", "Войти и скачать", "Ворид шудан ва боргирӣ"],
  ["Create a free account", "Создать бесплатную учётную запись", "Сохтани ҳисоби ройгон"],
  ["Terrain", "Рельеф", "Релйеф"],
  ["Full report", "Полный отчёт", "Ҳисоботи пурра"],
  ["Close", "Закрыть", "Пӯшидан"],

  // --- data catalogue and open-data layers (v6.4) ---
  ["All open data for GBAO and Tajikistan", "Все открытые данные по ГБАО и Таджикистану", "Ҳамаи маълумоти кушода дар бораи ВМКБ ва Тоҷикистон"],
  ["Free sources for borders, people, roads, terrain, land cover, weather, snow and glaciers, earthquakes, landslides and floods, risk and statistics. Most let you draw a box around GBAO and download just that part. Sources marked “In this app” are already on the map. After downloading others, see “Put new data into the app” below.",
   "Бесплатные источники: границы, население, дороги, рельеф, растительность, погода, снег и ледники, землетрясения, оползни и паводки, риски и статистика. Обычно можно выделить район ГБАО и скачать только его. Источники с пометкой «Уже в приложении» уже есть на карте. Как добавить другие — см. «Добавить новые данные в приложение» ниже.",
   "Манбаъҳои ройгон: сарҳадҳо, аҳолӣ, роҳҳо, релйеф, рустаниҳо, обу ҳаво, барф ва пиряхҳо, заминҷунбӣ, ярч ва обхезӣ, хатарҳо ва омор. Одатан метавонед минтақаи ВМКБ-ро ҷудо карда, танҳо онро боргирӣ кунед. Манбаъҳои бо «Аллакай дар барнома» қайдшуда дар харита ҳастанд. Чӣ тавр дигаронро илова кардан — дар поён нигаред."],
  ["Search sources: glacier, population, roads …", "Поиск: ледник, население, дороги …", "Ҷустуҷӯ: пирях, аҳолӣ, роҳҳо …"],
  ["{n} sources · {m} already in this app", "Источников: {n} · уже в приложении: {m}", "Манбаъҳо: {n} · аллакай дар барнома: {m}"],
  ["All", "Все", "Ҳама"],
  ["In this app", "Уже в приложении", "Аллакай дар барнома"],
  ["Add it:", "Как добавить:", "Чӣ тавр илова кардан:"],
  ["Nothing found. Try another word.", "Ничего не найдено. Попробуйте другое слово.", "Ҳеҷ чиз ёфт нашуд. Калимаи дигарро санҷед."],
  ["Boundaries", "Границы", "Сарҳадҳо"],
  ["Population", "Население", "Аҳолӣ"],
  ["OSM", "OSM", "OSM"],
  ["Elevation", "Рельеф", "Релйеф"],
  ["Land cover", "Растительность", "Рустаниҳо"],
  ["Climate", "Климат", "Иқлим"],
  ["Snow & ice", "Снег и лёд", "Барф ва ях"],
  ["Earthquakes", "Землетрясения", "Заминҷунбиҳо"],
  ["Landslides", "Оползни и сели", "Ярч ва сел"],
  ["Risk", "Риски", "Хатарҳо"],
  ["Statistics", "Статистика", "Омор"],
  ["GBAO districts", "Районы ГБАО", "Ноҳияҳои ВМКБ"],
  ["Tajikistan regions", "Области Таджикистана", "Вилоятҳои Тоҷикистон"],
  ["Active faults (GEM)", "Активные разломы (GEM)", "Шикастҳои фаъол (GEM)"],
  ["Rivers (Natural Earth)", "Реки (Natural Earth)", "Дарёҳо (Natural Earth)"],
  ["Lakes (Natural Earth)", "Озёра (Natural Earth)", "Кӯлҳо (Natural Earth)"],
  ["Glaciated areas (Natural Earth)", "Оледенение (Natural Earth)", "Минтақаҳои пирях (Natural Earth)"],
  ["Region", "Область", "Вилоят"],
  ["Fault type", "Тип разлома", "Навъи шикаст"],
  ["Slip rate, mm/year", "Скорость смещения, мм/год", "Суръати ҷойивазкунӣ, мм/сол"],
  ["Dip, degrees", "Падение, градусы", "Кунҷи моилӣ, дараҷа"],
  ["Catalogue", "Каталог", "Феҳрист"],
  ["Name", "Название", "Ном"],
  ["Reverse", "Взброс", "Баръакс"],
  ["Anticline", "Антиклиналь (складка)", "Антиклинал (чин)"],
  ["Sinistral", "Левосторонний сдвиг", "Ҷойивазкунии чап"],
  ["Dextral", "Правосторонний сдвиг", "Ҷойивазкунии рост"],
  ["Reverse-Dextral", "Взбросо-правосдвиг", "Баръакс-рост"],
  ["Reverse-Sinistral", "Взбросо-левосдвиг", "Баръакс-чап"],
  ["Sinistral-Reverse", "Левосдвиго-взброс", "Чап-баръакс"],
  ["Dextral-Reverse", "Правосдвиго-взброс", "Рост-баръакс"],
  ["Sinistral-Normal", "Левосдвиго-сброс", "Чап-муқаррарӣ"],
  ["Dextral-Normal", "Правосдвиго-сброс", "Рост-муқаррарӣ"],
  ["Normal-Dextral", "Сбросо-правосдвиг", "Муқаррарӣ-рост"],
  ["Normal-Sinistral", "Сбросо-левосдвиг", "Муқаррарӣ-чап"],

  // --- earthquakes ---
  ["24 h", "24 ч", "24 соат"],
  ["7 days", "7 дней", "7 рӯз"],
  ["30 days", "30 дней", "30 рӯз"],
  ["1 year", "1 год", "1 сол"],
  ["Since 1900, M6+", "С 1900 г., M6+", "Аз соли 1900, M6+"],
  ["Magnitude at least", "Магнитуда не меньше", "Бузургӣ на камтар аз"],
  ["Loading earthquakes from USGS…", "Загрузка землетрясений из USGS…", "Заминҷунбиҳо аз USGS бор мешаванд…"],
  ["USGS earthquake catalogue, {period}, magnitude {m}+ · updated {time}", "Каталог землетрясений USGS, {period}, магнитуда {m}+ · обновлено {time}", "Феҳристи заминҷунбиҳои USGS, {period}, бузургӣ {m}+ · соати {time} нав шуд"],
  [" · refreshes every {n} min.", " · обновляется каждые {n} мин.", " · ҳар {n} дақиқа нав мешавад."],
  ["Could not load earthquakes from USGS (no internet, or the service is busy). Try again in a minute.",
   "Не удалось загрузить землетрясения из USGS (нет интернета или сервис занят). Попробуйте через минуту.",
   "Заминҷунбиҳо аз USGS бор нашуданд (интернет нест ё хидмат банд аст). Пас аз як дақиқа боз кӯшиш кунед."],
  ["earthquakes", "землетрясений", "заминҷунбӣ"],
  ["strongest", "сильнейшее", "пурқувваттарин"],
  ["latest", "последнее", "охирин"],
  ["No earthquakes in this period at this magnitude.", "За этот период землетрясений такой магнитуды нет.", "Дар ин давра заминҷунбӣ бо чунин бузургӣ набуд."],
  ["{d} km deep", "глубина {d} км", "чуқурӣ {d} км"],
  ["Showing the latest 200 of {n}.", "Показаны последние 200 из {n}.", "200-тои охирин аз {n} нишон дода шудаанд."],
  ["Shallow, 0–35 km", "Мелкие, 0–35 км", "Начуқур, 0–35 км"],
  ["Intermediate, 35–100 km", "Средние, 35–100 км", "Миёна, 35–100 км"],
  ["Deep, over 100 km", "Глубокие, более 100 км", "Чуқур, зиёда аз 100 км"],
  ["Bigger circle = stronger quake", "Больше круг — сильнее землетрясение", "Доираи калонтар — заминҷунбии қавитар"],
  ["Last 24 hours", "Последние 24 часа", "24 соати охир"],
  ["Earthquakes cannot be forecast. A strong quake near mapped rockfall or avalanche sites (M 4.5+, within 60 km, last 3 days) creates an alert, because shaking loosens rock and snow.",
   "Землетрясения нельзя предсказать. Сильное землетрясение рядом с отмеченными очагами камнепадов или лавин (M 4,5+, в пределах 60 км, за последние 3 дня) создаёт оповещение, потому что толчки расшатывают камни и снег.",
   "Заминҷунбиро пешгӯӣ кардан ғайриимкон аст. Заминҷунбии қавӣ дар наздикии ҷойҳои сангрезӣ ё тармаи дар харита (M 4,5+, то 60 км, дар 3 рӯзи охир) огоҳӣ месозад, зеро ларзиш санг ва барфро суст мекунад."],
  ["{n} min ago", "{n} мин назад", "{n} дақиқа пеш"],
  ["{n} h ago", "{n} ч назад", "{n} соат пеш"],
  ["{n} days ago", "{n} дн. назад", "{n} рӯз пеш"],
  ["{n} months ago", "{n} мес. назад", "{n} моҳ пеш"],
  ["Time (Dushanbe)", "Время (Душанбе)", "Вақт (Душанбе)"],
  ["Depth", "Глубина", "Чуқурӣ"],
  ["Position", "Координаты", "Мавқеъ"],
  ["Felt reports", "Сообщения об ощущениях", "Хабарҳо дар бораи ҳис шудан"],
  ["Mapped sites within 30 km", "Отмеченные места в пределах 30 км", "Ҷойҳои дар харита то 30 км"],
  ["Strong shaking can loosen rock and snow. Check slopes and roads near the epicentre.",
   "Сильные толчки могут расшатать камни и снег. Проверьте склоны и дороги у эпицентра.",
   "Ларзиши қавӣ метавонад санг ва барфро суст кунад. Нишебиҳо ва роҳҳои назди эпимарказро санҷед."],
  ["Source", "Источник", "Манбаъ"],
  ["event page", "страница события", "саҳифаи ҳодиса"],
  ["Place report here", "Отчёт по этому месту", "Ҳисобот барои ин ҷо"],
  ["Pamir region", "Памир", "Помир"],
  ["Earthquakes (USGS, live)", "Землетрясения (USGS, онлайн)", "Заминҷунбиҳо (USGS, зинда)"],
  ["M {m} earthquake: danger of rockfall and aftershocks", "Землетрясение M {m}: опасность камнепадов и афтершоков", "Заминҷунбии M {m}: хатари сангрезӣ ва заминҷунбиҳои такрорӣ"],
  ["M {m} earthquake: check slopes for loose rock", "Землетрясение M {m}: проверьте склоны на неустойчивые камни", "Заминҷунбии M {m}: нишебиҳоро барои сангҳои суст санҷед"],
  ["{place}, {time}. Within {km} km of: {list}.", "{place}, {time}. В пределах {km} км от: {list}.", "{place}, {time}. То {km} км аз: {list}."],
  ["Stay away from steep slopes and cliffs for the next days, do not stop under rock walls on the road, and expect aftershocks.",
   "В ближайшие дни держитесь подальше от крутых склонов и скал, не останавливайтесь на дороге под скальными стенами и ожидайте афтершоков.",
   "Дар рӯзҳои наздик аз нишебиҳои баланд ва кӯҳпораҳо дур бошед, дар роҳ дар зери деворҳои сангин истед накунед ва заминҷунбиҳои такрориро интизор шавед."],

  // --- place report ---
  ["<b>Click anywhere on the map</b> while this tab is open, or search a place above the map, to see every mapped hazard around that point.",
   "<b>Нажмите в любом месте карты</b>, пока открыта эта вкладка, или найдите место через поиск над картой, чтобы увидеть все отмеченные опасности вокруг этой точки.",
   "<b>Дар ҳар ҷои харита пахш кунед</b>, вақте ки ин ҷадвал кушода аст, ё ҷойро бо ҷустуҷӯи болои харита ёбед, то ҳамаи хатарҳои атрофи ин нуқтаро бинед."],
  ["Use my position", "Моё местоположение", "Ҷойгиршавии ман"],
  ["Finding you…", "Определяем…", "Ҷустуҷӯ…"],
  ["Position not available", "Местоположение недоступно", "Ҷойгиршавӣ дастрас нест"],
  ["No place chosen yet.", "Место ещё не выбрано.", "Ҳанӯз ҷой интихоб нашудааст."],
  ["Place report", "Отчёт о месте", "Ҳисобот дар бораи ҷой"],
  ["Selected point", "Выбранная точка", "Нуқтаи интихобшуда"],
  ["Your position", "Ваше местоположение", "Ҷойи шумо"],
  ["elevation …", "высота …", "баландӣ …"],
  ["elevation ≈ {n} m", "высота ≈ {n} м", "баландӣ ≈ {n} м"],
  ["elevation unknown", "высота неизвестна", "баландӣ номаълум"],
  ["Near {place}", "Около: {place}", "Наздики {place}"],
  ["Print / PDF", "Печать / PDF", "Чоп / PDF"],
  ["Copy link", "Копировать ссылку", "Нусхаи пайванд"],
  ["Link copied", "Ссылка скопирована", "Пайванд нусха шуд"],
  ["Weather now", "Погода сейчас", "Обу ҳаво ҳоло"],
  ["No weather rule is triggered for this valley.", "Для этой долины ни одно погодное правило не сработало.", "Барои ин водӣ ягон қоидаи обу ҳаво кор накард."],
  ["This point is more than {km} km from any valley in the weather check, so there is no forecast alert for it.",
   "Эта точка дальше {km} км от всех долин с проверкой погоды, поэтому прогнозного оповещения для неё нет.",
   "Ин нуқта аз ҳамаи водиҳои санҷиши обу ҳаво зиёда аз {km} км дур аст, бинобар ин барояш огоҳии пешгӯӣ нест."],
  ["Low", "Низкая", "Паст"],
  ["Moderate", "Средняя", "Миёна"],
  ["High", "Высокая", "Баланд"],
  ["Inside a mapped avalanche zone", "Внутри отмеченной лавинной зоны", "Дар дохили минтақаи тармаи дар харита"],
  ["intensity", "интенсивность", "шиддат"],
  ["{n} mapped within {km} km, nearest {d} ({name}).", "В пределах {km} км отмечено: {n}, ближайшее — {d} ({name}).", "То {km} км дар харита: {n}, наздиктарин — {d} ({name})."],
  ["None mapped within {km} km.", "В пределах {km} км ничего не отмечено.", "То {km} км ҳеҷ чиз дар харита нест."],
  ["The whole Pamir is a high earthquake zone.", "Весь Памир — зона высокой сейсмичности.", "Тамоми Помир минтақаи сейсмикии баланд аст."],
  ["Checking the USGS catalogue…", "Проверяем каталог USGS…", "Феҳристи USGS санҷида мешавад…"],
  ["mapped hazard places within {km} km", "отмеченных опасных мест в пределах {km} км", "ҷойҳои хатарноки дар харита то {km} км"],
  ["households at risk (mapped sites)", "хозяйств под угрозой (по отмеченным местам)", "хонаводаҳо дар хатар (аз рӯи ҷойҳои дар харита)"],
  ["houses damaged in past events", "домов повреждено в прошлых событиях", "хонаҳои дар ҳодисаҳои гузашта осебдида"],
  ["Nearest places", "Ближайшие места", "Ҷойҳои наздиктарин"],
  ["And {n} more. Make the circle smaller to see only the closest.", "И ещё {n}. Уменьшите круг, чтобы видеть только ближайшие.", "Ва боз {n}. Барои дидани наздиктаринҳо доираро хурдтар кунед."],
  ["Past disasters within 30 km", "Прошлые бедствия в пределах 30 км", "Офатҳои гузашта то 30 км"],
  ["Strongest earthquakes within 50 km (M4+, last 30 years)", "Сильнейшие землетрясения в пределах 50 км (M4+, за 30 лет)", "Қавитарин заминҷунбиҳо то 50 км (M4+, 30 соли охир)"],
  ["Loading…", "Загрузка…", "Бор мешавад…"],
  ["What to do", "Что делать", "Чӣ бояд кард"],
  ["This report only knows the places in this app's datasets. “Low” means nothing is mapped here, not that the place is safe: many valleys are not surveyed yet. It is not an official hazard assessment.",
   "Отчёт знает только места из наборов данных этого приложения. «Низкая» значит, что здесь ничего не отмечено, а не что место безопасно: многие долины ещё не обследованы. Это не официальная оценка опасности.",
   "Ин ҳисобот танҳо ҷойҳои маълумоти ҳамин барномаро медонад. «Паст» маънои онро дорад, ки дар ин ҷо чизе қайд нашудааст, на ин ки ҷой бехатар аст: бисёр водиҳо ҳанӯз омӯхта нашудаанд. Ин арзёбии расмии хатар нест."],
  ["{n} earthquakes of M4+ within 50 km in the last 30 years", "Землетрясений M4+ в пределах 50 км за 30 лет: {n}", "Заминҷунбиҳои M4+ то 50 км дар 30 соли охир: {n}"],
  [", {n} of them M5 or stronger", ", из них M5 и сильнее: {n}", ", аз онҳо M5 ва қавитар: {n}"],
  ["{d} km away", "в {d} км", "{d} км дур"],
  ["None in the USGS catalogue.", "В каталоге USGS нет.", "Дар феҳристи USGS нест."],
  ["Could not reach the USGS catalogue.", "Каталог USGS недоступен.", "Феҳристи USGS дастрас нашуд."],
  ["Do not build or stop in avalanche paths. In winter, after heavy snow or a warm spell, stay off the road below these slopes until it is cleared. Know the safe place in your village.",
   "Не стройте и не останавливайтесь на путях лавин. Зимой после сильного снегопада или потепления не выходите на дорогу под этими склонами, пока её не расчистят. Знайте безопасное место в своём селе.",
   "Дар роҳи тармаҳо бино насозед ва истед накунед. Дар зимистон пас аз барфи зиёд ё гармшавӣ то тоза шудани роҳ дар зери ин нишебиҳо наравед. Ҷойи бехатарро дар деҳаи худ донед."],
  ["Keep away from the foot of cliffs and scree slopes, especially after heavy rain, snow melt or an earthquake. Do not park or let children play below rock walls. Report new cracks or falling stones to the jamoat.",
   "Держитесь подальше от подножия скал и осыпей, особенно после сильного дождя, таяния снега или землетрясения. Не ставьте машины и не позволяйте детям играть под скальными стенами. Сообщайте о новых трещинах и падающих камнях в джамоат.",
   "Аз домани кӯҳпораҳо ва нишебиҳои сангреза дур бошед, хусусан пас аз борони шадид, обшавии барф ё заминҷунбӣ. Дар зери деворҳои сангин мошин нагузоред ва ба кӯдакон бозӣ кардан нагузоред. Дар бораи тарқишҳои нав ё афтидани сангҳо ба ҷамоат хабар диҳед."],
  ["Do not live or camp in dry stream beds and on alluvial fans. In hot weather or after heavy rain, listen for rumbling and move to higher ground at once, away from the channel.",
   "Не живите и не ставьте лагерь в сухих руслах и на конусах выноса. В жару или после сильного дождя прислушивайтесь к гулу и сразу уходите выше, подальше от русла.",
   "Дар маҷроҳои хушк ва конусҳои селрав зиндагӣ накунед ва хайма назанед. Дар ҳавои гарм ё пас аз борони шадид ба ғурриш гӯш диҳед ва фавран ба ҷои баландтар, дур аз маҷро равед."],
  ["The whole Pamir is a strong-earthquake zone. Fix heavy furniture and water tanks to walls, know how to switch off gas and power, and keep a bag with water, torch and documents. During shaking: drop, cover, hold on. After: get out and away from slopes.",
   "Весь Памир — зона сильных землетрясений. Закрепите тяжёлую мебель и баки с водой на стенах, знайте, как отключить газ и электричество, держите наготове сумку с водой, фонариком и документами. Во время толчков: на пол, укрыться, держаться. После: выйдите и отойдите от склонов.",
   "Тамоми Помир минтақаи заминҷунбиҳои қавӣ аст. Мебели вазнин ва зарфҳои обро ба девор маҳкам кунед, хомӯш кардани газ ва барқро донед ва халтае бо об, чароғак ва ҳуҷҷатҳо омода доред. Ҳангоми ларзиш: ба замин нишинед, паноҳ гиред, маҳкам доред. Баъд: берун бароед ва аз нишебиҳо дур шавед."],
  ["Watch for new cracks in the ground or in walls, tilted trees and poles, and springs that appear suddenly. These mean the slope is moving.",
   "Следите за новыми трещинами в земле и стенах, наклонившимися деревьями и столбами, внезапно появившимися родниками — это значит, что склон движется.",
   "Ба тарқишҳои нав дар замин ва деворҳо, дарахтону сутунҳои хамшуда ва чашмаҳои ногаҳон пайдошуда диққат диҳед — ин маънои ҳаракати нишебиро дорад."],
  ["Keep valuables above the highest past flood mark. In summer, when glaciers melt fast, stay away from the river bank.",
   "Храните ценные вещи выше отметки самого высокого прошлого паводка. Летом, когда ледники быстро тают, держитесь подальше от берега реки.",
   "Чизҳои қиматбаҳоро болотар аз сатҳи баландтарин обхезии гузашта нигоҳ доред. Дар тобистон, вақте ки пиряхҳо зуд об мешаванд, аз соҳили дарё дур бошед."],

  // --- search and legend on the map ---
  ["Search a village, site, valley or 37.49, 71.55", "Поиск: село, место, долина или 37.49, 71.55", "Ҷустуҷӯ: деҳа, ҷой, водӣ ё 37.49, 71.55"],
  ["Valley", "Долина", "Водӣ"],
  ["Past disaster", "Прошлое бедствие", "Офати гузашта"],
  ["Coordinates", "Координаты", "Координатҳо"],
  ["Place (OSM)", "Место (OSM)", "Ҷой (OSM)"],
  ["Site", "Место", "Ҷой"],
  ["Legend & filters", "Легенда и фильтры", "Шарҳ ва филтрҳо"],
  ["Alert level", "Уровень опасности", "Сатҳи хатар"],
  ["Earthquakes (live)", "Землетрясения (онлайн)", "Заминҷунбиҳо (зинда)"],
  ["Earthquake depth", "Глубина землетрясений", "Чуқурии заминҷунбӣ"],

  // --- layers tab ---
  ["What the symbols mean", "Что значат символы", "Маънои аломатҳо"],
  ["Map images", "Изображения на карте", "Тасвирҳои харита"],
  ["Open your own file", "Открыть свой файл", "Файли худро кушоед"],
  ["Road survey avalanche site", "Лавинный очаг (обследование дороги)", "Ҷойи тарма (омӯзиши роҳ)"],
  ["Village database avalanche (size = snow volume)", "Лавина из базы по сёлам (размер = объём снега)", "Тарма аз пойгоҳи деҳаҳо (андоза = ҳаҷми барф)"],
  ["Avalanche zone outline (KML)", "Контур лавинной зоны (KML)", "Ҳудуди минтақаи тарма (KML)"],
  ["Rockfall zone (Khorog)", "Зона камнепадов (Хорог)", "Минтақаи сангрезӣ (Хоруғ)"],
  ["Village with damaged houses (number of houses)", "Село с повреждёнными домами (число домов)", "Деҳа бо хонаҳои осебдида (шумораи хонаҳо)"],
  ["Past mudflow, approximate area", "Прошлый сель, примерная область", "Сели гузашта, минтақаи тахминӣ"],

  // --- site popups ---
  ["Place", "Место", "Ҷой"],
  ["District", "Район", "Ноҳия"],
  ["Section", "Участок", "Қитъа"],
  ["Road chainage", "Пикет дороги", "Пикети роҳ"],
  ["Avalanche type", "Тип лавины", "Навъи тарма"],
  ["Snow volume", "Объём снега", "Ҳаҷми барф"],
  ["Path length", "Длина пути", "Дарозии роҳи тарма"],
  ["Area", "Площадь", "Масоҳат"],
  ["Slope", "Уклон", "Нишебӣ"],
  ["Release / runout", "Отрыв / выброс", "Оғоз / анҷом"],
  ["How often", "Как часто", "Чанд вақт як бор"],
  ["Season", "Сезон", "Мавсим"],
  ["Households at risk", "Хозяйства под угрозой", "Хонаводаҳо дар хатар"],
  ["Danger zone", "Опасная зона", "Минтақаи хатар"],
  ["When", "Когда", "Кай"],
  ["Volume", "Объём", "Ҳаҷм"],
  ["Made of", "Состав", "Таркиб"],
  ["Cause", "Причина", "Сабаб"],
  ["Damaged houses", "Повреждённые дома", "Хонаҳои осебдида"],
  ["People living in them", "Живущих в них людей", "Одамони дар онҳо истиқоматкунанда"],
  ["Position from", "Координаты из", "Мавқеъ аз"],
  ["At risk", "Под угрозой", "Дар хатар"],
  ["Protection", "Защита", "Ҳифозат"],
  ["Recommended", "Рекомендации", "Тавсияҳо"],
  ["Note", "Примечание", "Эзоҳ"],
  ["Checked", "Проверено", "Санҷида шуд"],
  ["Data fix", "Исправление данных", "Ислоҳи маълумот"],
  ["Starts at", "Начало", "Оғоз"],
  ["Rocks", "Породы", "Ҷинсҳо"],
  ["Block size", "Размер блоков", "Андозаи порчаҳо"],
  ["Max volume", "Макс. объём", "Ҳаҷми ниҳоӣ"],
  ["Reaches", "Достигает", "То куҷо мерасад"],
  ["Distance to houses", "Расстояние до домов", "Масофа то хонаҳо"],
  ["households", "хозяйств", "хонавода"],
];

const DICT = { ru: {}, tg: {} };
for (const [en, ru, tg] of TRANSLATIONS) { DICT.ru[en] = ru; DICT.tg[en] = tg; }

/** Text in language `lang`, with {name} filled from vars. Falls back to English. */
function tl(lang, en, vars) {
  let s = (lang !== "en" && DICT[lang] && DICT[lang][en]) || en;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return s;
}

/** Section or place name in a language: uses name_ru / name_tg when the data has them */
function nameIn(lang, obj) {
  return (obj && (obj["name_" + lang] || obj.name)) || "";
}

function pickLang() {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && LANGS[q]) { localStorage.setItem("lang", q); return q; }
    const saved = localStorage.getItem("lang");
    if (saved && LANGS[saved]) return saved;
  } catch (_) { /* no storage */ }
  const nav = (navigator.language || "en").slice(0, 2);
  return LANGS[nav] ? nav : "en";
}

const LANG = typeof window === "undefined" ? "en" : pickLang();
const t = (en, vars) => tl(LANG, en, vars);
const LOCALE = { en: "en-GB", ru: "ru-RU", tg: ["tg-TJ", "ru-RU"] }[LANG];

// ---------- in the browser: translate the page and add the language switch ----------
function translatePage() {
  document.documentElement.lang = LANG;
  for (const el of document.querySelectorAll("[data-i18n]")) {
    if (!el.dataset.i18n) el.dataset.i18n = el.textContent.trim();
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll("[data-i18n-html]")) {   // only for our own texts in TRANSLATIONS
    if (!el.dataset.i18nHtml) el.dataset.i18nHtml = el.innerHTML.trim();
    el.innerHTML = t(el.dataset.i18nHtml);
  }
  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.placeholder = t(el.getAttribute("placeholder"));
  // the masthead and nav, on every page
  document.querySelectorAll(".nav a").forEach(a => { a.textContent = t(a.textContent.trim()); });
  const b = document.querySelector(".brand-text b"), sub = document.querySelector(".brand-text span");
  if (b) b.textContent = t(b.textContent.trim());
  if (sub) sub.textContent = t(sub.textContent.trim());

  const top = document.querySelector(".topbar");
  if (top && !document.querySelector(".signin")) {
    const a = document.createElement("a");
    a.className = "signin"; a.href = SIGN_IN_URL; a.textContent = t("Sign in");
    a.title = t("Sign in to download the data");
    top.appendChild(a);
  }
  if (top && !document.querySelector(".langs")) {
    const box = document.createElement("div");
    box.className = "langs"; box.setAttribute("role", "group"); box.setAttribute("aria-label", t("Language"));
    box.innerHTML = Object.entries(LANGS).map(([k, label]) =>
      `<button type="button" data-lang="${k}" title="${LANG_NAMES[k]}" aria-pressed="${k === LANG}">${label}</button>`).join("");
    box.addEventListener("click", e => {
      const k = e.target.dataset.lang; if (!k || k === LANG) return;
      try { localStorage.setItem("lang", k); } catch (_) { /* ignore */ }
      const u = new URL(location.href); u.searchParams.delete("lang"); location.href = u.toString();
    });
    top.appendChild(box);
  }
  // Newsreader has no Cyrillic: use Noto Serif for headings in Russian and Tajik
  if (LANG !== "en" && !document.getElementById("cyrFont")) {
    const l = document.createElement("link");
    l.id = "cyrFont"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;500;600&display=swap";
    document.head.appendChild(l);
    document.documentElement.classList.add("cyr");
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", translatePage);
  else translatePage();
}

if (typeof module !== "undefined") module.exports = { tl, nameIn, LANGS, LANG_NAMES, TRANSLATIONS };
