// Лабораторная работа 12, вариант 4: явная разностная схема.
// 1. Задаём параметры задачи и шаг по координате.
const M = 4;
const L = 1;
const T = 1;
const A2 = 0.5;
const h = L / M;

// 2. Задаём источник тепла и начальную температуру.
function source(x: number): number {
  return x * (x - x * x);
}

function initial(x: number): number {
  return x - x * x;
}

function solve(N: number): number[][] {
  // 3. Вычисляем шаг по времени и заполняем начальный слой.
  const tau = T / N;
  const r = A2 * tau / (h * h);
  const layers: number[][] = [Array.from({ length: M + 1 }, (_, m) => initial(m * h))];
  // 4. Считаем каждый новый слой по предыдущему.
  for (let n = 0; n < N; n++) {
    const previous = layers[n];
    const next = Array<number>(M + 1).fill(0);
    for (let m = 1; m < M; m++) {
      next[m] = previous[m] + r * (previous[m - 1] - 2 * previous[m] + previous[m + 1])
        + tau * source(m * h);
    }
    layers.push(next);
  }
  return layers;
}

// 5. Сравниваем заданную и устойчивую сетки.
for (const N of [4, 16]) {
  const tau = T / N;
  const r = A2 * tau / (h * h);
  const layers = solve(N);
  console.log(`\nM=${M}, N=${N}, h=${h}, tau=${tau}, r=${r}`);
  // 6. Выводим таблицу температур.
  console.log('t\\x\t0\t0.25\t0.5\t0.75\t1');
  for (let n = 0; n <= N; n++) {
    if (N === 4 || n === N) {
      console.log(`${(n * tau).toFixed(4)}\t${layers[n].map(value => value.toFixed(4)).join('\t')}`);
    }
  }
}
