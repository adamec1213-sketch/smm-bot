# 3D-модель ангара

`viz3d.src.js` — исходник (Three.js, лицензия MIT, + Motion). Готовый файл — `../vendor/viz3d.min.js`, сайт грузит его только на странице калькулятора.
Пересборка (нужен Node):

```
mkdir /tmp/b && cd /tmp/b && npm init -y && npm i three motion-dom motion-utils esbuild
npx esbuild /путь/site/kp/src/viz3d.src.js --bundle --minify --format=iife --global-name=RSKViz3D --outfile=/путь/site/kp/vendor/viz3d.min.js
```
(при сборке исходник должен видеть node_modules: запускайте esbuild с `--resolve-dir` или положите копию рядом с node_modules).
