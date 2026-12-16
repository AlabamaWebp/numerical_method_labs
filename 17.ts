// Лабораторная работа № 17, вариант 4.
// Найти приближённое решение краевой задачи методом наименьших квадратов.
// Уравнение: y″(x) + x²y′(x) + 2xy(x) = 0, x ∈ [0, 1].
// Краевые условия: y(0) + y′(0) = 0, y(1) = 1.
// Подобрать два коэффициента, вычислить решение в 11 узлах и построить график.
(() => {
  // 1. Выбираем основу x² и добавки 1 − x и x²(1 − x).
  // 2. Записываем результаты подстановки каждой функции в уравнение.
  const residual0 = [2, 0, 0, 4];                // L(x²)
  const residual1 = [0, 2, -3];                  // L(1 − x)
  const residual2 = [2, -6, 0, 4, -5];           // L(x²(1 − x))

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
  console.log('Лабораторная работа № 17, вариант 4');
  console.log(`C₁ = ${format(c1)}, C₂ = ${format(c2)}`);
  console.log('k\txₖ\ty₂(xₖ)');
  const intervals = 10;
  for (let k = 0; k <= intervals; k++) {
    const x = k / intervals;
    const y = x ** 2 + c1 * (1 - x) + c2 * x ** 2 * (1 - x);
    console.log(`${k}\t${format(x)}\t${format(y)}`);
  }
})();
