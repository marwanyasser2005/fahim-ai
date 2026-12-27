import { law, num, numeric, type Pair } from '../build';
import { fmt } from '../format';

const f = fmt;
const g = 9.8;
const LAW: Pair = ['اختر العلاقة المناسبة', 'Choose the right relationship'];
const same = (text: string): Pair => [text, text];
const signed = (value: number) => (value < 0 ? `(${f(value)})` : f(value));

export const mechanics = [
  numeric('friction-reaction', 'friction', 0.3, (r) => {
    const k = r.pick([2, 3, 5, 10]); const W = 4 * k;
    return {
      stem: [`جسم وزنه \`${W}\` نيوتن على مستوٍ أفقي خشن معامل الاحتكاك السكوني بينهما \`3/4\`، تؤثر عليه قوة أفقية جعلته على وشك الحركة. أوجد مقدار رد الفعل المحصل.`, `A \`${W}\` N body on a rough horizontal plane (static coefficient \`3/4\`) is about to move under a horizontal force. Find the resultant reaction.`],
      unit: 'N', answer: 5 * k, wrong: [[7 * k, 'forces-scalar'], [3 * k, 'friction-only'], [4 * k, 'friction-ignored']],
      solution: [[`\`R = ${W}\` نيوتن، و\`F = μR = ${3 * k}\` نيوتن`, `\`R = ${W}\` N, \`F = μR = ${3 * k}\` N`], [`\`R′ = √(${W}² + ${3 * k}²) = ${5 * k}\` نيوتن`, `\`R′ = √(${W}² + ${3 * k}²) = ${5 * k}\` N`]],
      essay: [num(['رد الفعل العمودي `R`', 'Normal reaction `R`'], 'N', W), num(['قوة الاحتكاك السكوني النهائي', 'Limiting friction'], 'N', 3 * k, 1, ([R]) => 0.75 * R), num(['رد الفعل المحصل', 'Resultant reaction'], 'N', 5 * k, 2, ([R, F]) => Math.hypot(R, F))],
    };
  }),
  numeric('friction-incline', 'friction', 0, (r) => {
    const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
    return {
      stem: [`وُضع جسم على مستوٍ مائل خشن يميل على الأفقي بزاوية جيبها \`${a}/${c}\` فكان على وشك الانزلاق تحت تأثير وزنه فقط. ما معامل الاحتكاك السكوني؟`, `A body on a rough plane, inclined at an angle whose sine is \`${a}/${c}\`, is about to slide under its own weight. Find the coefficient of static friction.`],
      unit: '', answer: a / b, wrong: [[a / c, 'incline-components'], [b / c, 'incline-components'], [b / a, 'inverse']],
      solution: [['عند وشك الانزلاق: `μ = tanθ`', 'On the point of sliding: `μ = tanθ`'], same(`\`μ = ${a}/${b} = ${f(a / b)}\``)],
    };
  }),
  numeric('moment-point', 'moments', 0.2, (r) => {
    const [Fx, Fy] = r.pick([[3, 4], [4, 3], [6, 8], [-3, 4], [4, -3]] as const); const F = Math.hypot(Fx, Fy); const x = r.int(2, 6); const y = r.int(1, 5); const M = x * Fy - y * Fx;
    if (M === 0) return make(x + 1);
    return make(x);
    function make(px: number) {
      const m = px * Fy - y * Fx;
      return {
        stem: [`تؤثر القوة \`F = ${f(Fx)}i ${Fy < 0 ? '−' : '+'} ${Math.abs(Fy)}j\` في النقطة \`A(${px}, ${y})\`. أوجد القياس الجبري لعزمها بالنسبة لنقطة الأصل.`, `The force \`F = ${f(Fx)}i ${Fy < 0 ? '−' : '+'} ${Math.abs(Fy)}j\` acts at \`A(${px}, ${y})\`. Find the algebraic measure of its moment about the origin.`] as Pair,
        unit: '', answer: m, wrong: [[px * Fy + y * Fx, 'cross-sign'], [px * Fx + y * Fy, 'dot-for-cross'], [-m, 'cross-order']] as Array<[number, string]>,
        solution: [same('`M = xFy − yFx`'), same(`\`= ${px}×${signed(Fy)} − ${y}×${signed(Fx)} = ${f(m)}\``)],
        essay: [law(LAW, [same('`M = xFy − yFx`'), same('`M = xFx + yFy`'), same('`M = xFy + yFx`')], px), num(['العزم بالنسبة لنقطة الأصل', 'Moment about the origin'], '', m), num(['طول العمود من الأصل على خط عمل القوة', 'Perpendicular distance from the origin to the line of action'], 'u', Math.abs(m) / F, 2, ([v]: number[]) => Math.abs(v) / F)],
      };
    }
  }),
  numeric('moment-door', 'moments', -0.4, (r) => {
    const F = r.pick([10, 20, 30, 40]); const d = r.pick([60, 80, 90, 120]);
    return {
      stem: [`قوة مقدارها \`${F}\` نيوتن تؤثر على ذراع طوله \`${d}\` سم وتصنع معه زاوية \`30°\`. أوجد مقدار عزمها حول طرف الذراع الثابت بوحدة نيوتن.متر.`, `A \`${F}\` N force acts at the end of a \`${d}\` cm arm, at \`30°\` to it. Find the size of its moment about the fixed end in N·m.`],
      unit: 'Nm', answer: (F * d) / 200, wrong: [[(F * d) / 100, 'ignore-angle'], [(F * d) / 2, 'unit'], [((F * d) / 100) * Math.cos(Math.PI / 6), 'sin-cos']],
      solution: [same(`\`M = F·d·sinθ = ${F}×${d / 100}×0.5 = ${f((F * d) / 200)}\``)],
    };
  }),
  numeric('beam', 'equilibrium-bodies', 0.6, (r) => {
    const L = r.pick([4, 5, 10]); const W = r.pick([20, 40, 60]); const P = r.pick([10, 20, 50]); const x = r.pick([1, 2]) * (L / 5); const RB = W / 2 + (P * x) / L; const RA = W + P - RB;
    return {
      stem: [`قضيب منتظم \`AB\` طوله \`${L}\` م ووزنه \`${W}\` نيوتن يرتكز أفقيًا على حاملين عند طرفيه، وعُلق ثقل \`${P}\` نيوتن على بعد \`${f(x)}\` م من \`A\`. أوجد رد الفعل عند \`B\`.`, `A uniform rod \`AB\` of length \`${L}\` m and weight \`${W}\` N rests horizontally on supports at its ends. A \`${P}\` N load hangs \`${f(x)}\` m from \`A\`. Find the reaction at \`B\`.`],
      unit: 'N', answer: RB, wrong: [[(P * x) / L, 'rod-weight'], [(W + P) / 2, 'equal-split'], [RA, 'wrong-support']],
      solution: [['العزوم حول `A`، ووزن القضيب يؤثر في منتصفه', 'Moments about `A`; the rod’s weight acts at its midpoint'], [`\`RB×${L} = ${W}×${L / 2} + ${P}×${f(x)}\``, `\`RB×${L} = ${W}×${L / 2} + ${P}×${f(x)}\``], [`\`RB = ${f(RB)}\` نيوتن`, `\`RB = ${f(RB)}\` N`]],
      essay: [num(['مجموع عزوم الأوزان حول `A`', 'Total moment of the weights about `A`'], 'Nm', (W * L) / 2 + P * x), num(['رد الفعل عند `B`', 'Reaction at `B`'], 'N', RB, 1, ([m]) => m / L), num(['رد الفعل عند `A`', 'Reaction at `A`'], 'N', RA, 1, ([, b]) => W + P - b)],
    };
  }),
  numeric('couple', 'equilibrium-bodies', 0, (r) => {
    const F1 = r.pick([10, 20, 30]); const d1 = r.pick([4, 6, 8]); const d2 = r.pick([3, 5, 12]); const F2 = (F1 * d1) / d2;
    return {
      stem: [`ازدواج قوته \`${F1}\` نيوتن وطول ذراع عزمه \`${d1}\` م اتزن مع ازدواج آخر طول ذراع عزمه \`${d2}\` م. ما مقدار قوة الازدواج الثاني؟`, `A couple of force \`${F1}\` N and arm \`${d1}\` m is balanced by another couple of arm \`${d2}\` m. What is the second couple’s force?`],
      unit: 'N', answer: F2, wrong: [[(F1 * d2) / d1, 'inverse'], [F1, 'couple-balance'], [F1 * d1 * d2, 'inverse']],
      solution: [['اتزان الازدواجين يعني تساوي معياري عزميهما', 'Two couples balance when their moments are equal in size'], [`\`F₂ = ${F1}×${d1}/${d2} = ${f(F2)}\` نيوتن`, `\`F₂ = ${F1}×${d1}/${d2} = ${f(F2)}\` N`]],
    };
  }),
  numeric('masses', 'centroid', -0.1, (r) => {
    const m1 = r.int(1, 4); const m2 = r.int(1, 4); const m3 = r.int(2, 6); const a = r.pick([3, 4, 6]); const b = r.pick([8, 10, 12]); const M = m1 + m2 + m3; const x = (m2 * a + m3 * b) / M;
    return {
      stem: [`كتل \`${m1}\` و\`${m2}\` و\`${m3}\` كجم على مستقيم واحد على أبعاد \`0\` و\`${a}\` و\`${b}\` سم من نقطة ثابتة. ما بُعد مركز ثقل المجموعة عنها؟`, `Masses of \`${m1}\`, \`${m2}\`, and \`${m3}\` kg lie on a line at \`0\`, \`${a}\`, and \`${b}\` cm from a fixed point. How far from it is their centre of gravity?`],
      unit: 'cm', answer: x, wrong: [[(a + b) / 3, 'mass-ignored'], [m2 * a + m3 * b, 'total-mass'], [(m2 * a + m3 * b) / (m2 + m3), 'total-mass']],
      solution: [same(`\`Σmx = ${m2 * a + m3 * b}\`, \`Σm = ${M}\``), [`\`x̄ = ${m2 * a + m3 * b}/${M} = ${f(x)}\` سم`, `\`x̄ = ${m2 * a + m3 * b}/${M} = ${f(x)}\` cm`]],
      essay: [num(['قيمة `Σmx`', 'Value of `Σmx`'], '', m2 * a + m3 * b), num(['الكتلة الكلية `Σm`', 'Total mass `Σm`'], '', M), num(['بُعد مركز الثقل', 'Distance of the centre of gravity'], 'cm', x, 1, ([s, m]) => s / m)],
    };
  }),
  numeric('cut-square', 'centroid', 0.8, (r) => {
    const a = r.pick([6, 12, 18, 24]);
    return {
      stem: [`صفيحة منتظمة مربعة طول ضلعها \`${2 * a}\` سم، فُصل منها مربع طول ضلعه \`${a}\` سم عند أحد أركانها. ما بُعد مركز ثقل الجزء الباقي عن الضلع البعيد عن الركن المفصول؟`, `From a uniform square sheet of side \`${2 * a}\` cm, a square of side \`${a}\` cm is cut at one corner. How far is the centre of gravity of the rest from a side that does not touch that corner?`],
      unit: 'cm', answer: (5 * a) / 6, wrong: [[a, 'cut-ignored'], [(5.5 * a) / 5, 'sign'], [(2.5 * a) / 4, 'total-mass']],
      solution: [['نسبة الكتل `4 : 1` والباقي `3`، ونطرح عزم الجزء المفصول', 'Masses are `4 : 1`, leaving `3`; subtract the removed part’s moment'], [`\`x̄ = (4×${a} − 1×${1.5 * a})/3 = ${f((5 * a) / 6)}\` سم`, `\`x̄ = (4×${a} − 1×${1.5 * a})/3 = ${f((5 * a) / 6)}\` cm`]],
      essay: [num(['بُعد مركز المربع الكامل عن الضلع', 'Distance of the full square’s centre from the side'], 'cm', a), num(['بُعد مركز المربع المفصول عن نفس الضلع', 'Distance of the removed square’s centre'], 'cm', 1.5 * a), num(['بُعد مركز ثقل الباقي', 'Centre of gravity of the rest'], 'cm', (5 * a) / 6, 2, ([p, q]) => (4 * p - q) / 3)],
    };
  }),
  numeric('rest-acceleration', 'motion', 0.4, (r) => {
    const p = r.pick([1, 2]); const q = p + r.pick([2, 4]); const sum = p + q;
    return {
      stem: [`يتحرك جسيم في خط مستقيم بحيث \`s = t³ − ${f((3 * sum) / 2)}t² + ${3 * p * q}t\` (متر، ثانية). ما عجلته عندما تنعدم سرعته للمرة الثانية؟`, `A particle moves in a line with \`s = t³ − ${f((3 * sum) / 2)}t² + ${3 * p * q}t\` (metres, seconds). What is its acceleration when its velocity is zero for the second time?`],
      unit: 'ms2', answer: 3 * (q - p), wrong: [[-3 * (q - p), 'first-instant'], [6 * q, 'constant-dropped'], [0, 'rest-no-acceleration']],
      solution: [same(`\`v = 3t² − ${3 * sum}t + ${3 * p * q} = 3(t − ${p})(t − ${q})\``), [`\`a = 6t − ${3 * sum}\` وعند \`t = ${q}\`: \`a = ${3 * (q - p)}\``, `\`a = 6t − ${3 * sum}\`; at \`t = ${q}\`: \`a = ${3 * (q - p)}\``]],
      essay: [num(['زمن السكون الأول', 'First time at rest'], 's', p), num(['زمن السكون الثاني', 'Second time at rest'], 's', q), num(['العجلة عند السكون الثاني', 'Acceleration at the second rest'], 'ms2', 3 * (q - p), 2, ([, t]) => 6 * t - 3 * sum)],
    };
  }),
  numeric('distance', 'motion', 0.7, (r) => {
    const k = r.pick([2, 3, 4]); const T = k + r.pick([1, 2, 3]); const before = k * k; const after = (T - k) ** 2;
    return {
      stem: [`يتحرك جسيم بسرعة \`v = ${2 * k} − 2t\` م/ث. ما المسافة الكلية التي يقطعها من \`t = 0\` إلى \`t = ${T}\` ث؟`, `A particle moves with \`v = ${2 * k} − 2t\` m/s. What total distance does it cover from \`t = 0\` to \`t = ${T}\` s?`],
      unit: 'm', answer: before + after, wrong: [[Math.abs(before - after), 'distance-displacement'], [before, 'turning-point'], [Math.abs(2 * k - 2 * T) * T, 'integrate-velocity']],
      solution: [[`يغير اتجاهه عند \`t = ${k}\``, `It turns at \`t = ${k}\``], [`قبلها \`${before}\` م وبعدها \`${after}\` م`, `Before: \`${before}\` m; after: \`${after}\` m`], [`الكلية \`= ${before + after}\` م`, `Total \`= ${before + after}\` m`]],
      essay: [num(['زمن تغيير الاتجاه', 'Time of turning'], 's', k), num(['المسافة قبل تغيير الاتجاه', 'Distance before turning'], 'm', before), num(['المسافة بعد تغيير الاتجاه', 'Distance after turning'], 'm', after), num(['المسافة الكلية', 'Total distance'], 'm', before + after, 1, ([, a, b]) => a + b)],
    };
  }),
  numeric('lift', 'newton', -0.2, (r) => {
    const m = r.pick([50, 60, 70, 80]); const a = r.pick([0.7, 1.2, 1.4, 2.2]); const up = r.pick([true, false]); const s = up ? 1 : -1;
    return {
      stem: [`رجل كتلته \`${m}\` كجم يقف داخل مصعد يتحرك ${up ? 'لأعلى' : 'لأسفل'} بعجلة منتظمة \`${a}\` م/ث². ما ضغط الرجل على أرض المصعد؟ (\`g = 9.8\` م/ث²)`, `A \`${m}\` kg man stands in a lift accelerating ${up ? 'upwards' : 'downwards'} at \`${a}\` m/s². What force does he exert on the floor? (\`g = 9.8\` m/s²)`],
      unit: 'N', answer: m * (g + s * a), wrong: [[m * (g - s * a), 'lift-direction'], [m * g, 'lift-ignored'], [m * a, 'weight-forgotten']],
      solution: [same(`\`N = m(g ${up ? '+' : '−'} a) = ${m}×${f(g + s * a)} = ${f(m * (g + s * a))}\``)],
    };
  }),
  numeric('atwood', 'newton', 0.5, (r) => {
    const [m1, m2] = r.pick([[3, 2], [4, 3], [9, 5], [5, 3], [6, 1]] as const); const a = ((m1 - m2) * g) / (m1 + m2);
    return {
      stem: [`كتلتان \`${m1}\` كجم و\`${m2}\` كجم مربوطتان بطرفي خيط خفيف يمر على بكرة ملساء. أوجد عجلة المجموعة. (\`g = 9.8\` م/ث²)`, `Masses of \`${m1}\` kg and \`${m2}\` kg hang from a light string over a smooth pulley. Find the acceleration. (\`g = 9.8\` m/s²)`],
      unit: 'ms2', answer: a, wrong: [[((m1 - m2) * g) / m1, 'system-mass'], [(m1 * g) / (m1 + m2), 'net-force'], [((m1 + m2) * g) / (m1 - m2), 'inverse']],
      solution: [same(`\`a = (m₁ − m₂)g/(m₁ + m₂) = ${m1 - m2}×9.8/${m1 + m2} = ${f(a)}\``)],
      essay: [num(['القوة المحركة `(m₁ − m₂)g`', 'Driving force `(m₁ − m₂)g`'], 'N', (m1 - m2) * g), num(['العجلة', 'Acceleration'], 'ms2', a, 1, ([F]) => F / (m1 + m2)), num(['الشد في الخيط', 'Tension'], 'N', m2 * (g + a), 2, ([, v]) => m2 * (g + v))],
    };
  }),
  numeric('rough-incline', 'newton', 0.8, (r) => {
    const mu = r.pick([0.25, 0.5]); const a = g * (0.6 - 0.8 * mu); const m = r.pick([2, 5, 10]);
    return {
      stem: [`ينزلق جسم كتلته \`${m}\` كجم على مستوٍ مائل خشن جيب زاوية ميله \`3/5\` ومعامل الاحتكاك الحركي \`${mu}\`. ما عجلته؟ (\`g = 9.8\` م/ث²)`, `A \`${m}\` kg body slides down a rough plane whose angle has sine \`3/5\`, with kinetic friction coefficient \`${mu}\`. Find its acceleration. (\`g = 9.8\` m/s²)`],
      unit: 'ms2', answer: a, wrong: [[g * 0.6, 'friction-ignored'], [g * (0.6 + 0.8 * mu), 'friction-direction'], [g * (0.6 - mu), 'normal-weight']],
      solution: [[`\`R = mg cosθ = ${f(m * g * 0.8)}\` نيوتن`, `\`R = mg cosθ = ${f(m * g * 0.8)}\` N`], same(`\`a = g(sinθ − μcosθ) = 9.8×${f(0.6 - 0.8 * mu)} = ${f(a)}\``)],
      essay: [num(['مركبة الوزن في اتجاه المستوى', 'Weight component along the plane'], 'N', m * g * 0.6), num(['رد الفعل العمودي', 'Normal reaction'], 'N', m * g * 0.8), num(['قوة الاحتكاك', 'Friction'], 'N', m * g * 0.8 * mu, 1, ([, R]) => mu * R), num(['العجلة', 'Acceleration'], 'ms2', a, 1, ([w, , fr]) => (w - fr) / m)],
    };
  }),
  numeric('collision', 'impulse', 0.5, (r) => {
    const m1 = r.pick([2, 3, 4]); const m2 = r.pick([1, 2]); const u1 = r.pick([5, 6, 8]); const u2 = r.pick([1, 2, 3]); const M = m1 + m2; const p = m1 * u1 - m2 * u2; const v = p / M; const lost = 0.5 * m1 * u1 ** 2 + 0.5 * m2 * u2 ** 2 - 0.5 * M * v ** 2;
    return {
      stem: [`كرة كتلتها \`${m1}\` كجم تتحرك بسرعة \`${u1}\` م/ث اصطدمت بأخرى كتلتها \`${m2}\` كجم تتحرك نحوها بسرعة \`${u2}\` م/ث فكونتا جسمًا واحدًا. أوجد سرعته.`, `A \`${m1}\` kg ball moving at \`${u1}\` m/s meets a \`${m2}\` kg ball coming towards it at \`${u2}\` m/s, and they join. Find their common speed.`],
      unit: 'mps', answer: v, wrong: [[(m1 * u1 + m2 * u2) / M, 'momentum-direction'], [p / m1, 'joined-mass'], [(u1 - u2) / 2, 'mass-ignored']],
      solution: [['نأخذ اتجاه الأولى موجبًا', 'Take the first ball’s direction as positive'], [`\`${m1}×${u1} − ${m2}×${u2} = ${M}v\``, `\`${m1}×${u1} − ${m2}×${u2} = ${M}v\``], [`\`v = ${f(v)}\` م/ث`, `\`v = ${f(v)}\` m/s`]],
      essay: [num(['كمية الحركة الكلية قبل التصادم', 'Total momentum before'], '', p), num(['السرعة المشتركة', 'Common speed'], 'mps', v, 1, ([q]) => q / M), num(['طاقة الحركة المفقودة', 'Kinetic energy lost'], 'J', lost, 2, ([, w]) => 0.5 * m1 * u1 ** 2 + 0.5 * m2 * u2 ** 2 - 0.5 * M * w ** 2)],
    };
  }),
  numeric('wall', 'impulse', 0.1, (r) => {
    const m = r.pick([100, 200, 400, 500]); const u = r.pick([10, 12, 15, 20]); const v = u - r.pick([2, 4, 5]); const I = (m / 1000) * (u + v);
    return {
      stem: [`كرة كتلتها \`${m}\` جم اصطدمت بحائط رأسي بسرعة \`${u}\` م/ث وارتدت بسرعة \`${v}\` م/ث. ما دفع الحائط للكرة؟`, `A \`${m}\` g ball hits a vertical wall at \`${u}\` m/s and rebounds at \`${v}\` m/s. What impulse does the wall give it?`],
      unit: 'Ns', answer: I, wrong: [[(m / 1000) * (u - v), 'momentum-direction'], [m * (u + v), 'unit'], [(m / 1000) * u, 'rebound-ignored']],
      solution: [['الاتجاه انعكس، فالتغير في السرعة مجموع السرعتين', 'The direction reversed, so the change in velocity is the sum of the speeds'], same(`\`I = ${m / 1000}×(${u} + ${v}) = ${f(I)}\``)],
      essay: [num(['الكتلة بالكيلوجرام (اكتب الرقم فقط)', 'Mass in kilograms (number only)'], '', m / 1000), num(['مقدار التغير في السرعة', 'Size of the change in velocity'], 'mps', u + v), num(['الدفع', 'Impulse'], 'Ns', I, 1, ([a, b]) => a * b)],
    };
  }),
  numeric('bullet', 'work', 0.6, (r) => {
    const m = r.pick([10, 20, 50]); const v = r.pick([200, 300, 400]); const d = r.pick([5, 10, 20]); const E = 0.5 * (m / 1000) * v * v; const F = E / (d / 100);
    return {
      stem: [`رصاصة كتلتها \`${m}\` جم أصابت حاجزًا أفقيًا بسرعة \`${v}\` م/ث فاستقرت فيه على عمق \`${d}\` سم. ما متوسط مقاومة الحاجز؟`, `A \`${m}\` g bullet hits a fixed block at \`${v}\` m/s and stops \`${d}\` cm inside it. What is the block’s average resistance?`],
      unit: 'N', answer: F, wrong: [[2 * F, 'half-missing'], [F / 100, 'unit'], [((m / 1000) * v) / (d / 100), 'energy-momentum']],
      solution: [['الشغل المبذول ضد المقاومة = طاقة الحركة المفقودة', 'Work done against the resistance = kinetic energy lost'], [`\`F = ${f(E)}/${d / 100} = ${f(F)}\` نيوتن`, `\`F = ${f(E)}/${d / 100} = ${f(F)}\` N`]],
      essay: [num(['طاقة حركة الرصاصة', 'Kinetic energy of the bullet'], 'J', E, 2), num(['متوسط المقاومة', 'Average resistance'], 'N', F, 2, ([e]) => e / (d / 100))],
    };
  }),
  numeric('max-speed', 'work', 0.2, (r) => {
    const P = r.pick([20, 30, 40]); const R = r.pick([1000, 1500, 2000]); const v = (P * 1000) / R;
    return {
      stem: [`سيارة أقصى قدرة لمحركها \`${P}\` كيلووات تتحرك على طريق أفقي ضد مقاومات \`${R}\` نيوتن. ما أقصى سرعة لها بالكم/س؟`, `A car with maximum power \`${P}\` kW travels on a level road against a resistance of \`${R}\` N. What is its maximum speed in km/h?`],
      unit: 'kmh', answer: v * 3.6, wrong: [[v, 'unit'], [(R * 3.6) / P, 'inverse'], [v / 3.6, 'unit']],
      solution: [['عند أقصى سرعة: قوة المحرك = المقاومة', 'At maximum speed the engine force equals the resistance'], [`\`v = P/R = ${P * 1000}/${R} = ${f(v)}\` م/ث \`= ${f(v * 3.6)}\` كم/س`, `\`v = P/R = ${P * 1000}/${R} = ${f(v)}\` m/s \`= ${f(v * 3.6)}\` km/h`]],
      essay: [num(['القدرة بالوات', 'Power in watts'], 'W', P * 1000), num(['أقصى سرعة بالمتر/ث', 'Maximum speed in m/s'], 'mps', v, 1, ([w]) => w / R), num(['أقصى سرعة بالكم/س', 'Maximum speed in km/h'], 'kmh', v * 3.6, 1, ([, s]) => s * 3.6)],
    };
  }),
];
