// Road sections / valleys used for weather checks and alerts.
// Every site is put in the section whose forecast point is nearest (up to maxKm away).
// To add a new area: copy one line, give it a new id, a name (and name_ru / name_tg for the Russian and Tajik alerts),
// and a point in the middle of the valley.
// forecastAlt_m = altitude used for the forecast. Avalanches start high on the slopes,
// so we ask for weather near typical release altitude, not at the valley floor.
const SECTIONS = [
  { id: "yaz",   name: "Yazgulom and Panj road north of Rushan", name_ru: "Язгулем и дорога вдоль Пянджа севернее Рушана", name_tg: "Язғулом ва роҳи соҳили Панҷ, шимоли Рушон", lat: 38.07, lon: 71.28, forecastAlt_m: 2700 },
  { id: "vdar",  name: "Panj road: Vanj fork to Darvoz", name_ru: "Дорога вдоль Пянджа: от поворота на Ванч до Дарваза", name_tg: "Роҳи Панҷ: аз гардиши Ванҷ то Дарвоз",          lat: 38.25, lon: 71.06, forecastAlt_m: 2500 },
  { id: "vanj",  name: "Vanj valley", name_ru: "Ванчская долина", name_tg: "Водии Ванҷ",                              lat: 38.33, lon: 71.46, forecastAlt_m: 2800 },
  { id: "kkh",   name: "Kalai-Khumb area (Darvoz)", name_ru: "Окрестности Калаи-Хумба (Дарваз)", name_tg: "Атрофи Қалъаи Хумб (Дарвоз)",                lat: 38.25, lon: 70.47, forecastAlt_m: 2000 },
  { id: "rkh",   name: "Rushan to Khorog", name_ru: "От Рушана до Хорога", name_tg: "Аз Рушон то Хоруғ",                         lat: 37.80, lon: 71.57, forecastAlt_m: 2900 },
  { id: "khg",   name: "Khorog city", name_ru: "Город Хорог", name_tg: "Шаҳри Хоруғ",                              lat: 37.49, lon: 71.56, forecastAlt_m: 2800 },
  { id: "gunt1", name: "Lower Gunt valley", name_ru: "Нижняя долина Гунта", name_tg: "Водии поёни Ғунд",                        lat: 37.58, lon: 71.73, forecastAlt_m: 3000 },
  { id: "gunt2", name: "Upper Gunt: Vabist to Patkhor", name_ru: "Верхний Гунт: от Вабиста до Патхора", name_tg: "Ғунди боло: аз Вабист то Патхор",            lat: 37.72, lon: 72.07, forecastAlt_m: 3300 },
  { id: "bart",  name: "Lower Bartang valley", name_ru: "Нижняя долина Бартанга", name_tg: "Водии поёни Бартанг",                     lat: 38.00, lon: 71.73, forecastAlt_m: 3000 },
  { id: "pj1",   name: "Panj valley: Nivodak – Virujak", name_ru: "Долина Пянджа: Ниводак – Вируджак", name_tg: "Водии Панҷ: Ниводак – Вируҷак",           lat: 37.46, lon: 71.52, forecastAlt_m: 3000 },
  { id: "pj2",   name: "Panj valley: Virujak – Khaskhorog", name_ru: "Долина Пянджа: Вируджак – Хасхорог", name_tg: "Водии Панҷ: Вируҷак – Хасхоруғ",        lat: 37.37, lon: 71.49, forecastAlt_m: 3000 },
  { id: "pj3",   name: "Panj valley: Khaskhorog – Vozg", name_ru: "Долина Пянджа: Хасхорог – Возг", name_tg: "Водии Панҷ: Хасхоруғ – Возғ",           lat: 37.21, lon: 71.47, forecastAlt_m: 3000 },
  { id: "pj4",   name: "Panj valley: Vozg – Sumjiv (Ishkashim)", name_ru: "Долина Пянджа: Возг – Сумджив (Ишкашим)", name_tg: "Водии Панҷ: Возғ – Сумҷив (Ишкошим)",   lat: 37.03, lon: 71.48, forecastAlt_m: 3000 },
];
const SECTION_MAX_KM = 35;
