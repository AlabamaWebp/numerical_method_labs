// Лабораторная работа № 16, вариант 4: явный метод Адамса.
// В условии шаг не задан, поэтому принят h = 0.1.
const N = 10;
const q = 5; // Число предыдущих узлов; для задания q = 2.
const x0 = 0;
const h = 0.02;

function f(x: number, y: number): number {
  return x * x + y * y;
}

// Условия точности: сумма A_i * (-i)^k = 1 / (k + 1), k = 0,...,q.
function adamsCoefficients(q: number): number[] {
  const size = q + 1;
  const matrix = Array.from({ length: size }, (_, k) => [
    ...Array.from({ length: size }, (_, i) => (-i) ** k),
    1 / (k + 1),
  ]);

  // Метод Гаусса с выбором главного элемента.
  for (let col = 0; col < size; col++) {
    let pivot = col;
    for (let row = col + 1; row < size; row++) {
      if (Math.abs(matrix[row][col]) > Math.abs(matrix[pivot][col])) pivot = row;
    }
    [matrix[col], matrix[pivot]] = [matrix[pivot], matrix[col]];
    const divisor = matrix[col][col];
    if (Math.abs(divisor) < 1e-12) throw new Error('Не удалось вычислить коэффициенты.');
    for (let j = col; j <= size; j++) matrix[col][j] /= divisor;
    for (let row = 0; row < size; row++) {
      if (row === col) continue;
      const factor = matrix[row][col];
      for (let j = col; j <= size; j++) matrix[row][j] -= factor * matrix[col][j];
    }
  }
  return matrix.map(row => row[size]);
}

if (!Number.isInteger(q) || q < 0 || q >= N) {
  throw new Error('q должно быть целым числом от 0 до N - 1.');
}
const coefficients = adamsCoefficients(q);
const y: number[] = [1];
// q стартовых значений по явному методу Эйлера.
for (let n = 0; n < q; n++) {
  y.push(y[n] + h * f(x0 + n * h, y[n]));
}
for (let n = q; n < N; n++) {
  let sum = 0;
  for (let i = 0; i <= q; i++) {
    sum += coefficients[i] * f(x0 + (n - i) * h, y[n - i]);
  }
  y.push(y[n] + h * sum);
}

console.log(`q = ${q}; коэффициенты: ${coefficients.map(a => a.toFixed(4)).join(', ')}`);
console.log('n\tx_n\ty_n\tf(x_n, y_n)');
for (let n = 0; n <= N; n++) {
  const x = x0 + n * h;
  console.log(`${n}\t${x.toFixed(2)}\t${y[n].toFixed(4)}\t${f(x, y[n]).toFixed(4)}`);
}
