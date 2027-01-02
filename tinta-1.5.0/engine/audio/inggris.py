"""Ejaan Inggris -> kelas gerak mulut (viseme.py). Bukan kamus fonem: cukup supaya bibir menutup di M/B/P, gigi menyentuh di F/V, dan bibir membulat di W/OO.
Kata yang ejaannya menipu ada di KHUSUS; kamus episode (--kamus) selalu menang. python engine/audio/inggris.py "We need to move" mencetak hasilnya."""
import re, sys
KHUSUS = {k: v.split() for k, v in {
 'one': 'WQ AA TD', 'once': 'WQ AA TD SZ', 'two': 'TD UW', 'who': 'UW', 'whose': 'UW SZ', 'whole': 'OH L', 'you': 'IY UW', "you're": 'IY OH R', 'your': 'IY OH R', "you'll": 'IY UW L', "you've": 'IY UW FV', 'the': 'TD AX', 'of': 'AA FV', 'to': 'TD UW', 'do': 'TD UW', 'does': 'TD AA SZ', 'done': 'TD AA TD', 'some': 'SZ AA MBP', 'come': 'KG AA MBP', 'love': 'L AA FV', 'above': 'AX MBP AA FV', 'give': 'KG IY FV', 'have': 'AA FV', 'live': 'L IY FV', 'move': 'MBP UW FV', 'prove': 'MBP R UW FV', 'lose': 'L UW SZ', 'are': 'AA R', 'were': 'WQ AX R', 'was': 'WQ AA SZ', 'what': 'WQ AA TD', 'want': 'WQ AA TD', 'water': 'WQ AA TD AX', 'said': 'SZ EH TD', 'says': 'SZ EH SZ', 'again': 'AX KG EH TD', 'people': 'MBP IY MBP L', 'eye': 'AA IY', 'eyes': 'AA IY SZ', 'i': 'AA IY', "i'm": 'AA IY MBP', "i'll": 'AA IY L', 'my': 'MBP AA IY', 'by': 'MBP AA IY', 'why': 'WQ AA IY', 'try': 'TD R AA IY', 'fly': 'FV L AA IY', 'sky': 'SZ KG AA IY', 'cry': 'KG R AA IY', 'through': 'TD R UW', 'though': 'TD OH', 'enough': 'IY TD AA FV', 'laugh': 'L AA FV', 'night': 'TD AA IY TD', 'light': 'L AA IY TD', 'right': 'R AA IY TD', 'time': 'TD AA IY MBP', 'know': 'TD OH', 'knew': 'TD UW', 'island': 'AA IY L AX TD', 'heart': 'AA R TD', 'blood': 'MBP L AA TD', 'door': 'TD OH R', 'where': 'WQ EH R', 'there': 'TD EH R', 'they': 'TD EH IY', 'her': 'AX R', 'here': 'IY R', 'hour': 'AA UW R', 'only': 'OH TD L IY', 'could': 'KG UW TD', 'would': 'WQ UW TD', 'should': 'SH UW TD', 'woman': 'WQ UW MBP AX TD', 'women': 'WQ IY MBP IY TD', 'mother': 'MBP AA TD AX R', 'brother': 'MBP R AA TD AX R', 'another': 'AX TD AA TD AX R', 'nothing': 'TD AA TD IY TD', 'build': 'MBP IY L TD', 'climb': 'KG L AA IY MBP', 'bomb': 'MBP AA MBP', 'sure': 'SH OH R', 'sugar': 'SH UW KG AX R', 'ocean': 'OH SH AX TD', 'beautiful': 'MBP IY UW TD IY FV AX L', 'we': 'WQ IY', 'be': 'MBP IY', 'me': 'MBP IY', 'he': 'IY', 'she': 'SH IY', 'mind': 'MBP AA IY TD', 'find': 'FV AA IY TD', 'kind': 'KG AA IY TD', 'child': 'SH AA IY L TD', 'wild': 'WQ AA IY L TD', 'old': 'OH L TD', 'gold': 'KG OH L TD', 'hold': 'OH L TD', 'cold': 'KG OH L TD', 'before': 'MBP IY FV OH R', 'up': 'AA MBP', 'no': 'TD OH', 'go': 'KG OH', 'so': 'SZ OH', 'arsy': 'AA R SZ IY'}.items()}
