# Campus Gouda kaartdashboard

Een responsive dashboard met een interactieve kaart van Gouda, gebouwd met React, Vite en OpenLayers. De OpenStreetMap-basiskaart werkt zelfstandig. Een GeoPanda-kaartlaag kan worden toegevoegd als de backend een WMS-service aanbiedt.

## Dashboard bekijken

```sh
cd "front-end dash"
npm install
npm run dev
```

Open daarna de URL die Vite in de terminal toont (standaard http://localhost:5173/). Stop de ontwikkelserver met `Ctrl+C`.

## GeoPanda WMS koppelen

Maak in deze map een `.env.local`-bestand aan met de WMS-service-URL en de naam van de kaartlaag:

```dotenv
VITE_GEOPANDA_WMS_URL=https://jouw-geopanda-server/ows
VITE_GEOPANDA_WMS_LAYER=jouw_kaartlaag
```

Herstart daarna de Vite-ontwikkelserver. De GeoPanda-laag verschijnt boven op de basiskaart en kan in het dashboard aan- en uitgezet worden. De WMS-URL en laagnaam zijn allebei nodig.

De backend moet de browser toegang geven tot de WMS-service (CORS). Gebruik voor productie bij voorkeur een HTTPS-endpoint. Als GeoPanda een ander protocol aanbiedt, zoals GeoJSON of WMTS, moet de OpenLayers-bron daarop worden aangepast.

## Scripts

- `npm run dev` — start de lokale ontwikkelserver.
- `npm run build` — voer TypeScript-controles uit en maak een productiebuild.
- `npm run lint` — voer ESLint uit.
