import type { Concept, L, SubjectId } from './types';

const c = (id: string, subject: SubjectId, weight: number, prereqs: string[], ar: string, en: string, ruleAr: string, ruleEn: string): Concept => ({ id, subject, weight, prereqs, name: { ar, en }, rule: { ar: ruleAr, en: ruleEn } });

export const subjects: Record<SubjectId, L> = {
  physics: { ar: 'الفيزياء', en: 'Physics' },
  chemistry: { ar: 'الكيمياء', en: 'Chemistry' },
  biology: { ar: 'الأحياء', en: 'Biology' },
  math: { ar: 'الرياضيات البحتة', en: 'Pure mathematics' },
  mechanics: { ar: 'الرياضيات التطبيقية', en: 'Applied mathematics' },
};

export const subjectIds = Object.keys(subjects) as SubjectId[];

export const concepts: Concept[] = [
  c('ohm', 'physics', 2, [], 'قانون أوم والمقاومة', 'Ohm’s law and resistance', '`R = ρL/A` و`V = IR` و`P = V²/R`', '`R = ρL/A`, `V = IR`, `P = V²/R`'),
  c('circuits', 'physics', 3, ['ohm'], 'توصيل المقاومات والدائرة المغلقة', 'Resistor networks and closed circuits', '`I = E/(R + r)` وفرق الجهد بين قطبي العمود `V = E − Ir`', '`I = E/(R + r)` and terminal voltage `V = E − Ir`'),
  c('kirchhoff', 'physics', 2, ['circuits'], 'قانونا كيرشوف', 'Kirchhoff’s laws', '`ΣI = 0` عند العقدة و`ΣE = ΣIR` في المسار المغلق', '`ΣI = 0` at a junction and `ΣE = ΣIR` around a loop'),
  c('magnetism', 'physics', 3, ['ohm'], 'المجال المغناطيسي للتيار والقوة المغناطيسية', 'Magnetic field of a current and magnetic force', 'سلك `B = μI/2πd`، لولبي `B = μNI/L`، قوة `F = BIL sinθ`', 'Wire `B = μI/2πd`, solenoid `B = μNI/L`, force `F = BIL sinθ`'),
  c('meters', 'physics', 2, ['magnetism', 'circuits'], 'أجهزة القياس الكهربي', 'Electrical meters', 'مجزئ التيار `Rs = IgRg/(I − Ig)` ومضاعف الجهد `Rm = V/Ig − Rg`', 'Shunt `Rs = IgRg/(I − Ig)`, multiplier `Rm = V/Ig − Rg`'),
  c('induction', 'physics', 3, ['magnetism'], 'الحث الكهرومغناطيسي والمولد والمحول', 'Induction, generators, transformers', '`emf = −NΔΦ/Δt` و`emf = NBAω sinθ`', '`emf = −NΔΦ/Δt` and `emf = NBAω sinθ`'),
  c('ac', 'physics', 3, ['induction', 'circuits'], 'دوائر التيار المتردد', 'Alternating-current circuits', '`Z = √(R² + (XL − XC)²)` والرنين `f = 1/(2π√(LC))`', '`Z = √(R² + (XL − XC)²)`, resonance `f = 1/(2π√(LC))`'),
  c('quantum', 'physics', 2, [], 'ازدواجية الموجة والجسيم', 'Wave–particle duality', '`E = hν = Ew + KE` و`λ = h/mv`', '`E = hν = Ew + KE` and `λ = h/mv`'),
  c('atom', 'physics', 2, ['quantum'], 'الأطياف الذرية والأشعة السينية', 'Atomic spectra and X-rays', '`En = −13.6/n²` إلكترون فولت و`ΔE = hν`', '`En = −13.6/n²` eV and `ΔE = hν`'),
  c('laser', 'physics', 1, ['atom'], 'الليزر', 'Lasers', 'انبعاث مستحث + إسكان معكوس = فوتونات مترابطة متوازية بطول موجي واحد', 'Stimulated emission + population inversion = coherent, parallel, single-wavelength light'),
  c('electronics', 'physics', 2, ['circuits'], 'الترانزستور والبوابات المنطقية', 'Transistors and logic gates', '`IE = IC + IB` و`βe = IC/IB`', '`IE = IC + IB` and `βe = IC/IB`'),

  c('mole', 'chemistry', 2, [], 'المول والحساب الكيميائي', 'The mole and stoichiometry', '`n = m/M` ثم نسبة المعاملات في المعادلة الموزونة', '`n = m/M`, then the balanced-equation ratio'),
  c('transition', 'chemistry', 2, [], 'العناصر الانتقالية', 'Transition elements', 'تخرج إلكترونات `4s` قبل `3d`، واللون والعزم من الإلكترونات المفردة', '`4s` leaves before `3d`; colour and moment come from unpaired electrons'),
  c('analysis', 'chemistry', 3, ['mole'], 'التحليل الكيميائي', 'Chemical analysis', '`MaVa/na = MbVb/nb` عند نقطة التكافؤ', '`MaVa/na = MbVb/nb` at equivalence'),
  c('cations', 'chemistry', 1, ['analysis'], 'الكشف عن الكاتيونات', 'Detecting cations', 'لكل مجموعة تحليلية كاشف، ثم لون الراسب وذوبانه يحددان الكاتيون', 'Each analytical group has a reagent; the precipitate’s colour and solubility name the cation'),
  c('equilibrium', 'chemistry', 3, ['mole'], 'الاتزان الكيميائي', 'Chemical equilibrium', '`Kc` = نواتج ÷ متفاعلات، كلٌ مرفوع لمعامله', '`Kc` = products ÷ reactants, each raised to its coefficient'),
  c('ionic', 'chemistry', 3, ['equilibrium'], 'الاتزان الأيوني', 'Ionic equilibrium', '`[H⁺] = √(Ka·C)` و`pH + pOH = 14`', '`[H⁺] = √(Ka·C)` and `pH + pOH = 14`'),
  c('electrochem', 'chemistry', 3, ['mole'], 'الكيمياء الكهربية', 'Electrochemistry', '`E = E(كاثود) − E(أنود)` و`m = I·t·M/(z·96500)`', '`E = E(cathode) − E(anode)` and `m = I·t·M/(z·96500)`'),
  c('organic', 'chemistry', 4, [], 'الكيمياء العضوية', 'Organic chemistry', 'اعرف العائلة أولًا ثم ظروف التفاعل ثم الناتج', 'Name the family, then the conditions, then the product'),

  c('support', 'biology', 2, [], 'الدعامة والحركة', 'Support and movement', 'الخيوط تنزلق ولا تقصر: المنطقة `A` ثابتة و`I` تقصر', 'Filaments slide, they do not shorten: the `A` band is fixed, the `I` band narrows'),
  c('hormones', 'biology', 2, [], 'التنسيق الهرموني', 'Hormonal control', 'حدد الغدة، ثم زيادة أم نقص، ثم العمر', 'Name the gland, then excess or lack, then the age'),
  c('reproduction', 'biology', 3, [], 'التكاثر في الكائنات الحية', 'Reproduction', 'الجاميتات `n` والزيجوت `2n` والإندوسبرم `3n`', 'Gametes `n`, zygote `2n`, endosperm `3n`'),
  c('immunity', 'biology', 2, [], 'المناعة', 'Immunity', 'نشطة: الجسم يصنع الأجسام المضادة. سلبية: تُعطى له جاهزة', 'Active: the body makes antibodies. Passive: it receives them'),
  c('dna', 'biology', 3, [], 'الحمض النووي DNA', 'DNA', '`A = T` و`G = C` والتضاعف شبه محافظ', '`A = T`, `G = C`, and replication is semi-conservative'),
  c('protein', 'biology', 3, ['dna'], 'الأحماض النووية وتخليق البروتين', 'RNA and protein synthesis', 'كل 3 نيوكليوتيدات كودون، وكودون الوقف لا يشفر لحمض أميني', 'Every 3 nucleotides make a codon; a stop codon codes for no amino acid'),

  c('algebra', 'math', 1, [], 'الأسس واللوغاريتمات', 'Exponents and logarithms', '`log(xy) = log x + log y` و`log xⁿ = n log x`', '`log(xy) = log x + log y`, `log xⁿ = n log x`'),
  c('counting', 'math', 1, [], 'مبدأ العد والتباديل والتوافيق', 'Counting, permutations, combinations', '`ⁿCᵣ = n!/(r!(n−r)!)` والترتيب يعني تباديل', '`ⁿCᵣ = n!/(r!(n−r)!)`; order means permutation'),
  c('binomial', 'math', 2, ['counting', 'algebra'], 'نظرية ذات الحدين', 'Binomial theorem', '`T₍ᵣ₊₁₎ = ⁿCᵣ aⁿ⁻ʳ bʳ`', '`T₍ᵣ₊₁₎ = ⁿCᵣ aⁿ⁻ʳ bʳ`'),
  c('complex', 'math', 2, ['algebra'], 'الأعداد المركبة وديموافر', 'Complex numbers and De Moivre', '`zⁿ = rⁿ(cos nθ + i sin nθ)`', '`zⁿ = rⁿ(cos nθ + i sin nθ)`'),
  c('vectors', 'math', 3, [], 'المتجهات والمستقيمات والمستويات', 'Vectors, lines, planes', '`A·B = 0` للتعامد، والمسافة `|ax+by+cz+d|/√(a²+b²+c²)`', '`A·B = 0` when perpendicular; distance `|ax+by+cz+d|/√(a²+b²+c²)`'),
  c('derivative', 'math', 3, ['algebra'], 'الاشتقاق', 'Differentiation', '`d(uⁿ)/dx = n uⁿ⁻¹ · du/dx`', '`d(uⁿ)/dx = n uⁿ⁻¹ · du/dx`'),
  c('derivative-apps', 'math', 3, ['derivative'], 'تطبيقات الاشتقاق', 'Applications of derivatives', '`f′ = 0` ثم اختبر إشارة `f″`', '`f′ = 0`, then test the sign of `f″`'),
  c('integral', 'math', 3, ['derivative'], 'التكامل وتطبيقاته', 'Integration and its applications', '`∫(ax+b)ⁿ dx = (ax+b)ⁿ⁺¹/(a(n+1)) + c`', '`∫(ax+b)ⁿ dx = (ax+b)ⁿ⁺¹/(a(n+1)) + c`'),

  c('friction', 'mechanics', 1, [], 'الاحتكاك', 'Friction', '`F = μR` عند وشك الحركة، وعلى المائل `μ = tanθ`', '`F = μR` at the point of moving; on an incline `μ = tanθ`'),
  c('moments', 'mechanics', 2, [], 'العزوم', 'Moments', '`M = xFy − yFx` والعمود `= |M|/|F|`', '`M = xFy − yFx`; perpendicular distance `= |M|/|F|`'),
  c('equilibrium-bodies', 'mechanics', 2, ['moments', 'friction'], 'الاتزان العام والازدواجات', 'General equilibrium and couples', 'مجموع القوى `= 0` ومجموع العزوم حول أي نقطة `= 0`', 'Forces sum to `0`, and moments about any point sum to `0`'),
  c('centroid', 'mechanics', 1, ['moments'], 'مركز الثقل', 'Centre of gravity', '`x̄ = Σmx/Σm` والجزء المفصول كتلته سالبة', '`x̄ = Σmx/Σm`; a removed part counts as negative mass'),
  c('motion', 'mechanics', 2, [], 'الحركة المستقيمة بالتفاضل والتكامل', 'Straight-line motion with calculus', '`v = ds/dt` و`a = dv/dt` والمسافة غير الإزاحة', '`v = ds/dt`, `a = dv/dt`; distance is not displacement'),
  c('newton', 'mechanics', 3, ['friction', 'motion'], 'قوانين نيوتن وتطبيقاتها', 'Newton’s laws and applications', 'محصلة القوى في اتجاه الحركة `= ma`', 'Net force along the motion `= ma`'),
  c('impulse', 'mechanics', 2, ['newton'], 'الدفع والتصادم', 'Impulse and collisions', '`I = m(v′ − v)` بالإشارات، وكمية الحركة محفوظة', '`I = m(v′ − v)` with signs; momentum is conserved'),
  c('work', 'mechanics', 2, ['newton'], 'الشغل والقدرة والطاقة', 'Work, power, and energy', '`W = ΔT` و`P = Fv`', '`W = ΔT` and `P = Fv`'),
];

export const conceptById = new Map(concepts.map((concept) => [concept.id, concept]));
export const conceptsOf = (subject: SubjectId) => concepts.filter((concept) => concept.subject === subject);
