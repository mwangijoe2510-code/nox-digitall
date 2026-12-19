import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
from lodge import LODGE
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'downloads')
def build(s):
    h = SHELL
    for k, v in {'__DM__': s['dm'], '__DAYBG__': s['daybg'], '__NIGHTBG__': s['nightbg'], '__NAME__': s['name'].replace('&', '&amp;'), '__DESC__': s['desc'], '__DAYVARS__': s['dayvars'], '__NIGHTVARS__': s['nightvars'],
                 '__EMOJI__': s['emoji'], '__LINKS__': s['links'], '__CTA__': s['cta'], '__CTATXT__': s['ctatxt'], '__ADDR__': s['addr'], '__WAMSG__': s['wamsg'].replace(' ', '%20').replace(',', '%2C'), '__ID__': s['id']}.items():
        h = h.replace(k, v)
    h = h.replace('__KITCSS__', KIT_CSS).replace('__CSS__', s['css']).replace('__BODY__', s['body']).replace('__KITJS__', KIT_JS).replace('__JS__', s['js'])
    open(os.path.join(OUT, s['file']), 'w').write(h)
    return s['file'], len(h)
if __name__ == '__main__':
    mods = [LODGE]
    for extra in ('clinic', 'homes', 'gym'):
        if os.path.exists(os.path.join(os.path.dirname(__file__), extra + '.py')):
            m = __import__(extra); mods.append(getattr(m, extra.upper()))
    for s in mods: print(build(s))
