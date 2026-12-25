# Генераторы чертежей КМ / КЖ (черновик, на сайт не подключены)
Запуск: `NODE_PATH=$(npm root -g) node gen.js '<params JSON>' <метка>` (КМ, 9 листов) и `node gen_kzh.js` (КЖ плита).
Данные берутся из site/kp/vendor/hangar_calc.js. Статус: Opus «выпускать нельзя», см. память проекта.
Список профилей: /mnt/project-files/raschet-angarov/modul/profiles-list.json (путь в gen.js). Пересоздать из ГОСТ-таблицы, если файла нет.
