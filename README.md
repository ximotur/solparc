# SolParc

Aplicació web per a triar parc infantil a València segons el sol i l'ombra.
Calcula la posició del sol en temps real i mostra, per a 564 zones de jocs de la ciutat,
quina part està a l'ombra cada mitja hora (amb l'altura real d'edificis i arbres del vol LiDAR de l'ICV).
Inclou un mapa de la ciutat amb biblioteques, fonts d'aigua i lavabos públics, un cercador de carrers,
la temperatura i l'índex UV (Open-Meteo), parcs preferits i un selector de dia i hora.

## Com obrir-la

Publicada amb GitHub Pages, o qualsevol servidor web amb HTTPS. Cal pujar **tots** els fitxers i mantindre'n els noms i les carpetes:

- `index.html`: l'app.
- `carrers.json`: els carrers del mapa.
- `manifest.webmanifest` i `icons/`: nom, colors i icones per a instal·lar-la al mòbil.
- `solparc-supabase.js`: connecta l'app amb les valoracions compartides (Supabase).
- `privacitat.html`: avís de privacitat.
- `sw.js`: guarda l'app al dispositiu perquè funcione sense connexió. Ha d'estar al costat d'`index.html`.

Si obriu `index.html` directament des del disc, l'app funciona però no es pot instal·lar ni carregar els carrers.

## Instal·lar-la al mòbil

- **Android (Chrome):** l'app mostra el botó «Instal·la l'app». També es pot fer des del menú ⋮ → «Instal·la l'aplicació».
- **iPhone (Safari):** Compartir → «Afig a la pantalla d'inici».

Una vegada oberta amb connexió, funciona sense cobertura: parcs, ombres, mapa, fonts, lavabos i biblioteques.
Sense connexió no hi ha temperatura ni UV reals (es mostra l'última consulta o una estimació).

Quan es publica una versió nova, l'app avisa amb «Hi ha una versió nova de SolParc» i el botó «Actualitza».
`sw.js` porta un codi de versió que canvia a cada publicació: no l'editeu a mà.

## Dades i valoracions

- Les fitxes i les valoracions es comparteixen entre famílies amb Supabase (`solparc-supabase.js`), sense registre.
  Si Supabase no respon, es guarden només al navegador de cada dispositiu. La versió de Claude té una base de dades a banda.
- Al codi només hi ha la clau publicable, que és pública. No hi poseu mai la clau secreta.
- El càlcul solar usa [SunCalc](https://github.com/mourner/suncalc) (llicència BSD-2).

## Què recomana

Quan fa fresca (temperatura real d'Open-Meteo o, si no n'hi ha, segons el mes) van primer els parcs on toca el sol; quan fa calor, els ombrívols.
Les zones que cauen dins d'un recinte escolar a OpenStreetMap, o que hi consten com a privades, porten un avís i no es recomanen (`eines/patis_escola.py`).

El codi font separat i el muntatge són a `eines/src/` i `eines/build.py`.

## Com es van calcular les ombres

Per al dia 15 de cada mes i cada mitja hora, es llança un raig cap al sol des de cada punt de la zona de jocs
i es mira si el tapa algun edifici o arbre a menys de 250 m. Les altures són les dels models normalitzats d'1 m
del vol LiDAR 2015 de l'Institut Cartogràfic Valencià (edificis i vegetació); els edificis i arbres posteriors
s'afigen des d'OpenStreetMap. El codi és a `eines/lidar_job.js` (s'executa al navegador) i `eines/apply.py`.
Els altres fitxers d'`eines/` són del càlcul anterior, fet només amb OpenStreetMap.
És una estimació: els arbres han crescut des del vol i els tendals menuts no hi compten.

## Llicència de les dades

Dades del mapa © [col·laboradors d'OpenStreetMap](https://www.openstreetmap.org/copyright),
disponibles sota la llicència Open Database License (ODbL). Les dades de parcs i ombres incloses
a `index.html` són una base de dades derivada i es distribueixen sota la mateixa llicència ODbL.

Altures d'edificis i vegetació: © [Institut Cartogràfic Valencià](https://icv.gva.es/), Generalitat Valenciana (CC BY 4.0).
Temperatura i índex UV: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
