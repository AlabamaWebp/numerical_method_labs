// Лабораторная работа № 17, вариант 4.
// Задача: y'' + x^2 y' + 2x y = 0, x ∈ [0, 1],
// граничные условия: y(0) + y'(0) = 0, y(1) = 1.
// Приближение: y_2(x) = φ_0(x) + C_1 φ_1(x) + C_2 φ_2(x).
// Из семейства метода φ_0 = x^2 + s(1 - x) свободный параметр s выбираем равным Y_0 = y(0).
// Y_0 находится из уравнения: y' + x^2 y = K = -Y_0, откуда
// Y_0 = -e^(1/3) / ∫_0^1 (e^(t^3/3) - 1) dt.
// Однородные добавки: φ_1 = x^2(1 - x), φ_2 = x^3(1 - x).
// Их можно брать любыми коэффициентами: при x = 0 они и их производные равны нулю,
// при x = 1 они равны нулю, поэтому граничные условия выполняются при любых C_1, C_2.
// МНК: R = L y_2, L v = v'' + x^2 v' + 2x v,
// нормальные уравнения (8): ∫_0^1 R (∂R/∂C_i) dx = 0, i = 1, 2.
// Шаги 1-6 ниже соответствуют разделам отчёта 17.md.

(() => {
  // Шаг 1. Находим левое значение Y_0 = y(0) и задаём базисные функции.
  // Интеграл I = ∫_0^1 (e^(t^3/3) - 1) dt = Σ_{k=1}^∞ 1 / (3^k k! (3k + 1)).
  let factorialTerm = 1; // 1 / (3^k k!)
  let integral = 0;
  for (let k = 1; ; k += 1) {
    factorialTerm /= 3 * k; // 1 / (3^k k!)
    const term = factorialTerm / (3 * k + 1);
    integral += term;
    if (term < 1e-16) break;
  }
  const y0 = -Math.exp(1 / 3) / integral;

  // φ_0 = x^2 + Y_0(1 - x), φ_1 = x^2(1 - x), φ_2 = x^3(1 - x).
  // Значения y_2(x) при C_1 = C_2 = 0 дают φ_0.

  // Шаг 2. записываем невязки R_0 = L φ_0, R_1 = L φ_1, R_2 = L φ_2
  // в виде массивов коэффициентов при x^0, x^1, x^2, ...
  // L(x^k) = k(k - 1)x^(k-2) + (k + 2)x^(k+1).
  // L(x^2) = 2 + 4x^3, L(1 - x) = 2x - 3x^2.
  // L(x^3) = 6x + 5x^4, L(x^4) = 12x^2 + 6x^5.
  const r0 = [2, 2 * y0, -3 * y0, 4]; // L(x^2 + Y_0(1 - x))
  const r1 = [2, -6, 0, 4, -5]; // L(x^2(1 - x)) = L(x^2) - L(x^3)
  const r2 = [0, 6, -12, 0, 5, -6]; // L(x^3(1 - x)) = L(x^3) - L(x^4)

  // Шаг 3. Вычисляем коэффициенты нормальной системы:
  // a_ij = ∫_0^1 R_i R_j dx, b_i = -∫_0^1 R_i R_0 dx.
  // Для многочленов ∫_0^1 x^m dx = 1/(m + 1).
  const innerProduct = (a: number[], b: number[]): number => {
    let sum = 0;
    for (let i = 0; i < a.length; i += 1) {
      for (let j = 0; j < b.length; j += 1) {
        sum += (a[i] * b[j]) / (i + j + 1);
      }
    }
    return sum;
  };

  const a11 = innerProduct(r1, r1);
  const a12 = innerProduct(r1, r2);
  const a22 = innerProduct(r2, r2);
  const b1 = -innerProduct(r1, r0);
  const b2 = -innerProduct(r2, r0);

  // Шаг 4. Нормальная система из формулы (8):
  // a11 C_1 + a12 C_2 = b1,
  // a12 C_1 + a22 C_2 = b2.
  // Шаг 5. Решаем систему по формулам Крамера.
  const determinant = a11 * a22 - a12 * a12;
  const c1 = (b1 * a22 - a12 * b2) / determinant;
  const c2 = (a11 * b2 - b1 * a12) / determinant;

  const format = (value: number): string =>
    String(Number(value.toFixed(4))).replace('.', ',');

  console.log('Лабораторная работа № 17, вариант 4');
  console.log(`Y₀ = ${format(y0)}`);
  console.log(`C₁ = ${format(c1)}, C₂ = ${format(c2)}`);
  console.log(
    `a₁₁ = ${format(a11)}, a₁₂ = ${format(a12)}, a₂₂ = ${format(a22)}`,
  );
  console.log(
    `b₁ = ${format(b1)}, b₂ = ${format(b2)}, D = ${format(determinant)}`,
  );

  // Шаг 6. Выводим таблицу y_2(x_k) в узлах x_k = k/10, k = 0, ..., 10.
  console.log('k\txₖ\ty₂(xₖ)');
  for (let k = 0; k <= 10; k += 1) {
    const x = k / 10;
    const y2 =
      (x * x + y0 * (1 - x)) + c1 * x * x * (1 - x) + c2 * x * x * x * (1 - x);
    console.log(`${k}\t${format(x)}\t${format(y2)}`);
  }
})();
