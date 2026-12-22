// Лабораторная работа 12, вариант 4.
// u_t = a²u_xx + x(x - x²), u(x,0) = x - x², u(0,t) = u(1,t) = 0.
// l = T = 1, N = M = 4. Выбираем a² = 0.5, чтобы нарушить (11).
// h = l/N, τ = T/M, q = a²τ/(2h²) по формулам (8), (10) методички.
// Явная схема: u[n,m+1] = u[n,m] + qΔu[n,m] + τφ(x[n]).
// Неявная схема: -q*u[n-1,m] + (1+2q)*u[n,m] - q*u[n+1,m]
//                = u[n,m-1] + τφ(x[n]).

// 1. Строим сетку.
const L = 1;
const T = 1;
const N = 4;
const M = 4;
const h = L / N;
const tau = T / M;
const x = Array.from({ length: N + 1 }, (_, n) => n * h);
const t = Array.from({ length: M + 1 }, (_, m) => m * tau);

// 2. Задаём условия варианта и проверяем критерий устойчивости.
const A2 = 0.5;
const r = (A2 * tau) / (h * h);
const q = r / 2;
const source = x.map((value) => value * (value - value * value));
const initial = x.map((value) => value - value * value);

// 3. Решаем задачу по явной схеме (7), (8).
const explicit = [initial];
for (let m = 0; m < M; m++) {
  const previous = explicit[m];
  const next = Array<number>(N + 1).fill(0);
  for (let n = 1; n < N; n++) {
    next[n] = previous[n] +
      q * (previous[n - 1] - 2 * previous[n] + previous[n + 1]) +
      tau * source[n];
  }
  explicit.push(next);
}

// 4. Решаем систему (7), (10) методом прогонки на каждом слое.
const implicit = [initial];
for (let m = 1; m <= M; m++) {
  const alpha = Array<number>(N).fill(0);
  const beta = Array<number>(N).fill(0);
  for (let n = 1; n < N; n++) {
    const denominator = 1 + 2 * q - q * alpha[n - 1];
    const rhs = implicit[m - 1][n] + tau * source[n];
    alpha[n] = q / denominator;
    beta[n] = (rhs + q * beta[n - 1]) / denominator;
  }

  const next = Array<number>(N + 1).fill(0);
  for (let n = N - 1; n >= 1; n--) {
    next[n] = alpha[n] * next[n + 1] + beta[n];
  }
  implicit.push(next);
}

// 5. Выводим и сравниваем результаты на общей сетке.
function printTable(title: string, layers: number[][]): void {
  console.log("\n" + title);
  console.table(layers.map((layer, m) => ({
    t: t[m].toFixed(4),
    ...Object.fromEntries(layer.map((value, n) => [
      `x=${x[n]}`, value.toFixed(4),
    ])),
  })));
}

console.log(`h = ${h}, τ = ${tau}, a² = ${A2}, r = ${r}, q = ${q}`);
console.log(`Критерий (11): r < 0.5 — ${r < 0.5 ? "выполнен" : "не выполнен"}`);
printTable("Явная схема", explicit);
printTable("Неявная схема", implicit);
printTable("Абсолютная разность решений", explicit.map((layer, m) =>
  layer.map((value, n) => Math.abs(value - implicit[m][n])),
));
