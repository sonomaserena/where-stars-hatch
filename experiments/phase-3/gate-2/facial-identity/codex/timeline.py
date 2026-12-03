TONES=('Original','Medium','Deep')
N=73
def expression(f):
    blink={10:.28,11:.74,12:1.,13:1.,14:.74,15:.43,16:.17}.get(f,0.)
    u=max(0,min(1,(f-25)/14,(62-f)/14))
    return blink,round(u*u*(3-2*u),7)
