import os, zipfile
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'downloads')
POS = [('nox-pos-prototype.html', 'nox-pos-retail.html'), ('nox-agrovet-pos-demo.html', 'nox-pos-agrovet.html'), ('nox-pos-restaurant.html', 'nox-pos-restaurant.html'), ('nox-pos-salon.html', 'nox-pos-salon.html'), ('nox-pos-pharmacy.html', 'nox-pos-pharmacy.html'), ('nox-pos-boutique.html', 'nox-pos-boutique.html')]
SITE = [('nox-business-website-prototype.html', 'nox-website-bakery.html'), ('nox-website-safari-lodge.html', 'nox-website-safari-lodge.html'), ('nox-website-dental-clinic.html', 'nox-website-dental-clinic.html'), ('nox-website-property.html', 'nox-website-property.html'), ('nox-website-gym.html', 'nox-website-gym.html')]
README = 'NOX Digital demos. Each file is a single page: double-click it to open it in your browser. No install needed. Everything is saved only in your browser and payments are simulated.\nWant one for your business? WhatsApp +254 789 716 065\n'
for zn, items in (('nox-pos-demos.zip', POS), ('nox-website-demos.zip', SITE)):
    with zipfile.ZipFile(os.path.join(D, zn), 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('README.txt', README)
        for src, dst in items: z.write(os.path.join(D, src), dst)
    print(zn)
