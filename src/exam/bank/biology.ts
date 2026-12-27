import { choice, law, num, numeric, type Pair } from '../build';
import { fmt } from '../format';

const f = fmt;
const same = (text: string): Pair => [text, text];
const PAIR: Record<string, string> = { A: 'U', T: 'A', G: 'C', C: 'G' };

export const biology = [
  numeric('sarcomere', 'support', 0.6, (r) => {
    const A = r.pick([1.5, 1.6]); const rest = r.pick([2.4, 2.5, 2.6]); const contracted = r.pick([1.9, 2, 2.1]); const I = contracted - A;
    return {
      stem: [`قطعة عضلية (ساركومير) طولها \`${rest}\` ميكرومتر عند الراحة، وطول المنطقة الداكنة \`A\` فيها \`${A}\` ميكرومتر. انقبضت حتى صار طولها \`${contracted}\` ميكرومتر. ما مجموع طول نصفي المنطقة المضيئة \`I\` بعد الانقباض؟`, `A sarcomere is \`${rest}\` μm long at rest and its dark \`A\` band is \`${A}\` μm. It contracts to \`${contracted}\` μm. What is the total length of its two half \`I\` bands after contraction?`],
      unit: 'um', answer: I, wrong: [[rest - A, 'filament-shorten'], [rest - contracted, 'filament-shorten'], [A, 'filament-shorten']],
      solution: [['حسب فرضية الخيوط المنزلقة، طول المنطقة `A` ثابت لأن خيوط الميوسين لا تقصر', 'In the sliding-filament model the `A` band keeps its length because myosin filaments do not shorten'], [`\`I = ${contracted} − ${A} = ${f(I)}\` ميكرومتر`, `\`I = ${contracted} − ${A} = ${f(I)}\` μm`]],
      essay: [law(['ما الذي يحدث لطول المنطقة `A` عند الانقباض؟', 'What happens to the `A` band’s length on contraction?'], [['يبقى ثابتًا', 'It stays the same'], ['يقصر', 'It shortens'], ['يزيد', 'It lengthens']], Math.round(contracted * 10)), num(['طول `I` قبل الانقباض', '`I` before contraction'], 'um', rest - A), num(['طول `I` بعد الانقباض', '`I` after contraction'], 'um', I), num(['مقدار القصر في `I`', 'How much `I` shortened'], 'um', rest - contracted, 1, ([before, after]) => before - after)],
    };
  }),
  choice('muscle', 'support', 0, [
    { stem: ['بعد انتهاء الإشارة العصبية، يتوقف انقباض العضلة لأن إنزيم الكولين إستيريز:', 'When the nerve signal ends, contraction stops because cholinesterase:'], answer: ['يحطم الأستيل كولين في الشق التشابكي', 'Breaks down acetylcholine in the synaptic cleft'], wrong: [[['يحطم جزيئات ATP', 'Breaks down ATP'], 'neuromuscular'], [['يطلق أيونات الكالسيوم', 'Releases calcium ions'], 'neuromuscular'], [['يربط الأكتين بالميوسين', 'Links actin to myosin'], 'neuromuscular']], why: ['بتحطم الأستيل كولين تعود نفاذية غشاء الليفة العضلية لحالة الراحة.', 'Once acetylcholine is broken down, the fibre’s membrane returns to its resting permeability.'] },
    { stem: ['ما دور ATP عند انبساط العضلة؟', 'What does ATP do as a muscle relaxes?'], answer: ['فصل الروابط المستعرضة عن خيوط الأكتين', 'Detaches the cross-bridges from actin'], wrong: [[['تقصير خيوط الميوسين', 'Shortens the myosin filaments'], 'filament-shorten'], [['تحطيم الأستيل كولين', 'Breaks down acetylcholine'], 'neuromuscular'], [['لا دور له، يلزم للانقباض فقط', 'Nothing: it is needed only for contraction'], 'neuromuscular']], why: ['نقص ATP يبقي الروابط متصلة فتظل العضلة منقبضة، وهذا سبب الشد العضلي.', 'Without ATP the bridges stay attached and the muscle stays contracted, which is why cramps occur.'] },
  ]),
  choice('skeleton', 'support', -0.8, [
    { stem: ['أي مما يلي ينتمي إلى الهيكل المحوري؟', 'Which belongs to the axial skeleton?'], answer: ['القفص الصدري', 'The rib cage'], wrong: [[['الحزام الصدري', 'The pectoral girdle'], 'skeleton-parts'], [['عظم الفخذ', 'The femur'], 'skeleton-parts'], [['الحزام الحوضي', 'The pelvic girdle'], 'skeleton-parts']], why: ['المحوري: الجمجمة والعمود الفقري والقفص الصدري. الأحزمة والأطراف من الهيكل الطرفي.', 'Axial: skull, vertebral column, rib cage. Girdles and limbs are appendicular.'] },
    { stem: ['النسيج الذي يربط العظم بالعظم عند المفاصل هو:', 'The tissue that joins bone to bone at a joint is:'], answer: ['الرباط', 'A ligament'], wrong: [[['الوتر', 'A tendon'], 'skeleton-parts'], [['الغضروف', 'Cartilage'], 'skeleton-parts'], [['العضلة', 'Muscle'], 'skeleton-parts']], why: ['الرباط: عظم بعظم. الوتر: عضلة بعظم.', 'Ligament: bone to bone. Tendon: muscle to bone.'] },
  ]),

  choice('hormone-action', 'hormones', 0.1, [
    { stem: ['ارتفع سكر الدم بعد وجبة. ما الاستجابة الهرمونية الطبيعية؟', 'Blood glucose rises after a meal. What is the normal hormonal response?'], answer: ['تزيد خلايا بيتا إفراز الإنسولين', 'Beta cells release more insulin'], wrong: [[['تزيد خلايا ألفا إفراز الجلوكاجون', 'Alpha cells release more glucagon'], 'opposite-hormone'], [['يزيد إفراز الأدرينالين', 'More adrenaline is released'], 'opposite-hormone'], [['يقل إفراز الإنسولين', 'Insulin release falls'], 'opposite-hormone']], why: ['الإنسولين يخفض السكر بإدخاله الخلايا وتخزينه جليكوجين؛ والجلوكاجون يفعل العكس.', 'Insulin lowers glucose by moving it into cells and storing it as glycogen; glucagon does the reverse.'] },
    { stem: ['انخفض تركيز الكالسيوم في الدم. الهرمون الذي يعيده لطبيعته هو:', 'Blood calcium falls. Which hormone restores it?'], answer: ['الباراثورمون', 'Parathormone'], wrong: [[['الكالسيتونين', 'Calcitonin'], 'opposite-hormone'], [['الثيروكسين', 'Thyroxine'], 'opposite-hormone'], [['الألدوستيرون', 'Aldosterone'], 'opposite-hormone']], why: ['الباراثورمون يسحب الكالسيوم من العظام إلى الدم، والكالسيتونين يخفضه في الدم.', 'Parathormone draws calcium from bone into the blood; calcitonin lowers it.'] },
    { stem: ['شخص يخرج كميات كبيرة من بول مخفف مع مستوى سكر طبيعي. السبب المرجح نقص:', 'Someone passes large volumes of dilute urine with normal blood glucose. The likely cause is a lack of:'], answer: ['الهرمون المضاد لإدرار البول ADH', 'Antidiuretic hormone (ADH)'], wrong: [[['الإنسولين', 'Insulin'], 'gland-disorder'], [['الجلوكاجون', 'Glucagon'], 'gland-disorder'], [['الباراثورمون', 'Parathormone'], 'gland-disorder']], why: ['ADH يزيد إعادة امتصاص الماء في النفرون. نقص الإنسولين كان سيرفع سكر الدم.', 'ADH increases water reabsorption in the nephron. A lack of insulin would have raised blood glucose.'] },
  ]),
  choice('hormone-disorder', 'hormones', 0.3, [
    { stem: ['زيادة إفراز هرمون النمو بعد البلوغ تسبب:', 'Excess growth hormone after puberty causes:'], answer: ['الأكروميجالي', 'Acromegaly'], wrong: [[['العملقة', 'Gigantism'], 'disorder-age'], [['القزامة', 'Dwarfism'], 'disorder-age'], [['الميكسوديما', 'Myxoedema'], 'gland-disorder']], why: ['بعد البلوغ لا يزيد طول العظام، فتتضخم أطرافها. الزيادة في الطفولة تسبب العملقة.', 'After puberty bones no longer lengthen, so their ends enlarge. In childhood the excess causes gigantism.'] },
    { stem: ['نقص حاد في الثيروكسين عند شخص بالغ يسبب:', 'A severe lack of thyroxine in an adult causes:'], answer: ['الميكسوديما', 'Myxoedema'], wrong: [[['القماءة (الكريتينزم)', 'Cretinism'], 'disorder-age'], [['التضخم الجحوظي', 'Exophthalmic goitre'], 'opposite-hormone'], [['الأكروميجالي', 'Acromegaly'], 'gland-disorder']], why: ['نفس النقص في الطفولة يسبب القماءة؛ أما التضخم الجحوظي فسببه زيادة الإفراز.', 'The same lack in childhood causes cretinism; exophthalmic goitre comes from an excess.'] },
  ]),

  numeric('gametes', 'reproduction', 0, (r) => {
    const n = r.pick([10, 20, 25, 40, 50]);
    return {
      stem: [`كم حيوانًا منويًا ينتج من \`${n}\` خلية منوية أولية بعد اكتمال الانقسام الميوزي والتشكل؟`, `How many sperm form from \`${n}\` primary spermatocytes after meiosis and differentiation?`],
      unit: '', answer: 4 * n, wrong: [[2 * n, 'meiosis-count'], [n, 'sperm-ovum'], [8 * n, 'meiosis-count']],
      solution: [['كل خلية منوية أولية تعطي 2 ثانوية ثم 4 طلائع منوية', 'Each primary spermatocyte gives 2 secondary cells, then 4 spermatids'], same(`\`4 × ${n} = ${4 * n}\``)],
      essay: [num(['عدد الخلايا المنوية الثانوية', 'Secondary spermatocytes'], '', 2 * n), num(['عدد الحيوانات المنوية', 'Sperm'], '', 4 * n, 1, ([x]) => 2 * x), num([`عدد البويضات الناتجة لو كانت \`${n}\` خلية بيضية أولية`, `Ova, had these been \`${n}\` primary oocytes`], '', n)],
    };
  }),
  numeric('endosperm', 'reproduction', 0.5, (r) => {
    const n = r.pick([7, 8, 10, 12]);
    return {
      stem: [`نبات زهري عدد الصبغيات في خلايا ورقته \`${2 * n}\`. كم صبغيًا في خلية من نسيج الإندوسبرم في بذرته؟`, `A flowering plant has \`${2 * n}\` chromosomes in its leaf cells. How many are in an endosperm cell of its seed?`],
      unit: '', answer: 3 * n, wrong: [[2 * n, 'ploidy'], [n, 'ploidy'], [4 * n, 'ploidy']],
      solution: [['الإندوسبرم ناتج اندماج نواة ذكرية `n` مع نواتي الكيس الجنيني `2n` فهو `3n`', 'Endosperm is a male nucleus `n` fused with the two polar nuclei `2n`, so it is `3n`'], same(`\`3 × ${n} = ${3 * n}\``)],
      essay: [num(['عدد صبغيات حبة اللقاح `n`', 'Chromosomes in a pollen nucleus `n`'], '', n), num(['عدد صبغيات الزيجوت', 'Chromosomes in the zygote'], '', 2 * n, 1, ([x]) => 2 * x), num(['عدد صبغيات الإندوسبرم', 'Chromosomes in the endosperm'], '', 3 * n, 1, ([x]) => 3 * x)],
    };
  }),
  choice('cycle', 'reproduction', 0.2, [
    { stem: ['الهرمون الذي يؤدي ارتفاعه المفاجئ إلى التبويض هو:', 'A sudden rise in which hormone triggers ovulation?'], answer: ['LH', 'LH'], wrong: [[same('FSH'), 'cycle-hormones'], [['البروجسترون', 'Progesterone'], 'cycle-hormones'], [['الريلاكسين', 'Relaxin'], 'cycle-hormones']], why: ['FSH ينضج حويصلة جراف، وLH يفجرها ويكوّن الجسم الأصفر.', 'FSH matures the Graafian follicle; LH ruptures it and forms the corpus luteum.'] },
    { stem: ['إذا لم يحدث إخصاب ينزل الطمث نتيجة:', 'Without fertilisation, menstruation follows because:'], answer: ['ضمور الجسم الأصفر ونقص البروجسترون', 'The corpus luteum shrinks and progesterone falls'], wrong: [[['زيادة إفراز البروجسترون', 'Progesterone rises'], 'cycle-hormones'], [['زيادة إفراز LH', 'LH rises'], 'cycle-hormones'], [['نمو حويصلة جراف جديدة', 'A new Graafian follicle grows'], 'cycle-hormones']], why: ['البروجسترون يحافظ على بطانة الرحم، فإذا قل تهدمت.', 'Progesterone maintains the uterine lining; when it falls the lining breaks down.'] },
  ]),

  choice('immune-type', 'immunity', 0.1, [
    { stem: ['مصل يحتوي على أجسام مضادة جاهزة أُعطي لمصاب بلدغة ثعبان. نوع المناعة:', 'A snake-bite victim receives serum with ready-made antibodies. This immunity is:'], answer: ['مكتسبة سلبية', 'Acquired passive'], wrong: [[['مكتسبة نشطة', 'Acquired active'], 'active-passive'], [['فطرية (طبيعية)', 'Innate'], 'active-passive'], [['خلوية بالخلايا التائية', 'Cell-mediated by T cells'], 'active-passive']], why: ['الجسم لم يصنع الأجسام المضادة بنفسه، فالحماية سريعة لكنها مؤقتة ولا تترك خلايا ذاكرة.', 'The body did not make the antibodies, so protection is fast but brief and leaves no memory cells.'] },
    { stem: ['لماذا تكون الاستجابة المناعية الثانوية أسرع من الأولية؟', 'Why is a secondary immune response faster than the primary one?'], answer: ['لوجود خلايا الذاكرة', 'Memory cells are present'], wrong: [[['لزيادة عدد خلايا الدم الحمراء', 'There are more red blood cells'], 'immune-cells'], [['لأن الجلد أصبح أكثر سمكًا', 'The skin has thickened'], 'immune-cells'], [['لأن الميكروب أصبح أضعف', 'The microbe has weakened'], 'active-passive']], why: ['خلايا الذاكرة البائية والتائية تتعرف على نفس الأنتيجين وتنشط بسرعة.', 'Memory B and T cells recognise the same antigen and activate quickly.'] },
  ]),
  choice('immune-cells', 'immunity', 0.3, [
    { stem: ['أي الخلايا تنتج الأجسام المضادة؟', 'Which cells produce antibodies?'], answer: ['الخلايا البلازمية', 'Plasma cells'], wrong: [[['الخلايا التائية السامة', 'Cytotoxic T cells'], 'immune-cells'], [['الخلايا البلعمية الكبيرة', 'Macrophages'], 'immune-cells'], [['الخلايا القاتلة الطبيعية', 'Natural killer cells'], 'immune-cells']], why: ['الخلايا البائية المنشطة تتمايز إلى خلايا بلازمية تنتج الأجسام المضادة.', 'Activated B cells differentiate into plasma cells, which make antibodies.'] },
    { stem: ['خلايا الجسم المصابة بفيروس تحمي الخلايا السليمة المجاورة بإفراز:', 'Virus-infected cells protect healthy neighbours by releasing:'], answer: ['الإنترفيرونات', 'Interferons'], wrong: [[['الهيستامين', 'Histamine'], 'immune-cells'], [['الأجسام المضادة', 'Antibodies'], 'immune-cells'], [['البيرفورين', 'Perforin'], 'immune-cells']], why: ['الإنترفيرونات تحفز الخلايا المجاورة على إنتاج إنزيمات تثبط تضاعف الفيروس.', 'Interferons prompt neighbouring cells to make enzymes that block viral replication.'] },
  ]),

  numeric('dna-percent', 'dna', -0.1, (r) => {
    const A = r.pick([15, 18, 20, 22, 28, 30, 35]);
    return {
      stem: [`نسبة الأدينين في جزيء DNA مزدوج الشريط \`${A}%\`. ما نسبة الجوانين؟`, `Adenine makes up \`${A}%\` of a double-stranded DNA molecule. What percentage is guanine?`],
      unit: 'pct', answer: 50 - A, wrong: [[A, 'base-pairing'], [100 - 2 * A, 'half-pair'], [100 - A, 'half-pair']],
      solution: [same('`A = T`, `G = C`'), same(`\`G = (100 − 2×${A})/2 = ${50 - A}%\``)],
      essay: [num(['نسبة الثايمين', 'Percentage of thymine'], 'pct', A), num(['مجموع نسبتي الجوانين والسيتوزين', 'Guanine and cytosine together'], 'pct', 100 - 2 * A, 1, ([t]) => 100 - A - t), num(['نسبة الجوانين', 'Percentage of guanine'], 'pct', 50 - A, 1, ([, gc]) => gc / 2)],
    };
  }),
  numeric('dna-length', 'dna', 0.5, (r) => {
    const turns = r.pick([20, 30, 50, 100]); const N = turns * 20;
    return {
      stem: [`قطعة DNA مزدوجة الشريط بها \`${N}\` نيوكليوتيدة. كم طولها إذا كانت المسافة بين كل زوجين متتاليين من القواعد \`0.34\` نانومتر؟`, `A piece of double-stranded DNA has \`${N}\` nucleotides. How long is it if successive base pairs are \`0.34\` nm apart?`],
      unit: 'nm', answer: (N / 2) * 0.34, wrong: [[N * 0.34, 'strand-count'], [turns * 0.34, 'strand-count'], [N * 3.4, 'unit']],
      solution: [[`أزواج القواعد \`= ${N}/2 = ${N / 2}\``, `Base pairs \`= ${N}/2 = ${N / 2}\``], [`الطول \`= ${N / 2}×0.34 = ${f((N / 2) * 0.34)}\` نانومتر`, `Length \`= ${N / 2}×0.34 = ${f((N / 2) * 0.34)}\` nm`]],
      essay: [num(['عدد أزواج القواعد', 'Base pairs'], '', N / 2), num(['عدد اللفات (10 أزواج في اللفة)', 'Turns (10 pairs per turn)'], '', turns, 1, ([p]) => p / 10), num(['الطول', 'Length'], 'nm', (N / 2) * 0.34, 1, ([p]) => p * 0.34)],
    };
  }),
  choice('dna-replication', 'dna', 0.2, [
    { stem: ['تضاعف DNA شبه محافظ، أي أن كل جزيء جديد يحتوي على:', 'DNA replication is semi-conservative, meaning each new molecule has:'], answer: ['شريط قديم وشريط جديد', 'One old and one new strand'], wrong: [[['شريطين جديدين', 'Two new strands'], 'semi-conservative'], [['شريطين قديمين', 'Two old strands'], 'semi-conservative'], [['قطعًا مختلطة على الشريطين', 'Mixed fragments on both strands'], 'semi-conservative']], why: ['ينفصل الشريطان ويعمل كل منهما قالبًا لشريط مكمل جديد.', 'The strands separate and each is a template for a new partner.'] },
    { stem: ['إنزيم يكسر الروابط الهيدروجينية بين شريطي DNA عند التضاعف:', 'Which enzyme breaks the hydrogen bonds between DNA strands during replication?'], answer: ['اللولب', 'Helicase'], wrong: [[['بلمرة DNA', 'DNA polymerase'], 'enzymes'], [['الربط', 'Ligase'], 'enzymes'], [['ديوكسي ريبونيوكليز', 'Deoxyribonuclease'], 'enzymes']], why: ['اللولب يفصل الشريطين، والبلمرة تضيف النيوكليوتيدات، والربط يصل القطع.', 'Helicase separates the strands, polymerase adds nucleotides, ligase joins fragments.'] },
  ]),

  numeric('mrna-length', 'protein', 0.4, (r) => {
    const aa = r.pick([50, 60, 100, 120, 200]);
    return {
      stem: [`عديد ببتيد به \`${aa}\` حمضًا أمينيًا. ما أقل عدد نيوكليوتيدات في الجزء المترجم من mRNA شاملًا كودون الوقف؟`, `A polypeptide has \`${aa}\` amino acids. What is the smallest number of nucleotides in the translated part of its mRNA, stop codon included?`],
      unit: '', answer: 3 * aa + 3, wrong: [[3 * aa, 'stop-codon'], [aa + 1, 'codon-triplet'], [6 * aa + 6, 'strand-count']],
      solution: [[`الكودونات \`= ${aa} + 1 = ${aa + 1}\``, `Codons \`= ${aa} + 1 = ${aa + 1}\``], same(`\`${aa + 1} × 3 = ${3 * aa + 3}\``)],
      essay: [num(['عدد الكودونات شاملًا كودون الوقف', 'Codons, stop included'], '', aa + 1), num(['عدد نيوكليوتيدات mRNA', 'mRNA nucleotides'], '', 3 * aa + 3, 1, ([c]) => 3 * c), num(['عدد نيوكليوتيدات DNA المقابلة (الشريطان)', 'Matching DNA nucleotides (both strands)'], '', 6 * aa + 6, 1, ([, m]) => 2 * m), num(['عدد الروابط الببتيدية', 'Peptide bonds'], '', aa - 1)],
    };
  }),
  choice('transcribe', 'protein', 0.3, (r) => {
    const bases = ['A', 'T', 'G', 'C']; const dna = Array.from({ length: 6 }, (_, i) => (i === 0 ? r.pick(['A', 'G']) : i === 1 ? 'T' : i === 2 ? 'A' : r.pick(bases)));
    const rna = dna.map((base) => PAIR[base]).join(''); const show = (text: string) => same(`\`${text}\``);
    const withT = rna.replaceAll('U', 'T'); const copy = dna.join('').replaceAll('T', 'U'); const reversed = [...rna].reverse().join('');
    const used = new Set([rna]); const wrong: Array<[Pair, string]> = [];
    ([[withT, 'uracil'], [copy, 'base-pairing'], [reversed, 'strand-direction'], [dna.join(''), 'uracil'], [[...copy].reverse().join(''), 'strand-direction'], [[...withT].reverse().join(''), 'uracil']] as const).forEach(([text, slip]) => { if (wrong.length < 3 && !used.has(text)) { used.add(text); wrong.push([show(text), slip]); } });
    return {
      stem: [`شريط DNA القالب \`3'-${dna.join('')}-5'\`. ما تتابع mRNA الناتج من \`5'\` إلى \`3'\`؟`, `The DNA template strand is \`3'-${dna.join('')}-5'\`. What mRNA forms, read \`5'\` to \`3'\`?`],
      answer: show(rna), wrong, why: ['يقابل `A` في القالب `U`، و`T` يقابله `A`، و`G` يقابله `C`، و`C` يقابله `G`.', 'Template `A` pairs with `U`, `T` with `A`, `G` with `C`, and `C` with `G`.'],
    };
  }),
  choice('rna-roles', 'protein', 0, [
    { stem: ['أي نوع من RNA يحمل الأحماض الأمينية إلى الريبوسوم؟', 'Which RNA carries amino acids to the ribosome?'], answer: ['الناقل tRNA', 'tRNA'], wrong: [[['الرسول mRNA', 'mRNA'], 'rna-types'], [['الريبوسومي rRNA', 'rRNA'], 'rna-types'], [['شريط DNA القالب', 'The DNA template'], 'rna-types']], why: ['tRNA له موقع يرتبط بالحمض الأميني ومقابل كودون يتعرف على mRNA.', 'tRNA has a site for the amino acid and an anticodon that reads the mRNA.'] },
    { stem: ['الشفرة الوراثية `AUG` هي كودون:', 'The codon `AUG` is:'], answer: ['البدء، ويشفر للميثيونين', 'The start codon, coding for methionine'], wrong: [[['الوقف، ولا يشفر لحمض أميني', 'A stop codon coding for nothing'], 'stop-codon'], [['البدء، ولا يشفر لحمض أميني', 'The start codon, coding for nothing'], 'stop-codon'], [['الوقف، ويشفر للميثيونين', 'A stop codon coding for methionine'], 'stop-codon']], why: ['كودونات الوقف هي `UAA` و`UAG` و`UGA` ولا تشفر لأي حمض أميني.', 'The stop codons are `UAA`, `UAG`, and `UGA`; they code for no amino acid.'] },
  ]),
];
