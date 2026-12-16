// Лабораторная работа № 17.1, вариант 4.
// Найти приближённое решение краевой задачи методом наименьших квадратов.
// Уравнение: y″(x) + x²y′(x) + 2xy(x) = 0, x ∈ [0, 1].
// Краевые условия: y(0) + y′(0) = 0, y(1) = 1.
// Подобрать два коэффициента, вычислить решение в 11 узлах и построить график.
(() => {
  // 1. Из (y′ + x²y)′ = 0 и краевых условий находим y(0).
  // Интеграл от exp(x³/3) − 1 на [0, 1] считаем по ряду экспоненты.
  let integral = 0;
  let term = 1;
  for (let k = 1; term > Number.EPSILON; k++) {
    term /= 3 * k;
    integral += term / (3 * k + 1);
  }
  const leftValue = -Math.exp(1 / 3) / integral;
  // Основа: phi0(0) = leftValue, phi0′(0) = −leftValue, phi0(1) = 1.
  const phi0 = (x: number) => x ** 2 + leftValue * (1 - x);
  // Для каждой добавки phi(0) = phi′(0) = phi(1) = 0.
  const phi1 = (x: number) => x ** 2 * (1 - x);
  const phi2 = (x: number) => x ** 3 * (1 - x);

  // 2. Записываем результаты подстановки основы и добавок в уравнение.
  const residual0 = [2, 2 * leftValue, -3 * leftValue, 4];
  const residual1 = [2, -6, 0, 4, -5];
  const residual2 = [0, 6, -12, 0, 5, -6];

  // 3. Вычисляем интегралы произведений почленно.
  function innerProduct(left: number[], right: number[]) {
    let integral = 0;
    for (const [i, a] of left.entries()) {
      for (const [j, b] of right.entries()) {
        integral += a * b / (i + j + 1);
      }
    }
    return integral;
  }

  // 4. Собираем нормальные уравнения для c1 и c2.
  const a11 = innerProduct(residual1, residual1);
  const a12 = innerProduct(residual1, residual2);
  const a22 = innerProduct(residual2, residual2);
  const b1 = -innerProduct(residual1, residual0);
  const b2 = -innerProduct(residual2, residual0);

  // 5. Решаем систему по правилу Крамера.
  const determinant = a11 * a22 - a12 ** 2;
  const c1 = (b1 * a22 - a12 * b2) / determinant;
  const c2 = (a11 * b2 - a12 * b1) / determinant;

  // 6. Вычисляем значения в 11 узлах и выводим таблицу.
  const format = (value: number) => String(Number(value.toFixed(4))).replace('.', ',');
  console.log('Лабораторная работа № 17.1, вариант 4');
  console.log(`C₁ = ${format(c1)}, C₂ = ${format(c2)}`);
  console.log('k\txₖ\ty₂(xₖ)');
  const intervals = 10;
  for (let k = 0; k <= intervals; k++) {
    const x = k / intervals;
    const y = phi0(x) + c1 * phi1(x) + c2 * phi2(x);
    console.log(`${k}\t${format(x)}\t${format(y)}`);
  }
})();
