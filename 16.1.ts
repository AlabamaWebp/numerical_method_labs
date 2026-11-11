// Лабораторная работа № 16, вариант 4: метод Адамса при q = 2.
const N = 20;
const x0 = 0;
const h = 0.01;

function f(x: number, y: number): number {
  return x * x + y * y;
}

const y: number[] = [1];
// Два стартовых значения по явному методу Эйлера.
for (let n = 0; n < 2; n++) {
  y.push(y[n] + h * f(x0 + n * h, y[n]));
}
// Трёхшаговый явный метод Адамса.
for (let n = 2; n < N; n++) {
  const fn = f(x0 + n * h, y[n]);
  const fn1 = f(x0 + (n - 1) * h, y[n - 1]);
  const fn2 = f(x0 + (n - 2) * h, y[n - 2]);
  y.push(y[n] + h * (23 * fn - 16 * fn1 + 5 * fn2) / 12);
}

console.log('n\tx_n\ty_n\tf(x_n, y_n)');
for (let n = 0; n <= N; n++) {
  const x = x0 + n * h;
  console.log(`${n}\t${x.toFixed(4)}\t${y[n].toFixed(4)}\t${f(x, y[n]).toFixed(4)}`);
}
