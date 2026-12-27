import { choice, law, num, numeric, type Pair } from '../build';
import { fmt } from '../format';

const f = fmt;
const LAW: Pair = ['اختر القانون المناسب', 'Choose the right law'];

export const physics = [
  numeric('ohm-stretch', 'ohm', -0.6, (r) => {
    const R = r.pick([2, 3, 4, 5, 6, 8, 10]); const n = r.pick([2, 3, 4]);
    return {
      stem: [`سلك منتظم مقاومته \`${R}\` أوم سُحب حتى أصبح طوله ${n} أمثال طوله الأصلي. كم تصبح مقاومته؟`, `A uniform wire of resistance \`${R}\` Ω is drawn until its length is ${n} times the original. What is its new resistance?`],
      unit: 'ohm', answer: n * n * R, wrong: [[n * R, 'stretch-area'], [R / n, 'inverse'], [R, 'stretch-area']],
      solution: [[`الحجم ثابت: الطول ×${n} فالمساحة ÷${n}`, `Volume is constant: length ×${n}, so area ÷${n}`], [`\`R' = ${n}² × ${R} = ${n * n * R}\` أوم`, `\`R' = ${n}² × ${R} = ${n * n * R}\` Ω`]],
    };
  }),
  numeric('ohm-power', 'ohm', -1, (r) => {
    const I = r.int(2, 6); const R = r.pick([4, 5, 8, 10, 12, 20]); const V = I * R;
    return {
      stem: [`وُصل مصباح مقاومته \`${R}\` أوم بمصدر فرق جهده \`${V}\` فولت. احسب القدرة المستهلكة.`, `A \`${R}\` Ω lamp is connected across \`${V}\` V. Find the power it uses.`],
      unit: 'W', answer: (V * V) / R, wrong: [[V / R, 'power-current'], [V * R, 'inverse'], [(V * V) / (2 * R), 'arithmetic']],
      solution: [[`\`P = V²/R = ${V}²/${R} = ${f((V * V) / R)}\` وات`, `\`P = V²/R = ${V}²/${R} = ${f((V * V) / R)}\` W`]],
      essay: [law(LAW, [['`I = V/R` ثم `P = VI`', '`I = V/R`, then `P = VI`'], ['`I = VR` ثم `P = VI`', '`I = VR`, then `P = VI`'], ['`I = V/R` ثم `P = V/I`', '`I = V/R`, then `P = V/I`']], I), num(['شدة التيار `I`', 'Current `I`'], 'A', I), num(['القدرة `P`', 'Power `P`'], 'W', V * I, 1, ([i]) => V * i)],
    };
  }),
  numeric('circuit-current', 'circuits', 0.3, (r) => {
    const [a, b, p] = r.pick([[6, 3, 2], [12, 4, 3], [20, 5, 4], [10, 10, 5], [12, 6, 4], [8, 8, 4]] as const);
    const s = r.int(1, 6); const ri = r.pick([1, 2]); const I = r.pick([0.5, 1, 1.5, 2, 3]); const E = I * (s + p + ri);
    return {
      stem: [`مقاومتان \`${a}\` و\`${b}\` أوم على التوازي، ومعهما على التوالي مقاومة \`${s}\` أوم، والمصدر قوته الدافعة \`${f(E)}\` فولت ومقاومته الداخلية \`${ri}\` أوم. احسب شدة التيار الكلي.`, `Resistors of \`${a}\` Ω and \`${b}\` Ω in parallel are in series with \`${s}\` Ω and a cell of emf \`${f(E)}\` V and internal resistance \`${ri}\` Ω. Find the total current.`],
      unit: 'A', answer: I, wrong: [[E / (s + p), 'ignore-r'], [E / (a + b + s + ri), 'parallel-series'], [E / (1 / a + 1 / b + s + ri), 'forgot-invert']],
      solution: [[`التوازي: \`(${a}×${b})/(${a}+${b}) = ${p}\` أوم`, `Parallel pair: \`(${a}×${b})/(${a}+${b}) = ${p}\` Ω`], [`الكلية: \`${p} + ${s} + ${ri} = ${p + s + ri}\` أوم`, `Total: \`${p} + ${s} + ${ri} = ${p + s + ri}\` Ω`], [`\`I = ${f(E)}/${p + s + ri} = ${f(I)}\` أمبير`, `\`I = ${f(E)}/${p + s + ri} = ${f(I)}\` A`]],
      essay: [num(['المقاومة المكافئة للتوازي', 'Equivalent of the parallel pair'], 'ohm', p), num(['المقاومة الكلية للدائرة شاملة الداخلية', 'Total resistance including internal'], 'ohm', p + s + ri, 1, ([x]) => x + s + ri), num(['شدة التيار الكلي `I`', 'Total current `I`'], 'A', I, 1, ([, total]) => E / total), num(['فرق الجهد بين قطبي المصدر', 'Terminal voltage'], 'V', E - I * ri, 1, ([, , i]) => E - i * ri)],
    };
  }),
  numeric('circuit-terminal', 'circuits', -0.4, (r) => {
    const E = r.pick([6, 9, 12, 24]); const ri = r.pick([0.5, 1, 1.5]); const I = r.pick([1, 2, 3]);
    return {
      stem: [`بطارية قوتها الدافعة \`${E}\` فولت ومقاومتها الداخلية \`${ri}\` أوم يمر بها تيار \`${I}\` أمبير. ما فرق الجهد بين قطبيها أثناء مرور التيار؟`, `A battery of emf \`${E}\` V and internal resistance \`${ri}\` Ω delivers \`${I}\` A. What is its terminal voltage?`],
      unit: 'V', answer: E - I * ri, wrong: [[E + I * ri, 'sign'], [E, 'ignore-r'], [E - ri, 'arithmetic']],
      solution: [[`\`V = E − Ir = ${E} − ${I}×${ri} = ${f(E - I * ri)}\` فولت`, `\`V = E − Ir = ${E} − ${I}×${ri} = ${f(E - I * ri)}\` V`]],
    };
  }),
  numeric('kirchhoff-loop', 'kirchhoff', 0.6, (r) => {
    const I = r.pick([0.5, 1, 2]); const r1 = 1; const r2 = 1; const R = r.pick([2, 3, 4, 6, 8]); const e2 = r.pick([2, 3, 4, 6]); const e1 = e2 + I * (R + r1 + r2);
    return {
      stem: [`عمودان \`${f(e1)}\` فولت و\`${e2}\` فولت متصلان متعاكسين في مسار مغلق واحد مع مقاومة \`${R}\` أوم، والمقاومة الداخلية لكل عمود \`1\` أوم. احسب شدة التيار.`, `Two cells of \`${f(e1)}\` V and \`${e2}\` V oppose each other in one loop with \`${R}\` Ω. Each cell has internal resistance \`1\` Ω. Find the current.`],
      unit: 'A', answer: I, wrong: [[(e1 + e2) / (R + 2), 'polarity'], [(e1 - e2) / R, 'ignore-r'], [e1 / (R + 2), 'polarity']],
      solution: [[`\`ΣE = ${f(e1)} − ${e2} = ${f(e1 - e2)}\` فولت`, `\`ΣE = ${f(e1)} − ${e2} = ${f(e1 - e2)}\` V`], [`\`I = ${f(e1 - e2)}/(${R}+1+1) = ${f(I)}\` أمبير`, `\`I = ${f(e1 - e2)}/(${R}+1+1) = ${f(I)}\` A`]],
      essay: [law(LAW, [['`ΣE = ΣIR` في المسار المغلق', '`ΣE = ΣIR` around the loop'], ['`ΣI = 0` عند العقدة فقط', 'Only `ΣI = 0` at a junction'], ['`E = I/R`', '`E = I/R`']], R), num(['محصلة القوى الدافعة', 'Net emf'], 'V', e1 - e2), num(['شدة التيار', 'Current'], 'A', I, 2, ([e]) => e / (R + 2))],
    };
  }),
  choice('kirchhoff-meaning', 'kirchhoff', -0.5, [
    { stem: ['قانون كيرشوف الأول عند العقدة تعبير عن:', 'Kirchhoff’s first law at a junction expresses:'], answer: ['حفظ الشحنة', 'Conservation of charge'], wrong: [[['حفظ الطاقة', 'Conservation of energy'], 'conservation'], [['حفظ كمية التحرك', 'Conservation of momentum'], 'conservation'], [['قانون أوم للدائرة المغلقة', 'Ohm’s law for a closed circuit'], 'conservation']], why: ['ما يدخل العقدة من شحنة في الثانية يساوي ما يخرج منها.', 'The charge entering a junction each second equals the charge leaving it.'] },
    { stem: ['قانون كيرشوف الثاني في المسار المغلق تعبير عن:', 'Kirchhoff’s second law around a closed loop expresses:'], answer: ['حفظ الطاقة', 'Conservation of energy'], wrong: [[['حفظ الشحنة', 'Conservation of charge'], 'conservation'], [['حفظ الكتلة', 'Conservation of mass'], 'conservation'], [['ثبوت شدة التيار في كل الفروع', 'Equal current in every branch'], 'conservation']], why: ['الطاقة التي تعطيها المصادر لوحدة الشحنة تساوي المستهلكة في المسار.', 'The energy sources give each unit of charge equals the energy used around the loop.'] },
  ]),
  numeric('wire-field', 'magnetism', -0.2, (r) => {
    const I = r.pick([2, 4, 5, 8, 10, 20]); const d = r.pick([2, 4, 5, 10]); const B = (2e-7 * I) / (d / 100);
    return {
      stem: [`احسب كثافة الفيض على بُعد \`${d}\` سم من سلك مستقيم طويل يمر به تيار \`${I}\` أمبير. (\`μ = 4π×10⁻⁷\`)`, `Find the flux density \`${d}\` cm from a long straight wire carrying \`${I}\` A. (\`μ = 4π×10⁻⁷\`)`],
      unit: 'T', answer: B, wrong: [[(2e-7 * I) / d, 'unit'], [(2e-7 * I) / (d / 100) ** 2, 'inverse-square'], [(4 * Math.PI * 1e-7 * I) / (2 * (d / 100)), 'mixed-field-law']],
      solution: [[`\`d = ${d / 100}\` م`, `\`d = ${d / 100}\` m`], [`\`B = 2×10⁻⁷ × ${I}/${d / 100} = ${f(B)}\` تسلا`, `\`B = 2×10⁻⁷ × ${I}/${d / 100} = ${f(B)}\` T`]],
    };
  }),
  numeric('wire-force', 'magnetism', 0, (r) => {
    const B = r.pick([0.2, 0.3, 0.4, 0.5]); const I = r.pick([2, 4, 5, 10]); const L = r.pick([20, 40, 50]); const F = B * I * (L / 100) * 0.5;
    return {
      stem: [`سلك طوله \`${L}\` سم يمر به تيار \`${I}\` أمبير، موضوع في مجال كثافة فيضه \`${B}\` تسلا بحيث يصنع زاوية \`30°\` مع المجال. احسب القوة المؤثرة عليه.`, `A \`${L}\` cm wire carrying \`${I}\` A lies at \`30°\` to a \`${B}\` T field. Find the force on it.`],
      unit: 'N', answer: F, wrong: [[2 * F, 'ignore-angle'], [F * Math.sqrt(3), 'sin-cos'], [F * 100, 'unit']],
      solution: [[`\`F = BIL sinθ = ${B}×${I}×${L / 100}×0.5 = ${f(F)}\` نيوتن`, `\`F = BIL sinθ = ${B}×${I}×${L / 100}×0.5 = ${f(F)}\` N`]],
      essay: [law(LAW, [['`F = BIL sinθ`', '`F = BIL sinθ`'], ['`F = BIL cosθ`', '`F = BIL cosθ`'], ['`F = BI/L`', '`F = BI/L`']], I), num(['طول السلك بالمتر (اكتب الرقم فقط)', 'Wire length in metres (number only)'], '', L / 100), num(['القوة `F`', 'Force `F`'], 'N', F, 2, ([l]) => B * I * l * 0.5)],
    };
  }),
  numeric('meter-shunt', 'meters', 0.7, (r) => {
    const Rg = r.pick([18, 36, 45, 54, 90]); const Ig = r.pick([0.01, 0.02, 0.05, 0.1]); const k = r.pick([10, 5, 4]); const I = Ig * k; const Rs = (Ig * Rg) / (I - Ig);
    return {
      stem: [`جلفانومتر مقاومة ملفه \`${Rg}\` أوم وأقصى تيار يتحمله \`${f(Ig * 1000)}\` مللي أمبير. احسب مقاومة مجزئ التيار اللازم ليقيس حتى \`${f(I * 1000)}\` مللي أمبير.`, `A galvanometer has a \`${Rg}\` Ω coil and full-scale current \`${f(Ig * 1000)}\` mA. Find the shunt needed to read up to \`${f(I * 1000)}\` mA.`],
      unit: 'ohm', answer: Rs, wrong: [[(Ig * Rg) / I, 'shunt-total'], [((I - Ig) * Rg) / Ig, 'inverse'], [(Ig * Rg) / (I + Ig), 'sign']],
      solution: [[`\`Is = I − Ig = ${f((I - Ig) * 1000)}\` مللي أمبير`, `\`Is = I − Ig = ${f((I - Ig) * 1000)}\` mA`], [`\`Rs = IgRg/(I − Ig) = ${f(Rs)}\` أوم`, `\`Rs = IgRg/(I − Ig) = ${f(Rs)}\` Ω`]],
      essay: [num(['فرق الجهد بين طرفي الملف `IgRg`', 'Voltage across the coil `IgRg`'], 'V', Ig * Rg), num(['تيار المجزئ `Is`', 'Shunt current `Is`'], 'A', I - Ig), num(['مقاومة المجزئ `Rs`', 'Shunt resistance `Rs`'], 'ohm', Rs, 2, ([v, i]) => v / i)],
    };
  }),
  numeric('meter-multiplier', 'meters', 0.4, (r) => {
    const Rg = r.pick([20, 40, 50, 100]); const Ig = r.pick([0.01, 0.02, 0.05]); const total = r.pick([200, 400, 500, 1000]); const V = Ig * total;
    return {
      stem: [`جلفانومتر مقاومته \`${Rg}\` أوم وتيار أقصى انحراف \`${f(Ig * 1000)}\` مللي أمبير. ما مقاومة مضاعف الجهد لتحويله إلى فولتميتر يقيس حتى \`${f(V)}\` فولت؟`, `A \`${Rg}\` Ω galvanometer deflects fully at \`${f(Ig * 1000)}\` mA. What multiplier turns it into a voltmeter reading up to \`${f(V)}\` V?`],
      unit: 'ohm', answer: total - Rg, wrong: [[total, 'forgot-coil'], [total + Rg, 'sign'], [(Ig * Rg) / V, 'inverse']],
      solution: [[`\`V/Ig = ${total}\` أوم`, `\`V/Ig = ${total}\` Ω`], [`\`Rm = ${total} − ${Rg} = ${total - Rg}\` أوم`, `\`Rm = ${total} − ${Rg} = ${total - Rg}\` Ω`]],
      essay: [num(['المقاومة الكلية للفولتميتر `V/Ig`', 'Total voltmeter resistance `V/Ig`'], 'ohm', total), num(['مقاومة المضاعف `Rm`', 'Multiplier `Rm`'], 'ohm', total - Rg, 2, ([t]) => t - Rg)],
    };
  }),
  numeric('induced-flip', 'induction', 0.6, (r) => {
    const N = r.pick([50, 100, 200]); const A = r.pick([20, 40, 50]); const B = r.pick([0.2, 0.4, 0.5]); const t = r.pick([0.1, 0.2, 0.5]); const phi = B * A * 1e-4; const e = (2 * N * phi) / t;
    return {
      stem: [`ملف عدد لفاته \`${N}\` ومساحة وجهه \`${A}\` سم² عمودي على مجال كثافة فيضه \`${B}\` تسلا. قُلب الملف (دار \`180°\`) خلال \`${t}\` ث. احسب متوسط القوة الدافعة المستحثة.`, `A coil of \`${N}\` turns and area \`${A}\` cm² is perpendicular to a \`${B}\` T field. It is flipped through \`180°\` in \`${t}\` s. Find the average induced emf.`],
      unit: 'V', answer: e, wrong: [[e / 2, 'flux-reversal'], [e / N, 'ignore-turns'], [e * 100, 'unit']],
      solution: [[`\`Φ = BA = ${f(phi)}\` وبر`, `\`Φ = BA = ${f(phi)}\` Wb`], [`\`ΔΦ = 2Φ = ${f(2 * phi)}\` وبر`, `\`ΔΦ = 2Φ = ${f(2 * phi)}\` Wb`], [`\`emf = NΔΦ/Δt = ${f(e)}\` فولت`, `\`emf = NΔΦ/Δt = ${f(e)}\` V`]],
      essay: [num(['الفيض المغناطيسي `Φ`', 'Flux `Φ`'], 'Wb', phi), num(['مقدار التغير في الفيض `ΔΦ`', 'Size of the flux change `ΔΦ`'], 'Wb', 2 * phi, 1, ([x]) => 2 * x), num(['مقدار متوسط القوة الدافعة', 'Size of the average emf'], 'V', e, 2, ([, d]) => (N * d) / t)],
    };
  }),
  numeric('transformer', 'induction', 0.2, (r) => {
    const Vs = r.pick([10, 20, 22]); const Ip = r.pick([0.5, 1, 2]); const eta = r.pick([0.8, 0.9]); const Is = (eta * 220 * Ip) / Vs;
    return {
      stem: [`محول كفاءته \`${eta * 100}%\` يعمل على \`220\` فولت ويسحب \`${Ip}\` أمبير، ويعطي \`${Vs}\` فولت. احسب شدة تيار الملف الثانوي.`, `A transformer of \`${eta * 100}%\` efficiency draws \`${Ip}\` A at \`220\` V and delivers \`${Vs}\` V. Find the secondary current.`],
      unit: 'A', answer: Is, wrong: [[Is / eta, 'efficiency'], [(Vs * Ip) / 220, 'inverse'], [Is / (eta * eta), 'efficiency']],
      solution: [[`\`η = VsIs/(VpIp)\``, `\`η = VsIs/(VpIp)\``], [`\`Is = ${eta}×220×${Ip}/${Vs} = ${f(Is)}\` أمبير`, `\`Is = ${eta}×220×${Ip}/${Vs} = ${f(Is)}\` A`]],
      essay: [num(['القدرة الداخلة للابتدائي', 'Primary input power'], 'W', 220 * Ip), num(['القدرة الخارجة من الثانوي', 'Secondary output power'], 'W', eta * 220 * Ip, 1, ([p]) => eta * p), num(['تيار الثانوي', 'Secondary current'], 'A', Is, 1, ([, p]) => p / Vs)],
    };
  }),
  numeric('generator', 'induction', 0.8, (r) => {
    const Em = r.pick([100, 200, 220, 300, 400]);
    return {
      stem: [`مولد تيار متردد قوته الدافعة العظمى \`${Em}\` فولت. ما القوة الدافعة اللحظية عندما يصنع مستوى الملف زاوية \`60°\` مع خطوط الفيض؟`, `An AC generator has peak emf \`${Em}\` V. What is the instantaneous emf when the plane of the coil makes \`60°\` with the field lines?`],
      unit: 'V', answer: Em * 0.5, wrong: [[Em * Math.sin(Math.PI / 3), 'sin-cos'], [Em / Math.SQRT2, 'square'], [Em, 'ignore-angle']],
      solution: [['الزاوية المستخدمة هي بين العمودي على الملف والفيض: `90° − 60° = 30°`', 'The angle that matters is between the coil’s normal and the field: `90° − 60° = 30°`'], [`\`emf = ${Em} × sin30° = ${f(Em / 2)}\` فولت`, `\`emf = ${Em} × sin30° = ${f(Em / 2)}\` V`]],
    };
  }),
  numeric('ac-impedance', 'ac', 0.6, (r) => {
    const [R, x, Z] = r.pick([[3, 4, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [30, 40, 50], [40, 30, 50]] as const);
    const Xc = r.pick([2, 5, 10, 20]); const Xl = Xc + x; const I = r.pick([1, 2, 4]); const V = I * Z;
    return {
      stem: [`دائرة تيار متردد على التوالي: \`R = ${R}\` أوم، \`XL = ${Xl}\` أوم، \`XC = ${Xc}\` أوم، والمصدر \`${V}\` فولت. احسب المعاوقة الكلية.`, `A series AC circuit has \`R = ${R}\` Ω, \`XL = ${Xl}\` Ω, \`XC = ${Xc}\` Ω and a \`${V}\` V source. Find the impedance.`],
      unit: 'ohm', answer: Z, wrong: [[R + x, 'scalar-add'], [Math.hypot(R, Xl + Xc), 'reactance-sum'], [R + Xl + Xc, 'scalar-add']],
      solution: [[`\`XL − XC = ${x}\` أوم`, `\`XL − XC = ${x}\` Ω`], [`\`Z = √(${R}² + ${x}²) = ${Z}\` أوم`, `\`Z = √(${R}² + ${x}²) = ${Z}\` Ω`]],
      essay: [num(['محصلة المفاعلة `XL − XC`', 'Net reactance `XL − XC`'], 'ohm', x), num(['المعاوقة `Z`', 'Impedance `Z`'], 'ohm', Z, 1, ([d]) => Math.hypot(R, d)), num(['شدة التيار الفعالة', 'Effective current'], 'A', I, 1, ([, z]) => V / z), num(['ظل زاوية الطور `tanθ` (اكتب الرقم فقط)', 'Phase tangent `tanθ` (number only)'], '', x / R, 1, ([d]) => d / R)],
    };
  }),
  numeric('ac-resonance', 'ac', 0.9, (r) => {
    const n = r.pick([2, 3, 4]); const C = r.pick([36, 72, 144]) as number;
    return {
      stem: [`دائرة رنين سعة مكثفها \`${C}\` ميكروفاراد. ما السعة اللازمة مع نفس الملف ليصبح تردد الرنين ${n} أمثال قيمته؟`, `A resonant circuit uses a \`${C}\` μF capacitor. With the same coil, what capacitance raises the resonant frequency to ${n} times its value?`],
      unit: 'uF', answer: C / (n * n), wrong: [[C / n, 'square'], [C * n * n, 'inverse'], [C * n, 'inverse']],
      solution: [['`f = 1/(2π√(LC))` فالتردد يتناسب عكسيًا مع `√C`', '`f = 1/(2π√(LC))`, so frequency varies as `1/√C`'], [`\`C' = ${C}/${n}² = ${f(C / (n * n))}\` ميكروفاراد`, `\`C' = ${C}/${n}² = ${f(C / (n * n))}\` μF`]],
    };
  }),
  choice('ac-frequency', 'ac', 0, [
    { stem: ['ملف حث نقي موصل بمصدر متردد ثابت الجهد. إذا تضاعف التردد فإن شدة التيار:', 'A pure inductor is connected to a fixed-voltage AC source. If the frequency doubles, the current:'], answer: ['تقل إلى النصف', 'Halves'], wrong: [[['تتضاعف', 'Doubles'], 'inverse'], [['تقل إلى الربع', 'Falls to a quarter'], 'square'], [['لا تتغير', 'Stays the same'], 'inverse']], why: ['`XL = 2πfL` تتضاعف، و`I = V/XL` فتقل للنصف.', '`XL = 2πfL` doubles, and `I = V/XL` halves.'] },
    { stem: ['مكثف موصل بمصدر متردد ثابت الجهد. إذا تضاعف التردد فإن شدة التيار:', 'A capacitor is connected to a fixed-voltage AC source. If the frequency doubles, the current:'], answer: ['تتضاعف', 'Doubles'], wrong: [[['تقل إلى النصف', 'Halves'], 'inverse'], [['تزيد أربع مرات', 'Rises four times'], 'square'], [['تصبح صفرًا', 'Becomes zero'], 'inverse']], why: ['`XC = 1/(2πfC)` تقل للنصف، فيتضاعف التيار.', '`XC = 1/(2πfC)` halves, so the current doubles.'] },
  ]),
  numeric('photoelectric', 'quantum', 0.1, (r) => {
    const W = r.pick([2, 2.2, 2.5, 3]); const K = r.pick([0.5, 1, 1.5, 2]); const E = W + K;
    return {
      stem: [`سقط فوتون طاقته \`${f(E)}\` إلكترون فولت على سطح دالة الشغل له \`${W}\` إلكترون فولت. ما أقصى طاقة حركة للإلكترون المنبعث بالجول؟ (\`e = 1.6×10⁻¹⁹\`)`, `A \`${f(E)}\` eV photon strikes a surface of work function \`${W}\` eV. What is the electron’s maximum kinetic energy in joules? (\`e = 1.6×10⁻¹⁹\`)`],
      unit: 'J', answer: K * 1.6e-19, wrong: [[E * 1.6e-19, 'ignore-work'], [(E + W) * 1.6e-19, 'sign'], [K, 'ev-joule']],
      solution: [[`\`KE = ${f(E)} − ${W} = ${f(K)}\` إلكترون فولت`, `\`KE = ${f(E)} − ${W} = ${f(K)}\` eV`], [`\`${f(K)} × 1.6×10⁻¹⁹ = ${f(K * 1.6e-19)}\` جول`, `\`${f(K)} × 1.6×10⁻¹⁹ = ${f(K * 1.6e-19)}\` J`]],
      essay: [law(LAW, [['`KE = hν − Ew`', '`KE = hν − Ew`'], ['`KE = hν + Ew`', '`KE = hν + Ew`'], ['`KE = Ew − hν`', '`KE = Ew − hν`']], Math.round(E * 10)), num(['طاقة الحركة بالإلكترون فولت', 'Kinetic energy in eV'], 'eV', K), num(['طاقة الحركة بالجول', 'Kinetic energy in joules'], 'J', K * 1.6e-19, 1, ([k]) => k * 1.6e-19)],
    };
  }),
  choice('photo-intensity', 'quantum', -0.3, [
    { stem: ['في الخلية الكهروضوئية، زادت شدة الضوء مع ثبات تردده (أكبر من الحرج). ما الذي يزيد؟', 'In a photocell, light intensity rises while its frequency (above threshold) stays fixed. What increases?'], answer: ['عدد الإلكترونات المنبعثة في الثانية', 'The number of electrons emitted per second'], wrong: [[['أقصى طاقة حركة للإلكترونات', 'The electrons’ maximum kinetic energy'], 'intensity-energy'], [['دالة الشغل للسطح', 'The work function'], 'intensity-energy'], [['التردد الحرج', 'The threshold frequency'], 'intensity-energy']], why: ['كل فوتون يحرر إلكترونًا واحدًا؛ فوتونات أكثر تعني إلكترونات أكثر بنفس الطاقة.', 'Each photon frees one electron; more photons mean more electrons of the same energy.'] },
    { stem: ['ضوء تردده أقل من التردد الحرج سقط على سطح معدن بشدة عالية جدًا لمدة طويلة. النتيجة:', 'Very intense light below the threshold frequency shines on a metal for a long time. The result:'], answer: ['لا تنبعث إلكترونات', 'No electrons are emitted'], wrong: [[['تنبعث بعد فترة كافية', 'They are emitted after enough time'], 'intensity-energy'], [['تنبعث بطاقة حركة صغيرة', 'They are emitted with little kinetic energy'], 'ignore-work'], [['تنبعث بعدد كبير فورًا', 'Many are emitted at once'], 'intensity-energy']], why: ['طاقة الفوتون الواحد أقل من دالة الشغل، ولا تتراكم الطاقة من فوتونات متتالية.', 'One photon carries less than the work function, and energy does not build up across photons.'] },
  ]),
  choice('de-broglie', 'quantum', 0.8, (r) => {
    const n = r.pick([2, 3, 4]);
    return {
      stem: [`إذا زاد فرق الجهد المعجّل لإلكترون في أنبوبة أشعة الكاثود إلى \`${n * n}\` أمثاله، فإن طول موجة دي برولي المصاحبة:`, `The accelerating voltage of an electron rises to \`${n * n}\` times its value. Its de Broglie wavelength:`],
      answer: [`يقل إلى \`1/${n}\` من قيمته`, `Falls to \`1/${n}\` of its value`],
      wrong: [[[`يقل إلى \`1/${n * n}\` من قيمته`, `Falls to \`1/${n * n}\` of its value`], 'square'], [[`يزيد إلى \`${n}\` أمثال قيمته`, `Rises to \`${n}\` times its value`], 'inverse'], [['لا يتغير', 'Does not change'], 'inverse']],
      why: [`\`eV = ½mv²\` فالسرعة تتناسب مع \`√V\` وتزيد \`${n}\` مرات، و\`λ = h/mv\` فيقل بنفس النسبة.`, `\`eV = ½mv²\`, so speed varies as \`√V\` and rises \`${n}\` times; \`λ = h/mv\` falls by the same factor.`],
    };
  }),
  numeric('hydrogen-line', 'atom', 0.3, (r) => {
    const lo = r.pick([1, 2]); const hi = lo + r.int(1, 3); const e = 13.6 * (1 / lo ** 2 - 1 / hi ** 2);
    return {
      stem: [`انتقل إلكترون ذرة الهيدروجين من المستوى \`n = ${hi}\` إلى \`n = ${lo}\`. احسب طاقة الفوتون المنبعث.`, `A hydrogen electron drops from \`n = ${hi}\` to \`n = ${lo}\`. Find the emitted photon’s energy.`],
      unit: 'eV', answer: e, wrong: [[13.6 * (1 / lo - 1 / hi), 'level-square'], [13.6 * (1 / lo ** 2 + 1 / hi ** 2), 'level-sum'], [13.6 / hi ** 2, 'level-sum']],
      solution: [[`\`E${hi} = ${f(-13.6 / hi ** 2)}\` و\`E${lo} = ${f(-13.6 / lo ** 2)}\` إلكترون فولت`, `\`E${hi} = ${f(-13.6 / hi ** 2)}\` and \`E${lo} = ${f(-13.6 / lo ** 2)}\` eV`], [`\`ΔE = ${f(e)}\` إلكترون فولت`, `\`ΔE = ${f(e)}\` eV`]],
      essay: [num([`طاقة المستوى \`n = ${hi}\` (بالإشارة)`, `Energy of level \`n = ${hi}\` (with sign)`], 'eV', -13.6 / hi ** 2), num([`طاقة المستوى \`n = ${lo}\` (بالإشارة)`, `Energy of level \`n = ${lo}\` (with sign)`], 'eV', -13.6 / lo ** 2), num(['طاقة الفوتون', 'Photon energy'], 'eV', e, 2, ([a, b]) => a - b)],
    };
  }),
  choice('xray', 'atom', 0.2, [
    { stem: ['في أنبوبة كولدج، زاد فرق الجهد بين الفتيلة والهدف مع ثبات مادة الهدف. ماذا يحدث؟', 'In a Coolidge tube the voltage rises while the target material stays the same. What happens?'], answer: ['يقل أقصر طول موجي ولا تتغير أطوال الخطوط المميزة', 'The shortest wavelength falls; the characteristic lines keep their wavelengths'], wrong: [[['يقل أقصر طول موجي وتقل أطوال الخطوط المميزة', 'Both the shortest wavelength and the characteristic wavelengths fall'], 'xray-source'], [['يزيد أقصر طول موجي', 'The shortest wavelength rises'], 'inverse'], [['تتغير أطوال الخطوط المميزة فقط', 'Only the characteristic wavelengths change'], 'xray-source']], why: ['`λmin = hc/eV` تعتمد على الجهد، والخطوط المميزة تعتمد على مستويات ذرات الهدف.', '`λmin = hc/eV` depends on voltage; the characteristic lines depend on the target atom’s levels.'] },
    { stem: ['لتغيير الطول الموجي للخطوط المميزة في طيف الأشعة السينية يجب تغيير:', 'To change the wavelengths of the characteristic X-ray lines, change:'], answer: ['مادة الهدف', 'The target material'], wrong: [[['فرق الجهد بين الفتيلة والهدف', 'The tube voltage'], 'xray-source'], [['شدة تيار الفتيلة', 'The filament current'], 'xray-source'], [['المسافة بين الفتيلة والهدف', 'The filament–target distance'], 'xray-source']], why: ['الخطوط المميزة فرق بين مستويات طاقة ذرة الهدف، فهي بصمة العنصر.', 'The lines are gaps between the target atom’s levels: a fingerprint of the element.'] },
  ]),
  choice('laser-idea', 'laser', 0.1, [
    { stem: ['الانبعاث المستحث يحدث عندما:', 'Stimulated emission happens when:'], answer: ['يمر فوتون بذرة مثارة فيستحثها على إطلاق فوتون مماثل له', 'A photon passes an excited atom and makes it release an identical photon'], wrong: [[['تعود الذرة المثارة تلقائيًا بعد انتهاء فترة العمر', 'An excited atom drops by itself at the end of its lifetime'], 'emission-type'], [['تمتص ذرة مستقرة فوتونًا', 'A ground-state atom absorbs a photon'], 'emission-type'], [['يتحرر إلكترون من سطح معدن', 'An electron leaves a metal surface'], 'emission-type']], why: ['الفوتونان الناتجان لهما نفس الطور والاتجاه والتردد، وهذا أساس الليزر.', 'The two photons share phase, direction, and frequency, which is the basis of a laser.'] },
    { stem: ['الإسكان المعكوس يعني أن:', 'Population inversion means that:'], answer: ['عدد الذرات في المستوى المثار أكبر منه في المستوى الأدنى', 'More atoms are in the excited level than in the lower one'], wrong: [[['كل الذرات في المستوى الأرضي', 'All atoms are in the ground level'], 'inversion'], [['عدد الذرات متساوٍ في المستويين', 'Both levels hold equal numbers'], 'inversion'], [['الذرات فقدت كل إلكتروناتها', 'The atoms have lost all their electrons'], 'inversion']], why: ['بدونه يغلب الامتصاص على الانبعاث المستحث فلا يتضخم الضوء.', 'Without it, absorption beats stimulated emission and the light is not amplified.'] },
  ]),
  choice('laser-use', 'laser', 0.3, [
    { stem: ['في ليزر الهيليوم-نيون، ما دور ذرات الهيليوم؟', 'In a helium–neon laser, what do the helium atoms do?'], answer: ['نقل طاقة الإثارة إلى ذرات النيون بالتصادم', 'Pass excitation energy to neon atoms by collision'], wrong: [[['إصدار شعاع الليزر الأحمر', 'Emit the red laser beam'], 'laser-roles'], [['عكس الفوتونات داخل التجويف الرنيني', 'Reflect photons inside the cavity'], 'laser-roles'], [['امتصاص الفوتونات الزائدة', 'Absorb surplus photons'], 'laser-roles']], why: ['مستويا طاقة الهيليوم والنيون شبه المستقرين متقاربان، فتنتقل الطاقة بالتصادم، والنيون هو الذي يشع.', 'The metastable levels of helium and neon are close, so collisions transfer energy; neon does the emitting.'] },
    { stem: ['شعاع الليزر لا يخضع لقانون التربيع العكسي للضوء لأن أشعته:', 'A laser beam does not follow the inverse-square law because its rays are:'], answer: ['متوازية فلا يزيد قطر الحزمة تقريبًا', 'Parallel, so the beam hardly widens'], wrong: [[['أسرع من الضوء العادي', 'Faster than ordinary light'], 'laser-properties'], [['ذات أطوال موجية متعددة', 'Of many wavelengths'], 'laser-properties'], [['غير مترابطة', 'Incoherent'], 'laser-properties']], why: ['ثبوت قطر الحزمة يعني ثبوت شدتها تقريبًا لمسافات طويلة. وسرعته هي سرعة الضوء.', 'A constant width means near-constant intensity over long distances. Its speed is the ordinary speed of light.'] },
  ]),
  numeric('transistor', 'electronics', 0, (r) => {
    const beta = r.pick([49, 50, 80, 99, 100]); const Ib = r.pick([0.02, 0.05, 0.1]); const Ic = beta * Ib;
    return {
      stem: [`ترانزستور نسبة تكبير التيار فيه \`βe = ${beta}\` وتيار القاعدة \`${Ib}\` مللي أمبير. احسب تيار الباعث.`, `A transistor has current gain \`βe = ${beta}\` and base current \`${Ib}\` mA. Find the emitter current.`],
      unit: 'mA', answer: Ic + Ib, wrong: [[Ib, 'base-current'], [Ib * (beta + 1) * 10, 'unit'], [Ib / beta, 'inverse']],
      solution: [[`\`IC = βe·IB = ${f(Ic)}\` مللي أمبير`, `\`IC = βe·IB = ${f(Ic)}\` mA`], [`\`IE = IC + IB = ${f(Ic + Ib)}\` مللي أمبير`, `\`IE = IC + IB = ${f(Ic + Ib)}\` mA`]],
      essay: [num(['تيار المجمع `IC`', 'Collector current `IC`'], 'mA', Ic), num(['تيار الباعث `IE`', 'Emitter current `IE`'], 'mA', Ic + Ib, 2, ([c]) => c + Ib)],
    };
  }),
  numeric('transistor-alpha', 'electronics', 0.4, (r) => {
    const a = r.pick([0.9, 0.95, 0.98, 0.99]); const b = a / (1 - a);
    return {
      stem: [`نسبة توزيع التيار في ترانزستور \`αe = ${a}\`. ما نسبة التكبير \`βe\`؟`, `A transistor has \`αe = ${a}\`. What is \`βe\`?`],
      unit: '', answer: Math.round(b), wrong: [[(1 - a) / a, 'inverse'], [a / (1 + a), 'sign'], [Math.round(1 / (1 - a)), 'base-current']],
      solution: [[`\`βe = αe/(1 − αe) = ${a}/${f(1 - a)} = ${Math.round(b)}\``, `\`βe = αe/(1 − αe) = ${a}/${f(1 - a)} = ${Math.round(b)}\``]],
    };
  }),
  choice('logic', 'electronics', 0.2, (r) => {
    const cases = [
      { ar: 'NOT(A OR B)', on: '00' }, { ar: 'A AND NOT(B)', on: '10' }, { ar: 'NOT(A) AND B', on: '01' }, { ar: 'A AND B', on: '11' }, { ar: 'NOT(A OR NOT(B))', on: '01' }, { ar: 'NOT(NOT(A) OR B)', on: '10' },
    ];
    const pick = r.pick(cases); const show = (bits: string): Pair => [`\`A = ${bits[0]}, B = ${bits[1]}\``, `\`A = ${bits[0]}, B = ${bits[1]}\``];
    return {
      stem: [`أي دخل يجعل خرج الدائرة المنطقية \`${pick.ar}\` يساوي \`1\`؟`, `Which input makes the output of \`${pick.ar}\` equal \`1\`?`], answer: show(pick.on),
      wrong: ['00', '01', '10', '11'].filter((bits) => bits !== pick.on).map((bits) => [show(bits), 'gate'] as [Pair, string]),
      why: [`احسب ما بداخل القوس أولًا: الخرج \`1\` فقط عند \`A = ${pick.on[0]}, B = ${pick.on[1]}\`.`, `Work inside the brackets first: the output is \`1\` only for \`A = ${pick.on[0]}, B = ${pick.on[1]}\`.`],
    };
  }),
];
