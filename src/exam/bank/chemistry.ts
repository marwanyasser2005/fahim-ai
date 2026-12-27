import { choice, law, num, numeric, type Pair } from '../build';
import { fmt, sup } from '../format';

const f = fmt;
const same = (text: string): Pair => [text, text];
const LAW: Pair = ['اختر العلاقة المناسبة', 'Choose the right relationship'];

/** 3d electrons of the neutral atom, then the ion charge. All have 4s² except Cu and Cr (4s¹). */
const IONS = [
  { ion: 'Fe²⁺', z: 26, d: 6, s: 2, q: 2 }, { ion: 'Fe³⁺', z: 26, d: 6, s: 2, q: 3 }, { ion: 'Mn²⁺', z: 25, d: 5, s: 2, q: 2 }, { ion: 'Cu²⁺', z: 29, d: 10, s: 1, q: 2 },
  { ion: 'Cr³⁺', z: 24, d: 5, s: 1, q: 3 }, { ion: 'Co²⁺', z: 27, d: 7, s: 2, q: 2 }, { ion: 'Ni²⁺', z: 28, d: 8, s: 2, q: 2 }, { ion: 'V³⁺', z: 23, d: 3, s: 2, q: 3 }, { ion: 'Ti³⁺', z: 22, d: 2, s: 2, q: 3 },
];
const unpaired = (d: number) => (d <= 5 ? d : 10 - d);

