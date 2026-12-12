/* 教科別の記号キーボード。専用キーボードの「数式・記号」タブを置き換える。
   各カテゴリは文字列（1文字ずつ）または [開始, 終了] のコードポイント範囲の配列。未割り当てのコードは自動で除外する。 */
(() => {
'use strict';
if (typeof kbRefresh !== 'function') return;
const R = (a, b) => [a, b];
const S = (s) => Array.from(s.replace(/\s+/g, ''));
const GREEK_U = R(0x391, 0x3A9), GREEK_L = R(0x3B1, 0x3C9);

const CATS = [
  { id: '基本', items: ['0123456789', '＋−×÷=≠≈≡≦≧<>≤≥±∓√∛∜!%‰°′″()[]{}⟨⟩|‖/\\^_・、。∞∝∴∵²³ⁿ½⅓¼¾πΔ∠⊥∥△□○◇…⋯⋮⋱'] },
  { id: '数学', items: ['∑∏∐∫∬∭∮∯∂∇∆∞ℝℕℤℚℂℙ∈∉∋∌⊂⊃⊆⊇⊄⊅∪∩∅∖∀∃∄¬∧∨⊕⊗⊖⊙⇒⇔⟹⟺∘∙⋅∣∤≪≫≅≃∼≒≓∟∡∢⊿⌒⌊⌋⌈⌉ℓℏℯ ⅈⅉ°′″‰‱∝∴∵∎□■±∓×÷√∛∜≠≈≡≢≤≥≦≧≨≩≲≳'] },
  { id: '集合・論理', items: [R(0x2200, 0x22FF), R(0x2A00, 0x2AFF)] },
  { id: '図形・幾何', items: ['∠∡∢⊥∥∦⊿△▲▽▼□■◇◆○●◎⌒⌓⌔∟⟂⟀≅≃∽∼≒⊾⊿°′″⌀∅Ø', R(0x25A0, 0x25FF), '∴∵∽≡≢≈'] },
  { id: '微積・解析', items: ['∫∬∭∮∯∰∱∲∳∂∇∆∑∏∐∞lim→⟶↦∝∈ℝℂℕ∀∃⌊⌋⌈⌉′″‴ˆ˜¯ˇ˙¨ẋẍ|‖⟨⟩⟦⟧ΔδεηθλμνξπρσφχψωΩ'] },
  { id: '確率・統計', items: ['∑∏Σσμ′ρχΧ≈≒≡∝∈∉∩∪∅∖ℙℰ¬∧∨!ⁿ₀₁₂₃₄₅₆₇₈₉ₙₖᵢⱼ⁻¹²³½⅓⅔¼¾‰%±∓√∞≤≥≦≧<>≪≫x̄ȳσ²'] },
  { id: '行列・ベクトル', items: ['→←↑↓↔⃗⃑⃖⃡·⋅×∘∙⊗⊕⊥∥∠∇∂∮⟨⟩⎡⎢⎣⎤⎥⎦⎛⎜⎝⎞⎟⎠⎧⎨⎩⎫⎬⎭⎰⎱‖|ᵀ†‡∑∏±√∞ ᵗ⁻¹'] },
  { id: '物理', items: [GREEK_U, GREEK_L, 'ϑϕϖϱςϵϰ', 'Å℧ΩℏħℓℯµΔ∇∂∮∯∫∬∑∏∝≈≒≡≠±∓×÷√∞→⃗⃑⇄⇌↑↓↔⇒⇔·⋅∘°′″℃℉ᵒ‰ ⁻¹²³₀₁₂₃₄₅₆₇₈₉ₐₑₒₓₙₘₖ⊥∥∠⊙⊗⊕⊖☢☣⚛⚡⏚⏛⏦⎓⌁⏧'] },
  { id: '化学', items: ['₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾→←↔⇄⇌⇋⟶⟵⟷↑↓⇑⇓⇒⇔⟹⟺Δδ°′″℃℉±≈≒≡≠≦≧<>∝·•∙⊕⊖⨁⨂⊙⊗α β γ δ ε σ π ν λ μ ηΩ', 'ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ', '─│═║≡┃╱╲⌬⏣⬡⬢⬣◯○●◌⚗⚛☢☣⚠☠♨†‡*‰%㏖㏕㏙㏗'] },
  { id: '生物・地学', items: ['♂♀⚥⚤⚢⚣×→←↑↓↔⇄⇌↗↘↙↖±∞≈≒≠≤≥°′″℃℉‰%㎜㎝㎞㎡㎥㎖㎘㏄㍱㎪㎫㎩㏈㏉㎐㎑㎒㎓㎰㎱㎲㎳㎴㎵㎶㎷㎸㎹㎺㎻㎼㎽㎾㎿㏀㏁Δδσπλμθφωα β γ', '☉☽☾☿♀♁♂♃♄♅♆♇⛢⚳⚴⚵⚶☄✦✧★☆⚝☁☂☃⛅⛈❄☀⚡⛰⛱⛲⛩⛪⛽⛵⚓✈♨🌋🌊🌐🌍🌎🌏🌙🌞🌡🌀🌪', '▲▽△▼□■◇◆○●∆∇⌀∠∟'] },
  { id: '英語・言語', items: [R(0x0250, 0x02AF), R(0x02B0, 0x02FF), 'æɑɒɔəɚɛɜɝɪʊʌʃʒθðŋɡʔɾˈˌːˑʰʷ˞ʲˠˤ̃̈̊', R(0xC0, 0xFF), R(0x100, 0x17F), '¡¿«»“”‘’‚„‹›‽⁇⁈⁉—–‐‑…•·†‡§¶©®™€£¥¢₩₹₽฿'] },
  { id: '国語・古典', items: ['「」『』（）〔〕［］｛｝〈〉《》【】〖〗〘〙〚〛‥…・ー〜～―—‐※〃々〆〇ヽヾゝゞ゛゜゠〻', R(0x3190, 0x319F), '◎○●△▲□■◇◆☆★♡♥♪♩♫♬→←↑↓⇒⇔㈱㈲㈹〒℡〠〶㊤㊥㊦㊧㊨㊟㊞㊙㊗', R(0x3220, 0x3243), R(0x3280, 0x32B0), '〡〢〣〤〥〦〧〨〩〸〹〺', '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳', '⑴⑵⑶⑷⑸⑹⑺⑻⑼⑽', '⒈⒉⒊⒋⒌⒍⒎⒏⒐⒑'] },
  { id: '社会・地図', items: ['〒♨⛩⛪⛫⛬⛭⛮⛯⛰⛱⛲⛳⛴⛵⛷⛸⛹⛺⛽☎✈⚓⚔⚖⚑⚐⚠☠☢☣♻♿⚕⚙⚒⚜✚✝✞☸☯☮♔♕♖♗♘♙✡☪☬☭☦', '↑↓←→↗↘↙↖⇒⇔㈱㈲㈹㈿〒℡№℠™©®', '¥$€£₩₹₽฿¢‰%℃℉㎞㎡㎢㏊㏋㌶㌃㌔㌘㌢㌧㌫㌻㍉㍊㍍㍑㍗㍻㍼㍽㍾㍿㋿', '■□▲△▼▽◆◇●○◎★☆※'] },
  { id: '情報', items: ['{}[]()<>/\\|&^~!#$%@_`\'";:,.?*+-=', '∧∨¬⊕⊻⊼⊽⊤⊥⇒⇔↔→←↑↓≤≥≠≈≡∈∉∪∩⊂⊃∅∀∃∑∏√∞', '⌘⌥⌃⇧⏎⌫⌦⎋⇥↵␣⏻⏏⌤⎆⎇⌨⌧⎘⎙⌚⌛⏰⏱⏲⏳', '▭▢▱⬭⬯⬮◇⌸⌺⌻⌼⌽⌾⌿⍀⍁⍂⍃⍄⍅⍆⍇⍈⍉⍊⍋⍌⍍⍎⍏⍐⍑⍒⍓⍔⍕⍖⍗⍘⍙⍚⍛⍜⍝⍞⍟⍠⍡⍢⍣⍤⍥⍦⍧⍨⍩⍪⍫⍬⍭⍮⍯⍰⍱⍲⍳⍴⍵⍶⍷⍸⍹⍺', R(0x2500, 0x257F), R(0x2580, 0x259F), '₀₁₂₃₄₅₆₇₈₉ⁿ'] },
  { id: '音楽', items: ['♩♪♫♬♭♮♯𝄞𝄟𝄠𝄡𝄢𝄣𝄤𝄥𝄦𝄪𝄫𝄐𝄑𝄒𝄓𝄔𝄕𝄖𝄗𝄘𝄙𝄚𝄛𝄜𝄝𝄀𝄁𝄂𝄃𝄄𝄅𝄆𝄇𝄈𝄉𝄊𝄋𝄌𝄍𝄎𝄏', R(0x1D100, 0x1D1FF), '‖|║╫𝆃𝆄ːˑ¦ᐸᐳ◁▷◀▶⏸⏹⏺⏭⏮⏯→↗↘↑↓≪≫'] },
  { id: '数字・番号', items: [R(0x2460, 0x24FF), R(0x2776, 0x2793), R(0x2160, 0x2188), R(0x2150, 0x215F), '〇一二三四五六七八九十百千万億兆', R(0x3021, 0x3029), R(0x3220, 0x3229), R(0x3248, 0x324F), R(0x3251, 0x325F), R(0x3280, 0x3289), R(0x32B1, 0x32BF), R(0x1F100, 0x1F10C)] },
  { id: '上付・下付', items: [R(0x2070, 0x209F), 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ', 'ᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ', 'ᵅᵝᵞᵟᵠᵡ', 'ᵢⱼᵣᵤᵥᵦᵧᵨᵩᵪ', R(0xB9, 0xB9), R(0xB2, 0xB3), R(0xBC, 0xBE)] },
  { id: 'ギリシャ・他', items: [GREEK_U, GREEK_L, 'ϑϕϖϱςϵϰϴϐϒϓϔϕϗϘϙϚϛϜϝϞϟϠϡ', 'ℵℶℷℸ', R(0x400, 0x45F), R(0x1F00, 0x1FFF)] },
  { id: '矢印', items: [R(0x2190, 0x21FF), R(0x27F0, 0x27FF), R(0x2900, 0x297F), R(0x2794, 0x27BF), R(0x2B00, 0x2B11), R(0x2B30, 0x2B4F), R(0x1F800, 0x1F8FF)] },
  { id: '単位・通貨', items: ['℃℉Å℧Ωµ°′″‰‱%㏄ℓ㍑㍗㌫㌘㌔㌢㌖㌻㌶㌃㌍㌦㌧㌀㌁㌂㌄㌅㌆㌇㌈㌉㌊㌋㌌㌎㌏㌐㌑㌒㌓㌕㌗㌙㌚㌛㌜㌝㌞㌟㌠㌡㌣㌤㌥㌨㌩㌪㌬㌭㌮㌯㌰㌱㌲㌳㌴㌵㌷㌸㌹㌺㌼㌽㌾㌿㍀㍁㍂㍃㍄㍅㍆㍇㍈㍉㍊㍋㍌㍍㍎㍏㍐㍒㍓㍔㍕㍖㍘', R(0x3371, 0x33DF), R(0x20A0, 0x20CF), '¢£¤¥$€', '№℡℠™©®℗'] },
  { id: '図形・記号', items: [R(0x2500, 0x257F), R(0x2580, 0x259F), R(0x25A0, 0x25FF), R(0x2600, 0x26FF), R(0x2700, 0x27BF), R(0x2B00, 0x2BFF)] },
  { id: '工学・建築', items: ['⌀ØøΦφ∅±°′″‰∠∟⊥∥⊿△▽□■○◎●⏚⏛⏦⎓⌖⌗⌓⌒⌭⌯⌰⌱⌲⏤⌴⏍⎍⎎⏧⏨', 'ΩΩ℧µΔδσεΣπ√∞≈≒≠≦≧≤≥', '㎜㎝㎞㎡㎢㎥㎖㎘㎎㎏㎐㎑㎒㎓㎄㎅㎆㎇㎈㎉㎊㎋㎌㎍㎎㎏㎐㏄㎪㎫㎬㎭㎮㎯㎰㎱㎲㎳㎴㎵㎶㎷㎸㎹㎺㎻㎼㎽㎾㎿㏀㏁㏂㏃㏄㏅㏆㏇㏈㏉㏊㏋㏌㏍㏎㏏㏐㏑㏒㏓㏔㏕㏖㏗㏘㏙㏚㏛㏜㏝㏞㏟', '→←↑↓↔⇒⇔↗↘↙↖⤴⤵⟲⟳↺↻', '①②③④⑤⑥⑦⑧⑨⑩', '─│┌┐└┘├┤┬┴┼═║╔╗╚╝╠╣╦╩╬', '╱╲╳⌒⏜⏝⏞⏟⏠⏡'] }
];

const BLOCKS = [
  [0x20, 0x7E, '基本ラテン'], [0xA0, 0xFF, 'ラテン1補助'], [0x100, 0x17F, 'ラテン拡張A'], [0x180, 0x24F, 'ラテン拡張B'], [0x250, 0x2AF, 'IPA拡張'],
  [0x2B0, 0x2FF, '修飾文字'], [0x300, 0x36F, '結合分音記号'], [0x370, 0x3FF, 'ギリシャ文字'], [0x400, 0x4FF, 'キリル文字'], [0x590, 0x5FF, 'ヘブライ文字'],
  [0x1D00, 0x1D7F, '音声拡張'], [0x1D80, 0x1DBF, '音声拡張補助'], [0x1DC0, 0x1DFF, '結合分音記号補助'], [0x1E00, 0x1EFF, 'ラテン拡張追加'], [0x1F00, 0x1FFF, 'ギリシャ拡張'],
  [0x2000, 0x206F, '一般句読点'], [0x2070, 0x209F, '上付き・下付き'], [0x20A0, 0x20CF, '通貨記号'], [0x20D0, 0x20FF, '記号用結合記号'], [0x2100, 0x214F, '文字様記号'],
  [0x2150, 0x218F, '数字形'], [0x2190, 0x21FF, '矢印'], [0x2200, 0x22FF, '数学記号'], [0x2300, 0x23FF, 'その他の技術用記号'], [0x2400, 0x243F, '制御機能の絵'],
  [0x2440, 0x245F, 'OCR'], [0x2460, 0x24FF, '囲み英数字'], [0x2500, 0x257F, '罫線素片'], [0x2580, 0x259F, 'ブロック要素'], [0x25A0, 0x25FF, '幾何学模様'],
  [0x2600, 0x26FF, 'その他の記号'], [0x2700, 0x27BF, '装飾記号'], [0x27C0, 0x27EF, 'その他の数学記号A'], [0x27F0, 0x27FF, '補助矢印A'], [0x2800, 0x28FF, '点字'],
  [0x2900, 0x297F, '補助矢印B'], [0x2980, 0x29FF, 'その他の数学記号B'], [0x2A00, 0x2AFF, '補助数学演算子'], [0x2B00, 0x2BFF, 'その他の記号と矢印'], [0x2C60, 0x2C7F, 'ラテン拡張C'],
  [0x2E00, 0x2E7F, '補助句読点'], [0x2F00, 0x2FDF, '康熙部首'], [0x2FF0, 0x2FFF, '漢字構成記述文字'], [0x3000, 0x303F, 'CJKの記号と句読点'], [0x3040, 0x309F, 'ひらがな'],
  [0x30A0, 0x30FF, 'カタカナ'], [0x3100, 0x312F, '注音字母'], [0x3190, 0x319F, '漢文用記号'], [0x31C0, 0x31EF, 'CJK筆画'], [0x31F0, 0x31FF, 'カタカナ拡張'],
  [0x3200, 0x32FF, '囲みCJK文字・月'], [0x3300, 0x33FF, 'CJK互換'], [0x4DC0, 0x4DFF, '易経記号'], [0xA700, 0xA71F, '声調修飾文字'], [0xA720, 0xA7FF, 'ラテン拡張D'],
  [0xFB00, 0xFB4F, '英字合字'], [0xFE00, 0xFE0F, '異体字selector'], [0xFE10, 0xFE1F, '縦書き形'], [0xFE20, 0xFE2F, '半記号結合'], [0xFE30, 0xFE4F, 'CJK互換形'],
  [0xFE50, 0xFE6F, '小字形'], [0xFF00, 0xFFEF, '半角・全角形'], [0xFFF0, 0xFFFF, '特殊'],
  [0x10100, 0x1013F, 'エーゲ数字'], [0x10140, 0x1018F, '古代ギリシャ数字'], [0x1D000, 0x1D0FF, 'ビザンチン音楽記号'], [0x1D100, 0x1D1FF, '音楽記号'], [0x1D200, 0x1D24F, '古代ギリシャ音楽記号'],
  [0x1D300, 0x1D35F, '太玄経記号'], [0x1D360, 0x1D37F, '算木数字'], [0x1D400, 0x1D7FF, '数学用英数字'], [0x1EE00, 0x1EEFF, 'アラビア数学記号'],
  [0x1F000, 0x1F02F, '麻雀牌'], [0x1F030, 0x1F09F, 'ドミノ牌'], [0x1F0A0, 0x1F0FF, 'トランプ'], [0x1F100, 0x1F1FF, '囲み英数字補助'], [0x1F200, 0x1F2FF, '囲みCJK補助'],
  [0x1F300, 0x1F5FF, '絵文字・その他の記号'], [0x1F600, 0x1F64F, '顔の絵文字'], [0x1F650, 0x1F67F, '装飾記号B'], [0x1F680, 0x1F6FF, '交通・地図記号'], [0x1F700, 0x1F77F, '錬金術記号'],
  [0x1F780, 0x1F7FF, '幾何学模様拡張'], [0x1F800, 0x1F8FF, '補助矢印C'], [0x1F900, 0x1F9FF, '補助記号と絵文字'], [0x1FA00, 0x1FA6F, 'チェス記号'], [0x1FA70, 0x1FAFF, '記号と絵文字拡張'],
  [0x1FB00, 0x1FBFF, 'レガシー計算機記号']
];

const cache = new Map();
function expand(items) {
  const out = []; const seen = new Set();
  const add = (ch) => { if (ch && !seen.has(ch)) { seen.add(ch); out.push(ch); } };
  const ok = (cp) => !(cp >= 0xD800 && cp <= 0xDFFF) && /^[^\p{Cn}\p{Cc}\p{Cs}\p{Zl}\p{Zp}]$/u.test(String.fromCodePoint(cp));
  for (const it of items) {
    if (Array.isArray(it)) { for (let cp = it[0]; cp <= it[1]; cp++) if (ok(cp)) add(String.fromCodePoint(cp)); }
    else for (const ch of S(it)) add(ch);
  }
  return out;
}
function cat(id) { if (!cache.has(id)) { const c = CATS.find((x) => x.id === id); cache.set(id, c ? expand(c.items) : []); } return cache.get(id); }
function block(i) { const k = 'b' + i; if (!cache.has(k)) { const b = BLOCKS[i]; cache.set(k, expand([[b[0], b[1]]])); } return cache.get(k); }

function defaultCat(subject) {
  const s = String(subject || '');
  if (/数学|算数|理数/.test(s)) return '数学';
  if (/物理|理科/.test(s)) return '物理';
  if (/化学|科学と人間/.test(s)) return '化学';
  if (/生物|地学/.test(s)) return '生物・地学';
  if (/英語|外国語|コミュニケーション|論理・表現/.test(s)) return '英語・言語';
  if (/国語|古典|文学|言語文化|書道/.test(s)) return '国語・古典';
  if (/情報/.test(s)) return '情報';
  if (/音楽/.test(s)) return '音楽';
  if (/美術|工芸|図画|芸術/.test(s)) return '図形・記号';
  if (/家庭|技術|保健|体育/.test(s)) return '単位・通貨';
  if (/地理|歴史|公共|倫理|政治|社会|日本史|世界史|道徳|生活/.test(s)) return '社会・地図';
  return '基本';
}

const st = document.createElement('style');
st.textContent = '.kbSymChips{display:flex;gap:3px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:2px}.kbSymChips button{flex:none;margin:0!important;padding:4px 8px!important;height:26px;font-size:12px!important;border:1px solid #d7e0ec!important;background:#fff!important;color:#172947!important;border-radius:13px!important;white-space:nowrap}.kbSymChips button.on{background:#2b52ad!important;color:#fff!important;border-color:#2b52ad!important}.kbSymGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:3px;max-height:min(30vh,176px);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:2px}.kbSymGrid button{margin:0!important;padding:0!important;height:32px;font-size:17px!important;border:1px solid #d7e0ec!important;background:#fff!important;color:#172947!important;border-radius:5px!important;touch-action:manipulation;font-weight:400}.kbSymBlock{display:flex;gap:4px;align-items:center}.kbSymBlock select{flex:1;min-width:0;padding:4px;font-size:13px;border-radius:6px;border:1px solid #d7e0ec;background:#fff;color:#172947}.kbSymBlock span{font-size:11px;color:#566}';
document.head.appendChild(st);

let chipScroll = 0, gridScroll = 0;
const original = kbRefresh;
window.kbRefresh = kbRefresh = function () {
  original();
  if (typeof sourceKB === 'undefined' || sourceKB.mode !== 'sym') return;
  const dock = document.querySelector('.sourceCustomKeyboard'); if (!dock || dock.hidden) return;
  dock.querySelectorAll('.kbLetters').forEach((r) => r.remove());
  if (!sourceKB.symCat) sourceKB.symCat = defaultCat(typeof materialSubject !== 'undefined' ? materialSubject : '');
  if (sourceKB.symBlock == null) sourceKB.symBlock = 0;
  const chip = (label, on, fn) => { const b = document.createElement('button'); b.textContent = label; if (on) b.className = 'on'; b.addEventListener('pointerdown', (e) => e.preventDefault()); b.addEventListener('click', fn); return b; };
  const chips = document.createElement('div'); chips.className = 'kbSymChips';
  for (const c of CATS) chips.append(chip(c.id, sourceKB.symCat === c.id, () => { sourceKB.symCat = c.id; gridScroll = 0; kbRefresh(); }));
  chips.append(chip('全記号', sourceKB.symCat === '全記号', () => { sourceKB.symCat = '全記号'; gridScroll = 0; kbRefresh(); }));
  chips.append(chip('⌫', false, () => kbDelete()));
  chips.addEventListener('scroll', () => { chipScroll = chips.scrollLeft; });
  const grid = document.createElement('div'); grid.className = 'kbSymGrid';
  let list;
  let blockRow = null;
  if (sourceKB.symCat === '全記号') {
    blockRow = document.createElement('div'); blockRow.className = 'kbSymBlock';
    const sel = document.createElement('select');
    BLOCKS.forEach((b, i) => { const o = document.createElement('option'); o.value = i; o.textContent = b[2] + '（U+' + b[0].toString(16).toUpperCase() + '）'; if (i === sourceKB.symBlock) o.selected = true; sel.append(o); });
    sel.addEventListener('change', () => { sourceKB.symBlock = +sel.value; gridScroll = 0; kbRefresh(); });
    const prev = chip('◀', false, () => { sourceKB.symBlock = (sourceKB.symBlock + BLOCKS.length - 1) % BLOCKS.length; gridScroll = 0; kbRefresh(); });
    const next = chip('▶', false, () => { sourceKB.symBlock = (sourceKB.symBlock + 1) % BLOCKS.length; gridScroll = 0; kbRefresh(); });
    blockRow.append(prev, sel, next); list = block(sourceKB.symBlock);
  } else list = cat(sourceKB.symCat);
  const frag = document.createDocumentFragment();
  for (const ch of list) {
    const b = document.createElement('button'); b.textContent = /^\p{M}$/u.test(ch) ? '◌' + ch : ch; b.title = 'U+' + ch.codePointAt(0).toString(16).toUpperCase();
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    b.addEventListener('click', () => { gridScroll = grid.scrollTop; kbKey(ch); });
    frag.append(b);
  }
  grid.append(frag);
  const bottom = dock.querySelector('.kbBottom');
  const wrap = [chips]; if (blockRow) wrap.push(blockRow); wrap.push(grid);
  for (const w of wrap) dock.insertBefore(w, bottom);
  chips.scrollLeft = chipScroll; grid.scrollTop = gridScroll;
};
})();