ATURAN = [(r'tion', 'SH AX TD'), (r'igh', 'AA IY'), (r'eigh', 'EH IY'), (r'ough', 'OH'), (r'augh', 'OH'), (r'tch', 'SH'), (r'sch', 'SZ KG'), (r'dge', 'SH'), (r'^kn', 'TD'), (r'^wr', 'R'), (r'^wh', 'WQ'), (r'mb$', 'MBP'), (r'ph', 'FV'), (r'sh|ch', 'SH'), (r'th', 'TD'), (r'ck', 'KG'), (r'ng', 'TD'), (r'qu', 'KG WQ'), (r'ee|ea|ie', 'IY'), (r'oo|ue|ew|ui', 'UW'), (r'oa|oe', 'OH'), (r'ou|ow', 'AA UW'), (r'oi|oy', 'OH IY'), (r'ai|ay|ei|ey', 'EH IY'), (r'au|aw', 'OH'), (r'ar', 'AA R'), (r'or', 'OH R'), (r'er|ir|ur', 'AX R'), (r'y$', 'IY'), (r'^y', 'IY')]
SATU = {**dict.fromkeys('mbp', 'MBP'), **dict.fromkeys('fv', 'FV'), **dict.fromkeys('szx', 'SZ'), **dict.fromkeys('tdn', 'TD'), **dict.fromkeys('kgcq', 'KG'), 'l': 'L', 'r': 'R', 'w': 'WQ', 'j': 'SH', 'a': 'AA', 'e': 'EH', 'i': 'IY', 'o': 'OH', 'u': 'AA', 'y': 'IY'}
PANJANG = {'a': 'EH IY', 'i': 'AA IY', 'o': 'OH', 'u': 'UW', 'e': 'IY'}
def kelas(kata):
    w = re.sub(r"[^a-z']", '', kata.lower().replace('’', "'")).strip("'")
    if w in KHUSUS: return list(KHUSUS[w])
    if w.endswith('dge'): return kelas(w[:-3]) + ['SH']
    for akhir, tambah in (("n't", 'AX TD'), ("'s", 'SZ'), ("'ll", 'L'), ("'re", 'R'), ("'ve", 'FV'), ("'d", 'TD'), ('ing', 'IY TD'), ('s', 'SZ')):
        if w.endswith(akhir) and len(w) - len(akhir) >= 2 and w[:-len(akhir)] in KHUSUS: return KHUSUS[w[:-len(akhir)]] + tambah.split()
    if len(w) > 4 and w.endswith('es') and w[-3] not in 'aeiousxzh' and w[-4] in 'aeiou': return kelas(w[:-1]) + ['SZ']
    w = w.replace("'", ''); R = []; i = 0
    diam = len(w) > 3 and w.endswith('e') and w[-2] not in 'aeiou' and w[-3] in 'aeiou'  # make, home, time
    n = len(w) - 1 if diam or (len(w) > 3 and w.endswith('e') and w[-2] not in 'aeiouy') else len(w)
    while i < n:
        for p, k in ATURAN:
            q = re.compile(p).match(w, i) if not p.startswith('^') else (re.compile(p[1:]).match(w, 0) if i == 0 else None)
            if q and q.end() <= n and not (p.endswith('$') and q.end() != len(w)): R += k.split(); i = q.end(); break
        else:
            c = w[i]
            if diam and i == n - 2 and c in PANJANG: R += PANJANG[c].split()
            elif c == 'c' and w[i + 1:i + 2] in ('e', 'i', 'y'): R.append('SZ')
            elif c == 'h': pass
            elif c in SATU: R.append(SATU[c])
            i += 1
    return [k for j, k in enumerate(R) if not j or k != R[j - 1]]
if __name__ == '__main__': print('\n'.join(f'{w}: {" ".join(kelas(w))}' for w in ' '.join(sys.argv[1:]).split()))