export const chemistry = [
  numeric('ammonia', 'mole', -0.3, (r) => {
    const n = r.pick([3, 6, 9, 12, 1.5]); const mass = (n * 2 * 17) / 3;
    return {
      stem: [`\`N₂ + 3H₂ → 2NH₃\`. ما كتلة النشادر الناتجة من تفاعل \`${n}\` مول هيدروجين تمامًا؟ (\`N = 14, H = 1\`)`, `\`N₂ + 3H₂ → 2NH₃\`. What mass of ammonia forms from \`${n}\` mol of hydrogen? (\`N = 14, H = 1\`)`],
      unit: 'g', answer: mass, wrong: [[n * 17, 'ratio'], [(n * 3 * 17) / 2, 'ratio-flip'], [(n * 2 * 15) / 3, 'molar-mass']],
      solution: [[`مولات النشادر \`= ${n}×2/3 = ${f((n * 2) / 3)}\``, `Moles of ammonia \`= ${n}×2/3 = ${f((n * 2) / 3)}\``], [`الكتلة \`= ${f((n * 2) / 3)}×17 = ${f(mass)}\` جم`, `Mass \`= ${f((n * 2) / 3)}×17 = ${f(mass)}\` g`]],
      essay: [num(['عدد مولات `NH₃`', 'Moles of `NH₃`'], 'mol', (n * 2) / 3), num(['كتلة `NH₃`', 'Mass of `NH₃`'], 'g', mass, 1, ([m]) => m * 17)],
    };
  }),
  numeric('limestone', 'mole', -0.7, (r) => {
    const m = r.pick([10, 20, 25, 50]); const v = (m / 100) * 22.4;
    return {
      stem: [`سُخن \`${m}\` جم من كربونات الكالسيوم حتى تمام التفكك: \`CaCO₃ → CaO + CO₂\`. ما حجم الغاز الناتج في الظروف القياسية (STP)؟ (\`Ca = 40, C = 12, O = 16\`)`, `\`${m}\` g of calcium carbonate decomposes fully: \`CaCO₃ → CaO + CO₂\`. What gas volume forms at STP? (\`Ca = 40, C = 12, O = 16\`)`],
      unit: 'L', answer: v, wrong: [[(m / 56) * 22.4, 'molar-mass'], [m / 22.4, 'inverse'], [(m / 44) * 22.4, 'molar-mass']],
      solution: [[`\`n = ${m}/100 = ${m / 100}\` مول`, `\`n = ${m}/100 = ${m / 100}\` mol`], [`\`V = ${m / 100}×22.4 = ${f(v)}\` لتر`, `\`V = ${m / 100}×22.4 = ${f(v)}\` L`]],
    };
  }),
  numeric('molarity', 'mole', -0.8, (r) => {
    const g = r.pick([4, 8, 10, 20]); const ml = r.pick([200, 250, 500]); const M = g / 40 / (ml / 1000);
    return {
      stem: [`أُذيب \`${g}\` جم من \`NaOH\` في الماء حتى صار حجم المحلول \`${ml}\` مل. احسب التركيز. (\`Na = 23, O = 16, H = 1\`)`, `\`${g}\` g of \`NaOH\` is dissolved to make \`${ml}\` mL of solution. Find the concentration. (\`Na = 23, O = 16, H = 1\`)`],
      unit: 'M', answer: M, wrong: [[g / 40 / ml, 'unit'], [(g / 40) * (ml / 1000), 'inverse'], [g / (ml / 1000), 'molar-mass']],
      solution: [[`\`n = ${g}/40 = ${g / 40}\` مول`, `\`n = ${g}/40 = ${g / 40}\` mol`], [`\`C = ${g / 40}/${ml / 1000} = ${f(M)}\` مول/لتر`, `\`C = ${g / 40}/${ml / 1000} = ${f(M)}\` mol/L`]],
    };
  }),
  numeric('unpaired', 'transition', 0.3, (r) => {
    const x = r.pick(IONS); const d = x.d - (x.q - x.s); const naive = Math.max(0, x.d - x.q);
    return {
      stem: [`العدد الذري \`${x.z}\`: كم عدد الإلكترونات المفردة في أيون \`${x.ion}\`؟`, `Atomic number \`${x.z}\`: how many unpaired electrons does \`${x.ion}\` have?`],
      unit: '', answer: unpaired(d), wrong: [[d, 'count-d'], [unpaired(naive), 's-before-d'], [unpaired(x.d), 's-before-d'], [unpaired(d) + 1, 'arithmetic'], [Math.abs(unpaired(d) - 1), 'arithmetic'], [unpaired(d) + 2, 'arithmetic']],
      solution: [[`يخرج \`4s\` أولًا، فالتوزيع \`[Ar] 3d${sup(d)}\``, `\`4s\` leaves first, giving \`[Ar] 3d${sup(d)}\``], [`بقاعدة هوند: \`${unpaired(d)}\` إلكترونات مفردة`, `By Hund’s rule: \`${unpaired(d)}\` unpaired`]],
    };
  }),
  choice('colour', 'transition', 0, [
    { stem: ['أي الأيونات التالية محلوله المائي عديم اللون؟ (`Zn = 30, Cu = 29, Fe = 26, Ni = 28`)', 'Which ion gives a colourless aqueous solution? (`Zn = 30, Cu = 29, Fe = 26, Ni = 28`)'], answer: ['`Zn²⁺`', '`Zn²⁺`'], wrong: [[['`Cu²⁺`', '`Cu²⁺`'], 'full-empty-d'], [['`Fe³⁺`', '`Fe³⁺`'], 'full-empty-d'], [['`Ni²⁺`', '`Ni²⁺`'], 'full-empty-d']], why: ['`Zn²⁺` توزيعه `3d¹⁰`: ممتلئ تمامًا فلا إلكترونات مفردة.', '`Zn²⁺` is `3d¹⁰`: completely full, so nothing is unpaired.'] },
    { stem: ['أي الأيونات التالية له أكبر عزم مغناطيسي؟ (`Fe = 26, Cu = 29, Ti = 22, Zn = 30`)', 'Which ion has the largest magnetic moment? (`Fe = 26, Cu = 29, Ti = 22, Zn = 30`)'], answer: ['`Fe³⁺`', '`Fe³⁺`'], wrong: [[['`Cu²⁺`', '`Cu²⁺`'], 'count-d'], [['`Zn²⁺`', '`Zn²⁺`'], 'count-d'], [['`Ti³⁺`', '`Ti³⁺`'], 'full-empty-d']], why: ['`Fe³⁺` توزيعه `3d⁵`: خمسة إلكترونات مفردة، وهو أكبر عدد ممكن.', '`Fe³⁺` is `3d⁵`: five unpaired electrons, the maximum possible.'] },
    { stem: ['`Fe²⁺` يتأكسد بسهولة إلى `Fe³⁺` لأن:', '`Fe²⁺` is easily oxidised to `Fe³⁺` because:'], answer: ['التوزيع الناتج `3d⁵` نصف ممتلئ وأكثر استقرارًا', 'The result, `3d⁵`, is half-filled and more stable'], wrong: [[['التوزيع الناتج `3d¹⁰` ممتلئ', 'The result, `3d¹⁰`, is full'], 'full-empty-d'], [['إلكترونات `4s` تخرج أخيرًا', '`4s` electrons leave last'], 's-before-d'], [['`Fe³⁺` لا يحتوي على إلكترونات `d`', '`Fe³⁺` has no `d` electrons'], 'count-d']], why: ['الانتقال من `3d⁶` إلى `3d⁵` نصف الممتلئ يزيد الاستقرار.', 'Going from `3d⁶` to half-filled `3d⁵` gains stability.'] },
  ]),
  numeric('titration', 'analysis', 0.4, (r) => {
    const Vb = r.pick([20, 25, 30, 40]); const Mb = r.pick([0.1, 0.2, 0.4]); const Va = r.pick([10, 20, 25]); const Ma = (Mb * Vb) / (2 * Va);
    return {
      stem: [`تعادل \`${Va}\` مل من حمض الكبريتيك مع \`${Vb}\` مل من \`NaOH\` تركيزه \`${Mb}\` مول/لتر: \`H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O\`. ما تركيز الحمض؟`, `\`${Va}\` mL of sulfuric acid is neutralised by \`${Vb}\` mL of \`${Mb}\` mol/L \`NaOH\`: \`H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O\`. Find the acid’s concentration.`],
      unit: 'M', answer: Ma, wrong: [[2 * Ma, 'ratio'], [4 * Ma, 'ratio-flip'], [(Mb * Va) / (2 * Vb), 'inverse']],
      solution: [['`MaVa/1 = MbVb/2`', '`MaVa/1 = MbVb/2`'], [`\`Ma = ${Mb}×${Vb}/(2×${Va}) = ${f(Ma)}\` مول/لتر`, `\`Ma = ${Mb}×${Vb}/(2×${Va}) = ${f(Ma)}\` mol/L`]],
      essay: [num(['مولات `NaOH`', 'Moles of `NaOH`'], 'mol', (Mb * Vb) / 1000), num(['مولات `H₂SO₄`', 'Moles of `H₂SO₄`'], 'mol', (Mb * Vb) / 2000, 1, ([n]) => n / 2), num(['تركيز الحمض', 'Acid concentration'], 'M', Ma, 2, ([, n]) => n / (Va / 1000))],
    };
  }),
  numeric('hydrate', 'analysis', 0.6, (r) => {
    const salt = r.pick([{ name: 'CuSO₄', M: 160, x: 5 }, { name: 'MgSO₄', M: 120, x: 7 }, { name: 'BaCl₂', M: 208, x: 2 }, { name: 'Na₂CO₃', M: 106, x: 10 }, { name: 'CaSO₄', M: 136, x: 2 }]);
    const n = r.pick([0.01, 0.02, 0.05]); const dry = n * salt.M; const wet = dry + n * salt.x * 18;
    return {
      stem: [`سُخنت عينة كتلتها \`${f(wet)}\` جم من \`${salt.name}·xH₂O\` حتى ثبتت الكتلة عند \`${f(dry)}\` جم. ما قيمة \`x\`؟ (\`${salt.name} = ${salt.M}, H₂O = 18\`)`, `\`${f(wet)}\` g of \`${salt.name}·xH₂O\` is heated to a constant mass of \`${f(dry)}\` g. Find \`x\`. (\`${salt.name} = ${salt.M}, H₂O = 18\`)`],
      unit: '', answer: salt.x, wrong: [[(wet - dry) / dry, 'mass-ratio'], [Math.round((wet / 18) / (dry / salt.M)), 'mass-ratio'], [salt.x + 1, 'arithmetic'], [salt.x * 2, 'arithmetic']],
      solution: [[`ماء: \`${f(wet - dry)}/18 = ${f(n * salt.x)}\` مول`, `Water: \`${f(wet - dry)}/18 = ${f(n * salt.x)}\` mol`], [`ملح: \`${f(dry)}/${salt.M} = ${f(n)}\` مول`, `Salt: \`${f(dry)}/${salt.M} = ${f(n)}\` mol`], [`\`x = ${f(n * salt.x)}/${f(n)} = ${salt.x}\``, `\`x = ${f(n * salt.x)}/${f(n)} = ${salt.x}\``]],
      essay: [num(['كتلة الماء المتطاير', 'Mass of water lost'], 'g', wet - dry), num(['مولات الماء', 'Moles of water'], 'mol', n * salt.x, 1, ([m]) => m / 18), num(['مولات الملح اللامائي', 'Moles of anhydrous salt'], 'mol', n), num(['قيمة `x`', 'Value of `x`'], '', salt.x, 1, ([, w, s]) => w / s)],
    };
  }),
  choice('anions', 'analysis', 0.1, [
    { stem: ['أُضيف حمض `HCl` مخفف إلى ملح صلب فتصاعد غاز يعكر ماء الجير الرائق وعديم الرائحة. الأنيون هو:', 'Dilute `HCl` on a solid salt gives an odourless gas that turns limewater milky. The anion is:'], answer: ['كربونات `CO₃²⁻`', 'Carbonate `CO₃²⁻`'], wrong: [[['كبريتيت `SO₃²⁻`', 'Sulfite `SO₃²⁻`'], 'anion-test'], [['كبريتيد `S²⁻`', 'Sulfide `S²⁻`'], 'anion-test'], [['نيتريت `NO₂⁻`', 'Nitrite `NO₂⁻`'], 'anion-test']], why: ['`CO₂` عديم الرائحة ويعكر ماء الجير؛ أما `SO₂` فله رائحة نفاذة.', '`CO₂` is odourless and turns limewater milky; `SO₂` has a pungent smell.'] },
    { stem: ['أُضيف `HCl` مخفف إلى ملح فتصاعد غاز رائحته كريهة (بيض فاسد) سوّد ورقة مبللة بأسيتات الرصاص. الأنيون هو:', 'Dilute `HCl` on a salt gives a rotten-egg gas that blackens lead-acetate paper. The anion is:'], answer: ['كبريتيد `S²⁻`', 'Sulfide `S²⁻`'], wrong: [[['كبريتيت `SO₃²⁻`', 'Sulfite `SO₃²⁻`'], 'anion-test'], [['ثيوكبريتات `S₂O₃²⁻`', 'Thiosulfate `S₂O₃²⁻`'], 'anion-test'], [['كربونات `CO₃²⁻`', 'Carbonate `CO₃²⁻`'], 'anion-test']], why: ['`H₂S` يكوّن مع الرصاص كبريتيد رصاص أسود.', '`H₂S` forms black lead sulfide with lead.'] },
    { stem: ['أُضيف `HCl` مخفف إلى ملح فتصاعد `SO₂` وتكوّن معلق أصفر في المحلول. الأنيون هو:', 'Dilute `HCl` on a salt releases `SO₂` and leaves a yellow suspension. The anion is:'], answer: ['ثيوكبريتات `S₂O₃²⁻`', 'Thiosulfate `S₂O₃²⁻`'], wrong: [[['كبريتيت `SO₃²⁻`', 'Sulfite `SO₃²⁻`'], 'anion-test'], [['كبريتيد `S²⁻`', 'Sulfide `S²⁻`'], 'anion-test'], [['بيكربونات `HCO₃⁻`', 'Bicarbonate `HCO₃⁻`'], 'anion-test']], why: ['المعلق الأصفر هو الكبريت المترسب، وهو ما يميز الثيوكبريتات عن الكبريتيت.', 'The yellow solid is sulfur, which separates thiosulfate from sulfite.'] },
  ]),
  choice('hydroxides', 'cations', 0.2, [
    { stem: ['أُضيف محلول النشادر إلى محلول ملح حديد فتكون راسب بني محمر جيلاتيني. الكاتيون هو:', 'Ammonia solution added to an iron salt gives a reddish-brown gelatinous precipitate. The cation is:'], answer: same('`Fe³⁺`'), wrong: [[same('`Fe²⁺`'), 'precipitate-colour'], [same('`Al³⁺`'), 'precipitate-colour'], [same('`Cu²⁺`'), 'precipitate-colour']], why: ['`Fe(OH)₃` بني محمر، أما `Fe(OH)₂` فأبيض يتحول للأخضر بالتعرض للهواء.', '`Fe(OH)₃` is reddish-brown; `Fe(OH)₂` is white and turns green in air.'] },
    { stem: ['راسب أبيض جيلاتيني يذوب في وفرة من هيدروكسيد الصوديوم. الكاتيون هو:', 'A white gelatinous precipitate dissolves in excess sodium hydroxide. The cation is:'], answer: same('`Al³⁺`'), wrong: [[same('`Fe³⁺`'), 'precipitate-colour'], [same('`Ca²⁺`'), 'precipitate-colour'], [same('`Fe²⁺`'), 'precipitate-colour']], why: ['هيدروكسيد الألومنيوم متردد فيذوب مكونًا ميتا ألومينات الصوديوم.', 'Aluminium hydroxide is amphoteric and dissolves to form sodium metaaluminate.'] },
  ]),
  choice('cation-groups', 'cations', 0.4, [
    { stem: ['كاشف المجموعة التحليلية الأولى (`Ag⁺, Hg⁺, Pb²⁺`) هو:', 'The reagent for analytical group I (`Ag⁺, Hg⁺, Pb²⁺`) is:'], answer: ['حمض الهيدروكلوريك المخفف', 'Dilute hydrochloric acid'], wrong: [[['هيدروكسيد الأمونيوم', 'Ammonium hydroxide'], 'group-reagent'], [['كبريتيد الهيدروجين في وسط حمضي', 'Hydrogen sulfide in acid'], 'group-reagent'], [['كربونات الأمونيوم', 'Ammonium carbonate'], 'group-reagent']], why: ['كلوريدات هذه الكاتيونات شحيحة الذوبان فتترسب بإضافة `HCl`.', 'The chlorides of these cations are sparingly soluble, so `HCl` precipitates them.'] },
    { stem: ['مُرر `H₂S` في محلول محمض يحتوي على `Cu²⁺`. النتيجة:', '`H₂S` is passed through an acidified solution of `Cu²⁺`. The result is:'], answer: ['راسب أسود من `CuS`', 'A black precipitate of `CuS`'], wrong: [[['راسب أبيض من `CuS`', 'A white precipitate of `CuS`'], 'precipitate-colour'], [['راسب بني محمر', 'A reddish-brown precipitate'], 'precipitate-colour'], [['لا يحدث ترسيب', 'No precipitate'], 'group-reagent']], why: ['`Cu²⁺` من المجموعة الثانية التي تترسب ككبريتيدات في الوسط الحمضي.', '`Cu²⁺` belongs to group II, which precipitates as sulfides in acid.'] },
    { stem: ['ملح أعطى في كشف اللهب لونًا أحمر طوبيًا. الكاتيون هو:', 'A salt gives a brick-red flame. The cation is:'], answer: same('`Ca²⁺`'), wrong: [[same('`Cu²⁺`'), 'precipitate-colour'], [same('`Na⁺`'), 'precipitate-colour'], [same('`Al³⁺`'), 'precipitate-colour']], why: ['الكالسيوم أحمر طوبي، والصوديوم أصفر ذهبي، والنحاس أخضر مزرق.', 'Calcium is brick-red, sodium golden yellow, copper blue-green.'] },
  ]),
  numeric('kc', 'equilibrium', 0.2, (r) => {
    const a = r.pick([0.2, 0.5, 1]); const b = r.pick([0.5, 1, 2]); const p = r.pick([0.2, 0.4, 0.6, 0.8]); const K = (p * p) / (a * b ** 3);
    return {
      stem: [`عند الاتزان \`N₂ + 3H₂ ⇌ 2NH₃\`: \`[N₂] = ${a}\`، \`[H₂] = ${b}\`، \`[NH₃] = ${p}\` مول/لتر. احسب \`Kc\`.`, `At equilibrium \`N₂ + 3H₂ ⇌ 2NH₃\`: \`[N₂] = ${a}\`, \`[H₂] = ${b}\`, \`[NH₃] = ${p}\` mol/L. Find \`Kc\`.`],
      unit: '', answer: K, wrong: [[p / (a * b), 'exponents'], [1 / K, 'flip-k'], [(2 * p) / (a * 3 * b), 'exponents']],
      solution: [['`Kc = [NH₃]²/([N₂][H₂]³)`', '`Kc = [NH₃]²/([N₂][H₂]³)`'], [`\`Kc = ${p}²/(${a}×${b}³) = ${f(K)}\``, `\`Kc = ${p}²/(${a}×${b}³) = ${f(K)}\``]],
      essay: [law(LAW, [['`Kc = [NH₃]²/([N₂][H₂]³)`', '`Kc = [NH₃]²/([N₂][H₂]³)`'], ['`Kc = [NH₃]/([N₂][H₂])`', '`Kc = [NH₃]/([N₂][H₂])`'], ['`Kc = [N₂][H₂]³/[NH₃]²`', '`Kc = [N₂][H₂]³/[NH₃]²`']], Math.round(p * 10)), num(['قيمة المقام `[N₂][H₂]³`', 'Denominator `[N₂][H₂]³`'], '', a * b ** 3), num(['قيمة `Kc`', 'Value of `Kc`'], '', K, 1, ([d]) => (p * p) / d)],
    };
  }),
  numeric('k-reverse', 'equilibrium', 0.7, (r) => {
    const k = r.pick([2, 4, 5, 10]); const K = k * k;
    return {
      stem: [`إذا كان ثابت الاتزان للتفاعل \`2A ⇌ 2B\` يساوي \`${K}\`، فما ثابت الاتزان للتفاعل \`B ⇌ A\` عند نفس درجة الحرارة؟`, `The equilibrium constant of \`2A ⇌ 2B\` is \`${K}\`. What is it for \`B ⇌ A\` at the same temperature?`],
      unit: '', answer: 1 / k, wrong: [[1 / K, 'square'], [k, 'flip-k'], [K / 2, 'exponents']],
      solution: [['عكس التفاعل يقلب الثابت، وقسمة المعاملات على 2 تعطي الجذر', 'Reversing inverts K; halving the coefficients takes the square root'], [`\`K' = 1/√${K} = ${f(1 / k)}\``, `\`K' = 1/√${K} = ${f(1 / k)}\``]],
    };
  }),
  choice('le-chatelier', 'equilibrium', 0, [
    { stem: ['`N₂ + 3H₂ ⇌ 2NH₃` (طارد للحرارة). أي إجراء يزيد كمية النشادر عند الاتزان؟', '`N₂ + 3H₂ ⇌ 2NH₃` (exothermic). Which change gives more ammonia at equilibrium?'], answer: ['زيادة الضغط', 'Raising the pressure'], wrong: [[['رفع درجة الحرارة', 'Raising the temperature'], 'le-chatelier'], [['زيادة حجم الإناء', 'Enlarging the container'], 'le-chatelier'], [['إضافة عامل حفاز', 'Adding a catalyst'], 'le-chatelier']], why: ['4 مولات غاز تتحول إلى 2، فالضغط يدفع نحو النشادر. العامل الحفاز يسرّع الوصول فقط.', 'Four gas moles become two, so pressure favours ammonia. A catalyst only gets there faster.'] },
    { stem: ['أي عامل يغير القيمة العددية لثابت الاتزان؟', 'Which factor changes the numerical value of the equilibrium constant?'], answer: ['درجة الحرارة', 'Temperature'], wrong: [[['الضغط', 'Pressure'], 'k-temperature'], [['تركيز المتفاعلات', 'Reactant concentration'], 'k-temperature'], [['العامل الحفاز', 'A catalyst'], 'k-temperature']], why: ['باقي العوامل قد تزيح موضع الاتزان لكنها لا تغير الثابت.', 'The others may shift the position of equilibrium, but not the constant.'] },
    { stem: ['تفاعل ماص للحرارة في حالة اتزان. عند رفع درجة الحرارة:', 'An endothermic reaction is at equilibrium. On heating:'], answer: ['يزداد `Kc` ويزاح نحو النواتج', '`Kc` rises and it shifts to products'], wrong: [[['يقل `Kc` ويزاح نحو المتفاعلات', '`Kc` falls and it shifts to reactants'], 'le-chatelier'], [['يزاح نحو النواتج ولا يتغير `Kc`', 'It shifts to products and `Kc` is unchanged'], 'k-temperature'], [['لا يتغير شيء', 'Nothing changes'], 'le-chatelier']], why: ['الحرارة تُعامل كأنها متفاعل في التفاعل الماص، فزيادتها تدفع للأمام ويكبر الثابت.', 'Heat acts like a reactant in an endothermic reaction, so more heat pushes forward and K grows.'] },
  ]),
  numeric('weak-ph', 'ionic', 0.6, (r) => {
    const [ka, c] = r.pick([[-5, -1], [-7, -1], [-6, -2], [-5, -3], [-8, -2], [-9, -1]] as const); const pH = -(ka + c) / 2;
    return {
      stem: [`حمض ضعيف أحادي البروتون تركيزه \`10${sup(c)}\` مول/لتر وثابت تأينه \`Ka = 10${sup(ka)}\`. احسب \`pH\`.`, `A weak monoprotic acid is \`10${sup(c)}\` mol/L with \`Ka = 10${sup(ka)}\`. Find its \`pH\`.`],
      unit: '', answer: pH, wrong: [[-c, 'weak-strong'], [-(ka + c), 'square'], [14 - pH, 'poh-ph']],
      solution: [[`\`[H⁺] = √(10${sup(ka)}×10${sup(c)}) = 10${sup(-pH)}\``, `\`[H⁺] = √(10${sup(ka)}×10${sup(c)}) = 10${sup(-pH)}\``], [`\`pH = ${pH}\``, `\`pH = ${pH}\``]],
      essay: [law(LAW, [['`[H⁺] = √(Ka·C)`', '`[H⁺] = √(Ka·C)`'], ['`[H⁺] = C`', '`[H⁺] = C`'], ['`[H⁺] = Ka·C`', '`[H⁺] = Ka·C`']], pH), num(['تركيز `[H⁺]`', 'Concentration `[H⁺]`'], 'M', 10 ** -pH), num(['قيمة `pH`', '`pH`'], '', pH, 1, ([h]) => -Math.log10(h)), num(['قيمة `pOH`', '`pOH`'], '', 14 - pH, 1, ([, p]) => 14 - p)],
    };
  }),
  numeric('strong-base', 'ionic', -0.2, (r) => {
    const n = r.pick([1, 2, 3, 4]);
    return {
      stem: [`محلول \`NaOH\` تركيزه \`10${sup(-n)}\` مول/لتر. ما قيمة \`pH\` له عند \`25°C\`؟`, `What is the \`pH\` of \`10${sup(-n)}\` mol/L \`NaOH\` at \`25°C\`?`],
      unit: '', answer: 14 - n, wrong: [[n, 'poh-ph'], [14 + n, 'sign'], [7 + n, 'arithmetic']],
      solution: [[`\`pOH = ${n}\``, `\`pOH = ${n}\``], [`\`pH = 14 − ${n} = ${14 - n}\``, `\`pH = 14 − ${n} = ${14 - n}\``]],
    };
  }),
  numeric('ksp', 'ionic', 0.8, (r) => {
    const s = r.pick([1, 2, 3, 5]); const e = r.pick([-3, -4]); const S = s * 10 ** e; const K = 4 * S ** 3;
    return {
      stem: [`درجة ذوبانية ملح شحيح الذوبان صيغته \`AB₂\` هي \`${f(S)}\` مول/لتر. احسب حاصل الإذابة \`Ksp\`.`, `A sparingly soluble salt \`AB₂\` has solubility \`${f(S)}\` mol/L. Find \`Ksp\`.`],
      unit: '', answer: K, wrong: [[S ** 3, 'ksp-coefficient'], [S ** 2, 'ksp-coefficient'], [2 * S ** 3, 'ksp-coefficient']],
      solution: [['`[A²⁺] = S` و`[B⁻] = 2S`', '`[A²⁺] = S` and `[B⁻] = 2S`'], [`\`Ksp = S(2S)² = 4S³ = ${f(K)}\``, `\`Ksp = S(2S)² = 4S³ = ${f(K)}\``]],
      essay: [num(['تركيز `[B⁻]`', 'Concentration `[B⁻]`'], 'M', 2 * S), num(['قيمة `Ksp`', '`Ksp`'], '', K, 2, ([b]) => S * b * b)],
    };
  }),
  numeric('cell-emf', 'electrochem', 0.1, (r) => {
    const metals = [['Mg', -2.37, 2], ['Zn', -0.76, 2], ['Fe', -0.44, 2], ['Ni', -0.25, 2], ['Cu', 0.34, 2], ['Ag', 0.8, 1]] as const;
    const i = r.int(0, 3); const an = metals[i]; const ca = metals[r.int(Math.max(4, i + 1), 5)]; const E = ca[1] - an[1];
    const k = ca[2] === 1 ? 2 : 1;
    return {
      stem: [`خلية جلفانية من قطبي \`${an[0]}\` و\`${ca[0]}\`. جهدا الاختزال القياسيان: \`${an[0]} = ${f(an[1])}\` و\`${ca[0]} = +${f(ca[1])}\` فولت. احسب القوة الدافعة للخلية.`, `A galvanic cell uses \`${an[0]}\` and \`${ca[0]}\`. Standard reduction potentials: \`${an[0]} = ${f(an[1])}\` V and \`${ca[0]} = +${f(ca[1])}\` V. Find the cell emf.`],
      unit: 'V', answer: E, wrong: [[ca[1] + an[1], 'sum-potentials'], [-E, 'anode-cathode'], [k * ca[1] - an[1], 'scale-potential']],
      solution: [[`الكاثود \`${ca[0]}\` لأنه الأعلى في جهد الاختزال، والأنود \`${an[0]}\``, `\`${ca[0]}\` is the cathode (higher reduction potential); \`${an[0]}\` is the anode`], [`\`E = ${f(ca[1])} − (${f(an[1])}) = ${f(E)}\` فولت`, `\`E = ${f(ca[1])} − (${f(an[1])}) = ${f(E)}\` V`]],
      essay: [law(['أي القطبين هو الأنود؟', 'Which electrode is the anode?'], [[`\`${an[0]}\``, `\`${an[0]}\``], [`\`${ca[0]}\``, `\`${ca[0]}\``]], i), num(['القوة الدافعة للخلية', 'Cell emf'], 'V', E, 2)],
    };
  }),
  numeric('faraday', 'electrochem', 0.5, (r) => {
    const [el, M, z] = r.pick([['Cu', 63.5, 2], ['Ag', 108, 1], ['Al', 27, 3], ['Au', 197, 3]] as const); const I = r.pick([2, 5, 10]); const t = r.pick([16, 32, 48]); const Q = I * t * 60; const m = (Q * M) / (z * 96500);
    return {
      stem: [`مر تيار \`${I}\` أمبير لمدة \`${t}\` دقيقة في محلول/مصهور يحتوي على أيونات \`${el}${sup(z === 1 ? '' : z)}⁺\`. احسب كتلة الفلز المترسبة. (\`${el} = ${M}\`)`, `A \`${I}\` A current flows for \`${t}\` minutes through an electrolyte of \`${el}${sup(z === 1 ? '' : z)}⁺\` ions. Find the mass of metal deposited. (\`${el} = ${M}\`)`],
      unit: 'g', answer: m, wrong: [[m * z, 'ignore-valence'], [m / 60, 'unit'], [m * z * z, 'ignore-valence']],
      solution: [[`\`Q = ${I}×${t}×60 = ${Q}\` كولوم`, `\`Q = ${I}×${t}×60 = ${Q}\` C`], [`\`m = ${Q}×${M}/(${z}×96500) = ${f(m)}\` جم`, `\`m = ${Q}×${M}/(${z}×96500) = ${f(m)}\` g`]],
      essay: [num(['كمية الكهربية `Q`', 'Charge `Q`'], 'C', Q), num(['مولات الإلكترونات', 'Moles of electrons'], 'mol', Q / 96500, 1, ([q]) => q / 96500), num(['كتلة الفلز', 'Mass of metal'], 'g', m, 2, ([, n]) => (n * M) / z)],
    };
  }),
  choice('electrodes', 'electrochem', -0.4, [
    { stem: ['في أي خلية كهربية (جلفانية أو تحليلية) يحدث عند الأنود:', 'In any electrochemical cell, galvanic or electrolytic, the anode is where:'], answer: ['أكسدة', 'Oxidation happens'], wrong: [[['اختزال', 'Reduction happens'], 'anode-cathode'], [['أكسدة في الجلفانية واختزال في التحليلية', 'Oxidation in galvanic, reduction in electrolytic cells'], 'anode-cathode'], [['لا أكسدة ولا اختزال', 'Neither happens'], 'anode-cathode']], why: ['الذي يتغير بين النوعين هو إشارة القطب، لا نوع التفاعل عنده.', 'What changes between the two is the electrode’s sign, not the reaction there.'] },
    { stem: ['لطلاء ملعقة بالفضة كهربيًا توصَّل الملعقة لتكون:', 'To silver-plate a spoon, the spoon is connected as the:'], answer: ['الكاثود (متصلة بالقطب السالب)', 'Cathode (to the negative terminal)'], wrong: [[['الأنود (متصلة بالقطب الموجب)', 'Anode (to the positive terminal)'], 'anode-cathode'], [['الكاثود (متصلة بالقطب الموجب)', 'Cathode (to the positive terminal)'], 'anode-cathode'], [['القنطرة الملحية', 'Salt bridge'], 'anode-cathode']], why: ['أيونات `Ag⁺` الموجبة تتجه للقطب السالب وتُختزل عليه.', 'Positive `Ag⁺` ions move to the negative electrode and are reduced there.'] },
  ]),
  numeric('family', 'organic', -0.6, (r) => {
    const n = r.int(3, 8); const fam = r.pick([['ألكان', 'alkane', 2], ['ألكين', 'alkene', 0], ['ألكاين', 'alkyne', -2]] as const); const H = 2 * n + fam[2];
    return {
      stem: [`${fam[0]} مفتوح السلسلة يحتوي على \`${n}\` ذرات كربون ورابطة غير مشبعة واحدة على الأكثر. كم ذرة هيدروجين فيه؟`, `An open-chain ${fam[1]} has \`${n}\` carbon atoms and at most one multiple bond. How many hydrogen atoms does it have?`],
      unit: '', answer: H, wrong: [[2 * n + 2, 'family-formula'], [2 * n, 'family-formula'], [2 * n - 2, 'family-formula'], [n, 'family-formula']],
      solution: [[`القانون العام: \`C${'ₙ'}H${fam[2] === 2 ? '₂ₙ₊₂' : fam[2] === 0 ? '₂ₙ' : '₂ₙ₋₂'}\``, `General formula: \`C${'ₙ'}H${fam[2] === 2 ? '₂ₙ₊₂' : fam[2] === 0 ? '₂ₙ' : '₂ₙ₋₂'}\``], [`عدد ذرات الهيدروجين \`= ${H}\``, `Hydrogen atoms \`= ${H}\``]],
    };
  }),
  choice('organic-products', 'organic', 0.4, [
    { stem: ['تسخين الإيثانول مع حمض كبريتيك مركز عند `180°C` يعطي أساسًا:', 'Heating ethanol with concentrated sulfuric acid at `180°C` mainly gives:'], answer: ['إيثين', 'Ethene'], wrong: [[['ثنائي إيثيل إيثر', 'Diethyl ether'], 'reaction-conditions'], [['إيثانال', 'Ethanal'], 'reaction-conditions'], [['إيثان', 'Ethane'], 'reaction-conditions']], why: ['عند `180°C` ينزع الماء من جزيء واحد فينتج الإيثين؛ وعند `140°C` من جزيئين فينتج الإيثر.', 'At `180°C` water leaves one molecule, giving ethene; at `140°C` it leaves two, giving the ether.'] },
    { stem: ['تسخين الإيثانول مع حمض كبريتيك مركز عند `140°C` يعطي أساسًا:', 'Heating ethanol with concentrated sulfuric acid at `140°C` mainly gives:'], answer: ['ثنائي إيثيل إيثر', 'Diethyl ether'], wrong: [[['إيثين', 'Ethene'], 'reaction-conditions'], [['حمض إيثانويك', 'Ethanoic acid'], 'reaction-conditions'], [['إيثيلين جليكول', 'Ethylene glycol'], 'reaction-conditions']], why: ['الحرارة الأقل تنزع جزيء ماء من جزيئين من الكحول.', 'The lower temperature removes one water from two alcohol molecules.'] },
    { stem: ['إضافة `HBr` إلى البروبين (بدون بيروكسيدات) تعطي أساسًا:', 'Adding `HBr` to propene (no peroxides) mainly gives:'], answer: ['`2`-بروموبروبان', '`2`-bromopropane'], wrong: [[['`1`-بروموبروبان', '`1`-bromopropane'], 'markovnikov'], [['`1،2`-ثنائي بروموبروبان', '`1,2`-dibromopropane'], 'reaction-conditions'], [['`3`-بروموبروبين', '`3`-bromopropene'], 'reaction-conditions']], why: ['قاعدة ماركونيكوف: الهيدروجين إلى الكربون الأغنى بالهيدروجين `CH₂`، والبروم إلى الأوسط.', 'Markovnikov: hydrogen goes to the `CH₂` carbon, bromine to the middle one.'] },
    { stem: ['الهيدرة الحفزية للإيثاين تعطي ناتجًا نهائيًا هو:', 'Catalytic hydration of ethyne finally gives:'], answer: ['إيثانال (أسيتالدهيد)', 'Ethanal (acetaldehyde)'], wrong: [[['إيثانول', 'Ethanol'], 'reaction-conditions'], [['حمض إيثانويك', 'Ethanoic acid'], 'reaction-conditions'], [['إيثيلين جليكول', 'Ethylene glycol'], 'reaction-conditions']], why: ['يتكون كحول فاينيل غير ثابت يعيد ترتيب نفسه إلى إيثانال.', 'An unstable vinyl alcohol forms and rearranges to ethanal.'] },
  ]),
  choice('isomers', 'organic', 0.5, [
    { stem: ['كم عدد المتشكلات البنائية للألكان `C₅H₁₂`؟', 'How many structural isomers does `C₅H₁₂` have?'], answer: ['`3`', '`3`'], wrong: [[['`2`', '`2`'], 'arithmetic'], [['`4`', '`4`'], 'arithmetic'], [['`5`', '`5`'], 'arithmetic']], why: ['بنتان عادي، و`2`-ميثيل بيوتان، و`2،2`-ثنائي ميثيل بروبان.', 'Pentane, `2`-methylbutane, and `2,2`-dimethylpropane.'] },
    { stem: ['كم عدد المتشكلات البنائية للألكان `C₆H₁₄`؟', 'How many structural isomers does `C₆H₁₄` have?'], answer: ['`5`', '`5`'], wrong: [[['`4`', '`4`'], 'arithmetic'], [['`6`', '`6`'], 'arithmetic'], [['`3`', '`3`'], 'arithmetic']], why: ['هكسان، و`2`-ميثيل و`3`-ميثيل بنتان، و`2،2` و`2،3`-ثنائي ميثيل بيوتان.', 'Hexane, `2`- and `3`-methylpentane, `2,2`- and `2,3`-dimethylbutane.'] },
    { stem: ['أي مركب متشكل مع الإيثانول `C₂H₅OH`؟', 'Which compound is an isomer of ethanol, `C₂H₅OH`?'], answer: ['ثنائي ميثيل إيثر `CH₃OCH₃`', 'Dimethyl ether `CH₃OCH₃`'], wrong: [[['ثنائي إيثيل إيثر `C₂H₅OC₂H₅`', 'Diethyl ether `C₂H₅OC₂H₅`'], 'family-formula'], [['إيثانال `CH₃CHO`', 'Ethanal `CH₃CHO`'], 'family-formula'], [['ميثانول `CH₃OH`', 'Methanol `CH₃OH`'], 'family-formula']], why: ['لهما نفس الصيغة الجزيئية `C₂H₆O` واختلاف في المجموعة الوظيفية.', 'Both are `C₂H₆O` with different functional groups.'] },
  ]),
];
