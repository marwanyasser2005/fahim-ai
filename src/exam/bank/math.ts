import { choice, law, num, numeric, type Pair } from '../build';
import { fmt, sup } from '../format';

const f = fmt;
const RULE: Pair = ['اختر الخطوة الصحيحة', 'Choose the right step'];
const same = (text: string): Pair => [text, text];
const signed = (value: number) => (value < 0 ? `− ${Math.abs(value)}` : `+ ${value}`);
const term = (coefficient: number, variable: string) => `${coefficient === 1 ? '' : coefficient}${variable}`;
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n: number, r: number) => fact(n) / (fact(r) * fact(n - r));
const P = (n: number, r: number) => fact(n) / fact(n - r);

export const math = [
  numeric('logs', 'algebra', -0.7, (r) => {
    const a = r.int(2, 6); const b = r.int(2, 6); const k = r.pick([1, 2, 3]);
    return {
      stem: [`إذا كان \`log₂x = ${a}\` و\`log₂y = ${b}\` فما قيمة \`log₂(x²y/${2 ** k})\`؟`, `If \`log₂x = ${a}\` and \`log₂y = ${b}\`, what is \`log₂(x²y/${2 ** k})\`?`],
      unit: '', answer: 2 * a + b - k, wrong: [[a * a + b - k, 'log-rules'], [2 * a * b - k, 'log-rules'], [2 * a + b - 2 ** k, 'log-rules'], [a + b - k, 'log-rules']],
      solution: [[`\`2log₂x + log₂y − log₂${2 ** k}\``, `\`2log₂x + log₂y − log₂${2 ** k}\``], [`\`= ${2 * a} + ${b} − ${k} = ${2 * a + b - k}\``, `\`= ${2 * a} + ${b} − ${k} = ${2 * a + b - k}\``]],
    };
  }),
  numeric('exponents', 'algebra', -0.9, (r) => {
    const x = r.int(1, 4); const k = r.pick([1, 2, 3]); const base = r.pick([2, 3]);
    return {
      stem: [`حل المعادلة: \`${base}${'ˣ⁺'}${sup(k)} = ${base ** (x + k)}\``, `Solve: \`${base}${'ˣ⁺'}${sup(k)} = ${base ** (x + k)}\``],
      unit: '', answer: x, wrong: [[x + k, 'sign'], [x + 2 * k, 'sign'], [base ** (x + k) / base - k, 'log-rules']],
      solution: [[`\`${base ** (x + k)} = ${base}${sup(x + k)}\` فإن \`x + ${k} = ${x + k}\``, `\`${base ** (x + k)} = ${base}${sup(x + k)}\`, so \`x + ${k} = ${x + k}\``], same(`\`x = ${x}\``)],
    };
  }),
  numeric('committee', 'counting', -0.3, (r) => {
    const m = r.int(5, 7); const w = r.int(4, 6); const a = 2; const b = r.pick([2, 3]); const ans = C(m, a) * C(w, b);
    return {
      stem: [`كم طريقة لاختيار لجنة من \`${a}\` معلمين و\`${b}\` معلمات من بين \`${m}\` معلمين و\`${w}\` معلمات؟`, `In how many ways can a committee of \`${a}\` men and \`${b}\` women be chosen from \`${m}\` men and \`${w}\` women?`],
      unit: '', answer: ans, wrong: [[C(m, a) + C(w, b), 'add-multiply'], [P(m, a) * P(w, b), 'order'], [C(m + w, a + b), 'no-constraint']],
      solution: [same(`\`${sup(m)}C₂ = ${C(m, a)}\``), same(`\`${sup(w)}C${b === 2 ? '₂' : '₃'} = ${C(w, b)}\``), same(`\`${C(m, a)} × ${C(w, b)} = ${ans}\``)],
      essay: [num(['طرق اختيار المعلمين', 'Ways to choose the men'], '', C(m, a)), num(['طرق اختيار المعلمات', 'Ways to choose the women'], '', C(w, b)), num(['العدد الكلي', 'Total'], '', ans, 1, ([x, y]) => x * y)],
    };
  }),
  numeric('positions', 'counting', -0.5, (r) => {
    const n = r.int(5, 9);
    return {
      stem: [`بكم طريقة يمكن اختيار رئيس ونائب وأمين سر من بين \`${n}\` طلاب؟`, `In how many ways can a president, deputy, and secretary be chosen from \`${n}\` students?`],
      unit: '', answer: P(n, 3), wrong: [[C(n, 3), 'order'], [n ** 3, 'no-constraint'], [3 * n, 'add-multiply']],
      solution: [['المناصب مختلفة فالترتيب مهم: تباديل', 'The roles differ, so order matters: a permutation'], same(`\`${n}×${n - 1}×${n - 2} = ${P(n, 3)}\``)],
    };
  }),
  numeric('binomial-coef', 'binomial', 0.2, (r) => {
    const n = r.int(4, 6); const k = 2; const a = r.pick([2, 3]); const b = r.pick([1, 2]); const ans = C(n, k) * a ** k * b ** (n - k);
    return {
      stem: [`ما معامل \`x²\` في مفكوك \`(${a}x + ${b})${sup(n)}\`؟`, `What is the coefficient of \`x²\` in \`(${a}x + ${b})${sup(n)}\`?`],
      unit: '', answer: ans, wrong: [[C(n, k) * a * b ** (n - k), 'coef-power'], [a ** k * b ** (n - k), 'no-binomial'], [C(n, 3) * a ** 3 * b ** (n - 3), 'term-index']],
      solution: [same(`\`${sup(n)}C₂ (${a}x)² (${b})${sup(n - 2)}\``), same(`\`= ${C(n, 2)} × ${a * a} × ${b ** (n - 2)} = ${ans}\``)],
    };
  }),
  numeric('binomial-free', 'binomial', 0.7, (r) => {
    const n = r.pick([3, 6]); const a = r.pick([1, 2, 3]); const k = (2 * n) / 3; const ans = C(n, k) * a ** k;
    return {
      stem: [`أوجد الحد الخالي من \`x\` في مفكوك \`(x² + ${a}/x)${sup(n)}\`.`, `Find the term free of \`x\` in \`(x² + ${a}/x)${sup(n)}\`.`],
      unit: '', answer: ans, wrong: [[C(n, k - 1) * a ** (k - 1), 'term-index'], [a ** k, 'no-binomial'], [C(n, k) * a, 'coef-power'], [C(n, k), 'coef-power']],
      solution: [[`أس \`x\`: \`2(${n} − r) − r = 0\` إذن \`r = ${k}\``, `Power of \`x\`: \`2(${n} − r) − r = 0\`, so \`r = ${k}\``], [`الحد \`= ${C(n, k)} × ${a}${sup(k)} = ${ans}\``, `Term \`= ${C(n, k)} × ${a}${sup(k)} = ${ans}\``]],
      essay: [law(['أس `x` في الحد العام', 'Power of `x` in the general term'], [same(`\`${2 * n} − 3r\``), same(`\`${2 * n} − r\``), same(`\`${n} − 3r\``)], a), num(['قيمة `r`', 'Value of `r`'], '', k), num(['قيمة الحد', 'Value of the term'], '', ans, 2, ([x]) => (Number.isInteger(x) && x >= 0 && x <= n ? C(n, x) * a ** x : Number.NaN))],
    };
  }),
  numeric('demoivre-arg', 'complex', 0.4, (r) => {
    const th = r.pick([40, 50, 70, 80, 100]); const n = r.pick([4, 5, 6]); const raw = th * n; let p = raw % 360; if (p > 180) p -= 360;
    return {
      stem: [`إذا كان \`z = 2(cos${th}° + i sin${th}°)\` فما السعة الأساسية للعدد \`z${sup(n)}\`؟`, `If \`z = 2(cos${th}° + i sin${th}°)\`, what is the principal argument of \`z${sup(n)}\`?`],
      unit: 'deg', answer: p, wrong: [[raw, 'principal-arg'], [th + n, 'demoivre'], [th, 'demoivre'], [-p, 'sign']],
      solution: [same(`\`${n} × ${th}° = ${raw}°\``), [`نعيدها للمدى \`(−180°، 180°]\`: \`${f(p)}°\``, `Bring it into \`(−180°, 180°]\`: \`${f(p)}°\``]],
    };
  }),
  numeric('modulus', 'complex', -0.4, (r) => {
    const [a, b, m] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const); const n = r.pick([1, 2]); const s = r.pick([1, -1]);
    return {
      stem: [`إذا كان \`z = ${a} ${s > 0 ? '+' : '−'} ${b}i\` فما قيمة \`|z${n === 2 ? '²' : ''}|\`؟`, `If \`z = ${a} ${s > 0 ? '+' : '−'} ${b}i\`, what is \`|z${n === 2 ? '²' : ''}|\`?`],
      unit: '', answer: m ** n, wrong: [[(a + b) ** n, 'square'], [n === 1 ? m * m : m, 'square'], [Math.abs(a * a - b * b), 'sign']],
      solution: [same(`\`|z| = √(${a}² + ${b}²) = ${m}\``), ...(n === 2 ? [same(`\`|z²| = |z|² = ${m * m}\``)] : [])],
    };
  }),
  numeric('plane-distance', 'vectors', 0.5, (r) => {
    const [a, b, c, n] = r.pick([[1, 2, 2, 3], [2, 1, 2, 3], [2, 3, 6, 7], [6, 2, 3, 7], [4, 4, 7, 9]] as const);
    const x = r.int(1, 3); const y = r.int(1, 3); const z = r.int(1, 3); const s = a * x + b * y + c * z; const dist = r.int(1, 4); const d = dist * n - s;
    if (d === 0) { const d2 = n; return build(d2); }
    return build(d);
    function build(d: number) {
      const top = Math.abs(s + d);
      return {
        stem: [`أوجد بُعد النقطة \`(${x}, ${y}, ${z})\` عن المستوى \`${term(a, 'x')} + ${term(b, 'y')} + ${term(c, 'z')} ${signed(d)} = 0\`.`, `Find the distance from \`(${x}, ${y}, ${z})\` to the plane \`${term(a, 'x')} + ${term(b, 'y')} + ${term(c, 'z')} ${signed(d)} = 0\`.`] as Pair,
        unit: 'u', answer: top / n, wrong: [[top, 'normal-length'], [s / n, 'plane-constant'], [top / (n * n), 'square']] as Array<[number, string]>,
        solution: [same(`\`|${s} ${signed(d)}| = ${top}\``), same(`\`√(${a}² + ${b}² + ${c}²) = ${n}\``), [`البعد \`= ${top}/${n} = ${f(top / n)}\``, `Distance \`= ${top}/${n} = ${f(top / n)}\``] as Pair],
        essay: [num(['قيمة البسط `|ax+by+cz+d|`', 'Numerator `|ax+by+cz+d|`'], '', top), num(['طول المتجه العمودي', 'Length of the normal'], '', n), num(['البعد', 'Distance'], 'u', top / n, 2, ([p, q]) => p / q)],
      };
    }
  }),
  numeric('perpendicular-k', 'vectors', -0.1, (r) => {
    const a1 = r.int(1, 5); const a2 = r.int(1, 4); const b1 = r.int(1, 4); const b2 = r.int(1, 4); const b3 = r.pick([1, 2, -1, -2]); const dot = a1 * b1 + a2 * b2; const k = -dot / b3;
    return {
      stem: [`أوجد قيمة \`k\` التي تجعل \`A = (${a1}, ${a2}, k)\` عموديًا على \`B = (${b1}, ${b2}, ${f(b3)})\`.`, `Find \`k\` so that \`A = (${a1}, ${a2}, k)\` is perpendicular to \`B = (${b1}, ${b2}, ${f(b3)})\`.`],
      unit: '', answer: k, wrong: [[-k, 'sign'], [(a1 * b3) / b1, 'perp-parallel'], [-dot * b3, 'inverse']],
      solution: [same(`\`A·B = ${a1 * b1} + ${a2 * b2} ${b3 < 0 ? '−' : '+'} ${Math.abs(b3)}k = 0\``), same(`\`k = ${f(k)}\``)],
      essay: [law(['شرط التعامد', 'Condition for perpendicular vectors'], [same('`A·B = 0`'), same('`A×B = 0`'), same('`|A| = |B|`')], a1), num([`مجموع أول حاصلي ضرب \`${a1}×${b1} + ${a2}×${b2}\``, `Sum of the first two products \`${a1}×${b1} + ${a2}×${b2}\``], '', dot), num(['قيمة `k`', 'Value of `k`'], '', k, 1, ([s]) => -s / b3)],
    };
  }),
  numeric('chain-rule', 'derivative', -0.2, (r) => {
    const a = r.pick([2, 3, 4]); const b = r.pick([-1, 1, 2]); const n = r.pick([3, 4]); const u = a + b;
    return {
      stem: [`إذا كان \`y = (${a}x ${signed(b)})${sup(n)}\` فأوجد \`dy/dx\` عند \`x = 1\`.`, `If \`y = (${a}x ${signed(b)})${sup(n)}\`, find \`dy/dx\` at \`x = 1\`.`],
      unit: '', answer: n * a * u ** (n - 1), wrong: [[n * u ** (n - 1), 'chain'], [n * a * u ** n, 'power-rule'], [a * u ** (n - 1), 'power-rule']],
      solution: [same(`\`dy/dx = ${n}(${a}x ${signed(b)})${sup(n - 1)} × ${a}\``), [`عند \`x = 1\`: \`${n}×${u}${sup(n - 1)}×${a} = ${n * a * u ** (n - 1)}\``, `At \`x = 1\`: \`${n}×${u}${sup(n - 1)}×${a} = ${n * a * u ** (n - 1)}\``]],
    };
  }),
  numeric('implicit', 'derivative', 0.3, (r) => {
    const [x, y, c] = r.pick([[3, 4, 25], [4, 3, 25], [6, 8, 100], [5, 12, 169], [8, 6, 100]] as const);
    return {
      stem: [`أوجد ميل المماس للمنحنى \`x² + y² = ${c}\` عند النقطة \`(${x}, ${y})\`.`, `Find the slope of the tangent to \`x² + y² = ${c}\` at \`(${x}, ${y})\`.`],
      unit: '', answer: -x / y, wrong: [[x / y, 'sign'], [-y / x, 'inverse'], [y / x, 'inverse']],
      solution: [same('`2x + 2y·(dy/dx) = 0`'), same(`\`dy/dx = −x/y = −${x}/${y} = ${f(-x / y)}\``)],
      essay: [law(RULE, [same('`2x + 2y·(dy/dx) = 0`'), same(`\`2x + 2y·(dy/dx) = ${c}\``), same('`2x + 2y = 0`')], y), num(['ميل المماس', 'Slope of the tangent'], '', -x / y), num(['ميل العمودي على المنحنى', 'Slope of the normal'], '', y / x, 1, ([m]) => -1 / m)],
    };
  }),
  numeric('parametric', 'derivative', 0.9, (r) => {
    const a = r.pick([1, 2]); const b = r.pick([2, 4, 8]); const t = r.pick([1, 2]); const ans = (3 * b) / (2 * a) / (2 * a * t);
    return {
      stem: [`إذا كان \`x = ${a === 1 ? '' : a}t²\` و\`y = ${b}t³\` فأوجد \`d²y/dx²\` عند \`t = ${t}\`.`, `If \`x = ${a === 1 ? '' : a}t²\` and \`y = ${b}t³\`, find \`d²y/dx²\` at \`t = ${t}\`.`],
      unit: '', answer: ans, wrong: [[(3 * b) / (2 * a), 'parametric-second'], [(6 * b * t) / (2 * a), 'parametric-second'], [((3 * b) / (2 * a)) * t, 'arithmetic']],
      solution: [same(`\`dy/dx = ${3 * b}t²/${2 * a}t = ${f((3 * b) / (2 * a))}t\``), same(`\`d²y/dx² = ${f((3 * b) / (2 * a))} ÷ ${2 * a}t\``), [`عند \`t = ${t}\`: \`${f(ans)}\``, `At \`t = ${t}\`: \`${f(ans)}\``]],
    };
  }),
  numeric('local-max', 'derivative-apps', 0.2, (r) => {
    const a = r.pick([1, 2, 3]); const c = r.int(1, 8); const max = 2 * a ** 3 + c;
    return {
      stem: [`ما القيمة العظمى المحلية للدالة \`f(x) = x³ − ${3 * a * a}x + ${c}\`؟`, `What is the local maximum value of \`f(x) = x³ − ${3 * a * a}x + ${c}\`?`],
      unit: '', answer: max, wrong: [[-2 * a ** 3 + c, 'max-min'], [-a, 'point-value'], [c, 'arithmetic']],
      solution: [same(`\`f′ = 3x² − ${3 * a * a} = 0 → x = ±${a}\``), [`\`f″ = 6x\` سالبة عند \`x = −${a}\` فهي عظمى`, `\`f″ = 6x\` is negative at \`x = −${a}\`, a maximum`], same(`\`f(−${a}) = ${max}\``)],
      essay: [num(['قيمة `x` الموجبة للنقطة الحرجة', 'The positive critical `x`'], '', a), num(['قيمة `x` عند العظمى المحلية', '`x` at the local maximum'], '', -a, 1, ([x]) => -Math.abs(x)), num(['القيمة العظمى المحلية', 'Local maximum value'], '', max, 2, ([, x]) => x ** 3 - 3 * a * a * x + c)],
    };
  }),
  numeric('ladder', 'derivative-apps', 0.8, (r) => {
    const [x, y, l] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]] as const); const v = r.pick([0.5, 1, 2]);
    return {
      stem: [`سلم طوله \`${l}\` م يستند على حائط رأسي، وينزلق طرفه السفلي بعيدًا عن الحائط بمعدل \`${v}\` م/ث. ما سرعة انزلاق طرفه العلوي لأسفل عندما يبعد السفلي \`${x}\` م عن الحائط؟`, `A \`${l}\` m ladder leans on a wall. Its foot slides away at \`${v}\` m/s. How fast is the top sliding down when the foot is \`${x}\` m from the wall?`],
      unit: 'mps', answer: (x * v) / y, wrong: [[(y * v) / x, 'inverse'], [v, 'rate-missing'], [(x * v) / l, 'arithmetic'], [x / y, 'rate-missing']],
      solution: [same(`\`x² + y² = ${l * l}\``), same('`x·x′ + y·y′ = 0`'), [`\`y = ${y}\` والسرعة \`= ${x}×${v}/${y} = ${f((x * v) / y)}\` م/ث`, `\`y = ${y}\`, speed \`= ${x}×${v}/${y} = ${f((x * v) / y)}\` m/s`]],
      essay: [num(['ارتفاع الطرف العلوي بالمتر (اكتب الرقم فقط)', 'Height of the top in metres (number only)'], '', y), law(RULE, [same('`2x·x′ + 2y·y′ = 0`'), same('`2x + 2y = 0`'), same(`\`2x·x′ + 2y·y′ = ${l * l}\``)], x), num(['مقدار سرعة الطرف العلوي', 'Speed of the top'], 'mps', (x * v) / y, 2, ([h]) => (x * v) / h)],
    };
  }),
  numeric('disc-rate', 'derivative-apps', 0, (r) => {
    const R = r.pick([5, 10, 20]); const v = r.pick([0.1, 0.2, 0.5]);
    return {
      stem: [`صفيحة دائرية تتمدد بالحرارة فيزداد نصف قطرها بمعدل \`${v}\` سم/ث. ما معدل زيادة مساحتها عندما يكون نصف القطر \`${R}\` سم؟ (الإجابة بدلالة \`π\`)`, `A disc expands so its radius grows at \`${v}\` cm/s. How fast is its area growing when the radius is \`${R}\` cm? (In terms of \`π\`)`],
      unit: 'pi', answer: 2 * R * v, wrong: [[2 * R, 'rate-missing'], [R * R * v, 'power-rule'], [R * v, 'power-rule']],
      solution: [same('`dA/dt = 2πr·(dr/dt)`'), [`\`= 2π×${R}×${v} = ${f(2 * R * v)}π\` سم²/ث`, `\`= 2π×${R}×${v} = ${f(2 * R * v)}π\` cm²/s`]],
    };
  }),
  numeric('definite', 'integral', -0.1, (r) => {
    const a = r.pick([1, 2, 3]); const b = r.pick([1, 2]); const n = r.pick([2, 3]); const top = (a + b) ** (n + 1) - b ** (n + 1); const ans = top / (a * (n + 1));
    return {
      stem: [`احسب \`∫(${a === 1 ? '' : a}x + ${b})${sup(n)} dx\` من \`0\` إلى \`1\`.`, `Evaluate \`∫(${a === 1 ? '' : a}x + ${b})${sup(n)} dx\` from \`0\` to \`1\`.`],
      unit: '', answer: ans, wrong: [[top / (n + 1), 'chain-int'], [top / a, 'int-power'], [n * a * ((a + b) ** (n - 1) - b ** (n - 1)), 'int-power'], [top, 'int-power']],
      solution: [same(`\`[(${a === 1 ? '' : a}x + ${b})${sup(n + 1)}/${a * (n + 1)}]\``), same(`\`= (${(a + b) ** (n + 1)} − ${b ** (n + 1)})/${a * (n + 1)} = ${f(ans)}\``)],
      essay: [num(['المقسوم عليه `a(n+1)`', 'The divisor `a(n+1)`'], '', a * (n + 1)), num(['الفرق بين التعويضين قبل القسمة', 'Difference of the two substitutions before dividing'], '', top), num(['قيمة التكامل', 'Value of the integral'], '', ans, 1, ([d, t]) => t / d)],
    };
  }),
  numeric('area-between', 'integral', 0.6, (r) => {
    const k = r.pick([2, 3, 4, 6]);
    return {
      stem: [`أوجد المساحة المحصورة بين \`y = x²\` و\`y = ${k}x\`.`, `Find the area enclosed by \`y = x²\` and \`y = ${k}x\`.`],
      unit: 'u2', answer: k ** 3 / 6, wrong: [[k ** 3 / 2, 'int-power'], [k ** 3 / 3, 'int-power'], [(5 * k ** 3) / 6, 'sign']],
      solution: [[`التقاطع عند \`x = 0\` و\`x = ${k}\``, `They meet at \`x = 0\` and \`x = ${k}\``], same(`\`∫(${k}x − x²)dx = ${f(k ** 3 / 2)} − ${f(k ** 3 / 3)} = ${f(k ** 3 / 6)}\``)],
      essay: [num(['نقطة التقاطع غير الصفرية', 'The non-zero intersection'], '', k), num([`قيمة \`∫${k}x dx\``, `Value of \`∫${k}x dx\``], '', k ** 3 / 2, 1, ([b]) => (k * b * b) / 2), num(['قيمة `∫x² dx`', 'Value of `∫x² dx`'], '', k ** 3 / 3, 1, ([b]) => b ** 3 / 3), num(['المساحة', 'Area'], 'u2', k ** 3 / 6, 1, ([, p, q]) => p - q)],
    };
  }),
  numeric('revolution', 'integral', 0.7, (r) => {
    const k = r.pick([2, 3, 4]); const h = r.pick([2, 3, 4]);
    return {
      stem: [`دارت المنطقة تحت \`y = √(${k}x)\` من \`x = 0\` إلى \`x = ${h}\` دورة كاملة حول محور السينات. ما الحجم الناتج؟ (بدلالة \`π\`)`, `The region under \`y = √(${k}x)\` from \`x = 0\` to \`x = ${h}\` is rotated fully about the x-axis. What volume results? (In terms of \`π\`)`],
      unit: 'pi', answer: (k * h * h) / 2, wrong: [[(2 / 3) * Math.sqrt(k) * h ** 1.5, 'volume-square'], [k * h * h, 'int-power'], [(k * k * h ** 3) / 3, 'square']],
      solution: [same(`\`V = π∫${k}x dx\``), same(`\`= π×${k}×${h}²/2 = ${f((k * h * h) / 2)}π\``)],
    };
  }),
  choice('integral-idea', 'integral', -0.3, [
    { stem: ['ناتج `∫e²ˣ dx` هو:', '`∫e²ˣ dx` equals:'], answer: same('`½e²ˣ + c`'), wrong: [[same('`2e²ˣ + c`'), 'chain-int'], [same('`e²ˣ + c`'), 'chain-int'], [same('`e²ˣ⁺¹/(2x+1) + c`'), 'int-power']], why: ['نقسم على معامل `x` في الأس: مشتقة `½e²ˣ` هي `e²ˣ`.', 'Divide by the coefficient of `x`: the derivative of `½e²ˣ` is `e²ˣ`.'] },
    { stem: ['ناتج `∫(1/x) dx` هو (`x ≠ 0`):', '`∫(1/x) dx` equals (`x ≠ 0`):'], answer: same('`ln|x| + c`'), wrong: [[same('`x⁰/0 + c`'), 'int-power'], [same('`−1/x² + c`'), 'int-power'], [same('`1 + c`'), 'int-power']], why: ['قاعدة القوى لا تصلح عند `n = −1`؛ الناتج لوغاريتم طبيعي.', 'The power rule fails at `n = −1`; the result is the natural logarithm.'] },
    { stem: ['ناتج `∫cos3x dx` هو:', '`∫cos3x dx` equals:'], answer: same('`⅓sin3x + c`'), wrong: [[same('`3sin3x + c`'), 'chain-int'], [same('`−⅓sin3x + c`'), 'sign'], [same('`sin3x + c`'), 'chain-int']], why: ['اشتق للتأكد: مشتقة `⅓sin3x` هي `cos3x`.', 'Check by differentiating: the derivative of `⅓sin3x` is `cos3x`.'] },
  ]),
];
