// Лабораторная работа № 17, вариант 4.
(() => {
  // Коэффициенты полиномов записаны по возрастанию степеней x.
  const residual0 = [2, 0, 0, 4];                // L(x²)
  const residual1 = [0, 2, -3];                  // L(1 − x)
  const residual2 = [2, -6, 0, 4, -5];           // L(x²(1 − x))

  // Интеграл произведения на [0, 1], вычисленный почленно.
  function innerProduct(left: number[], right: number[]) {
    let integral = 0;
    for (const [i, a] of left.entries()) {
      for (const [j, b] of right.entries()) {
        integral += a * b / (i + j + 1);
      }
    }
    return integral;
  }

  const a11 = innerProduct(residual1, residual1);
  const a12 = innerProduct(residual1, residual2);
  const a22 = innerProduct(residual2, residual2);
  const b1 = -innerProduct(residual1, residual0);
  const b2 = -innerProduct(residual2, residual0);
  const determinant = a11 * a22 - a12 ** 2;
  const c1 = (b1 * a22 - a12 * b2) / determinant;
  const c2 = (a11 * b2 - a12 * b1) / determinant;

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
