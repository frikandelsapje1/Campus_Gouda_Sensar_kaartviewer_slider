import { useEffect, useRef, useState, type ReactNode } from 'react'
import Map from 'ol/Map'
import View from 'ol/View'
import BaseLayer from 'ol/layer/Base'
import TileLayer from 'ol/layer/Tile'
import TileWMS from 'ol/source/TileWMS'
import OSM from 'ol/source/OSM'
import { defaults as defaultControls } from 'ol/control/defaults'
import { fromLonLat } from 'ol/proj'
import './App.css'
import 'ol/ol.css'

const geopandaUrl = import.meta.env.VITE_GEOPANDA_WMS_URL
const geopandaLayerName = import.meta.env.VITE_GEOPANDA_WMS_LAYER
const hasGeopandaConfig = Boolean(geopandaUrl && geopandaLayerName)
const hasPartialGeopandaConfig = Boolean(geopandaUrl) !== Boolean(geopandaLayerName)

function Icon({
  name,
  size = 20,
}: {
  name: string
  size?: number
}) {
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.7Z" transform="translate(-1 -1)" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    crosshair: <><circle cx="12" cy="12" r="8" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /><circle cx="12" cy="12" r="2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function App() {
  const mapElement = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<Map | null>(null)
  const geopandaLayer = useRef<TileLayer<TileWMS> | null>(null)
  const [baseMapVisible, setBaseMapVisible] = useState(true)
  const [dataLayerVisible, setDataLayerVisible] = useState(true)
  const [dataLayerError, setDataLayerError] = useState(false)

  useEffect(() => {
    if (!mapElement.current) return

    const baseLayer = new TileLayer({ source: new OSM(), visible: true })
    const layers: BaseLayer[] = [baseLayer]
    let dataLayer: TileLayer<TileWMS> | null = null

    if (hasGeopandaConfig) {
      const source = new TileWMS({
        url: geopandaUrl,
        params: { LAYERS: geopandaLayerName, TILED: true },
        transition: 200,
      })
      source.on('tileloaderror', () => setDataLayerError(true))
      dataLayer = new TileLayer({
        source,
        visible: true,
        opacity: 0.8,
      })
      layers.push(dataLayer)
    }

    const map = new Map({
      target: mapElement.current,
      layers,
      view: new View({
        center: fromLonLat([4.71, 52.01]),
        zoom: 13,
        minZoom: 3,
        maxZoom: 20,
      }),
      controls: defaultControls({ rotate: false }),
    })

    mapInstance.current = map
    geopandaLayer.current = dataLayer

    return () => {
      map.setTarget(undefined)
      mapInstance.current = null
      geopandaLayer.current = null
    }
  }, [])

  useEffect(() => {
    mapInstance.current?.getLayers().item(0)?.setVisible(baseMapVisible)
  }, [baseMapVisible])

  useEffect(() => {
    geopandaLayer.current?.setVisible(dataLayerVisible)
  }, [dataLayerVisible])

  const zoom = (delta: number) => {
    const view = mapInstance.current?.getView()
    if (view) view.animate({ zoom: (view.getZoom() ?? 13) + delta, duration: 180 })
  }

  const centerMap = () => {
    mapInstance.current?.getView().animate({
      center: fromLonLat([4.71, 52.01]),
      zoom: 13,
      duration: 350,
    })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Campus Gouda dashboard">
          <span className="brand-mark">g</span>
          <span className="brand-copy">
            <strong>campus gouda</strong>
            <span>ruimte in beweging</span>
          </span>
        </a>

        <div className="workspace-label">WERKOMGEVING</div>
        <nav className="main-nav" aria-label="Hoofdnavigatie">
          <a className="nav-item" href="#overzicht">
            <Icon name="grid" size={18} />
            <span>Overzicht</span>
          </a>
          <a className="nav-item active" href="#kaart" aria-current="page">
            <Icon name="map" size={18} />
            <span>Kaart verkennen</span>
            <span className="nav-indicator" />
          </a>
          <a className="nav-item" href="#lagen">
            <Icon name="layers" size={18} />
            <span>Kaartlagen</span>
            <span className="nav-count">{hasGeopandaConfig ? '1' : '0'}</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <span className={`connection-dot ${hasGeopandaConfig ? 'connected' : ''}`} />
            <div>
              <strong>{dataLayerError ? 'WMS-kaartlaag fout' : hasGeopandaConfig ? 'GeoPanda ingesteld' : 'GeoPanda koppelen'}</strong>
              <span>{dataLayerError ? 'Controleer URL, laagnaam en CORS' : hasGeopandaConfig ? 'WMS-laag geconfigureerd' : 'WMS-configuratie vereist'}</span>
            </div>
          </div>
          <a className="nav-item settings-link" href="#instellingen">
            <Icon name="settings" size={18} />
            <span>Instellingen</span>
          </a>
          <div className="profile">
            <div className="avatar">CG</div>
            <div className="profile-copy">
              <strong>Campus Gouda</strong>
              <span>Beheerder</span>
            </div>
            <button className="icon-button profile-menu" type="button" aria-label="Profielmenu">
              <span>···</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Werkruimte</span>
            <Icon name="chevron" size={15} />
            <strong>Kaart verkennen</strong>
          </div>
          <div className="topbar-actions">
            <div className="service-status">
              <span className={`status-dot ${hasGeopandaConfig ? 'online' : ''}`} />
              {dataLayerError ? 'WMS niet bereikbaar' : hasGeopandaConfig ? 'WMS geconfigureerd' : 'Demo-kaart'}
            </div>
            <button className="icon-button notification-button" type="button" aria-label="Meldingen">
              <Icon name="bell" size={18} />
              <span className="notification-dot" />
            </button>
            <div className="topbar-avatar">CG</div>
          </div>
        </header>

        <section className="page-content" id="overzicht">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> CAMPUS GOUDA</div>
              <h1>Kaart verkennen<span>.</span></h1>
              <p>Bekijk de omgeving en ontdek wat er speelt op en rond de campus.</p>
            </div>
            <button className="date-button" type="button">
              <Icon name="clock" size={16} />
              <span>Live kaart</span>
              <span className="live-dot" />
            </button>
          </div>

          <div className="summary-grid" aria-label="Kaartinformatie">
            <article className="summary-card">
              <div className="summary-icon purple"><Icon name="map" size={18} /></div>
              <div className="summary-label">Huidig gebied</div>
              <div className="summary-value">Gouda <span className="summary-tag">NL</span></div>
              <div className="summary-foot">Campus en omgeving</div>
            </article>
            <article className="summary-card">
              <div className="summary-icon blue"><Icon name="layers" size={18} /></div>
              <div className="summary-label">Kaartlagen</div>
              <div className="summary-value">{hasGeopandaConfig ? '01' : '00'} <span className="summary-unit">beschikbaar</span></div>
              <div className="summary-foot">{hasGeopandaConfig ? 'GeoPanda WMS' : 'Nog geen databron gekoppeld'}</div>
            </article>
            <article className="summary-card">
              <div className="summary-icon green"><Icon name="crosshair" size={18} /></div>
              <div className="summary-label">Kaartstatus</div>
              <div className="summary-value">{dataLayerError ? 'Fout' : hasGeopandaConfig ? 'Ingesteld' : 'Verkennen'}</div>
              <div className="summary-foot"><span className={`foot-dot ${dataLayerError ? 'error' : ''}`} /> {dataLayerError ? 'Controleer de GeoPanda-service' : 'OpenStreetMap als basiskaart'}</div>
            </article>
          </div>

          <section className="map-section" id="kaart" aria-label="Interactieve kaart">
            <div className="map-heading">
              <div>
                <h2>Omgeving in kaart</h2>
                <p>Zoom in, verken de omgeving en schakel kaartlagen in of uit.</p>
              </div>
              <button className="map-action" type="button" onClick={centerMap}>
                <Icon name="crosshair" size={16} />
                <span>Toon Gouda</span>
              </button>
            </div>

            <div className="map-layout">
              <div className="map-panel">
                <div ref={mapElement} className="map-canvas" aria-label="OpenLayers kaart van Gouda" />
                <button className="map-search" type="button" onClick={centerMap}>
                  <Icon name="pin" size={17} />
                  <span>Gouda, Zuid-Holland</span>
                  <span className="map-search-zoom">13×</span>
                </button>
                <div className="map-tools" aria-label="Kaartbediening">
                  <button type="button" aria-label="Inzoomen" onClick={() => zoom(1)}>
                    <Icon name="plus" size={17} />
                  </button>
                  <button type="button" aria-label="Uitzoomen" onClick={() => zoom(-1)}>
                    <Icon name="minus" size={17} />
                  </button>
                  <span className="tool-divider" />
                  <button type="button" aria-label="Centreer kaart op Gouda" onClick={centerMap}>
                    <Icon name="crosshair" size={17} />
                  </button>
                </div>
                {!hasGeopandaConfig && (
                  <div className="map-hint">
                    <span className="hint-mark"><Icon name="layers" size={16} /></span>
                    <span><strong>GeoPanda-laag nog niet gekoppeld</strong><small>De basiskaart is beschikbaar. Voeg je WMS-gegevens toe om eigen data te tonen.</small></span>
                    <Icon name="chevron" size={16} />
                  </div>
                )}
                {hasPartialGeopandaConfig && (
                  <div className="config-warning" role="status">
                    Vul zowel de WMS-URL als de laagnaam in om de GeoPanda-kaartlaag te activeren.
                  </div>
                )}
              </div>

              <aside className="layers-panel" id="lagen">
                <div className="layers-header">
                  <div className="layers-title">
                    <div className="layers-title-icon"><Icon name="layers" size={17} /></div>
                    <div><h3>Kaartlagen</h3><span>{hasGeopandaConfig ? '2 lagen beschikbaar' : '1 laag beschikbaar'}</span></div>
                  </div>
                  <span className="layer-count-badge">{hasGeopandaConfig ? '02' : '01'}</span>
                </div>
                <div className="layer-list">
                  <div className="layer-row">
                    <span className="layer-swatch basemap-swatch"><span /></span>
                    <div className="layer-copy"><strong>Basiskaart</strong><span>OpenStreetMap</span></div>
                    <button className={`toggle ${baseMapVisible ? 'on' : ''}`} type="button" role="switch" aria-checked={baseMapVisible} aria-label="Basiskaart aan/uit" onClick={() => setBaseMapVisible((visible) => !visible)}><span /></button>
                  </div>
                  <div className={`layer-row ${!hasGeopandaConfig ? 'disabled-layer' : ''}`}>
                    <span className="layer-swatch data-swatch"><span /></span>
                    <div className="layer-copy"><strong>GeoPanda data</strong><span>{hasGeopandaConfig ? geopandaLayerName : 'Nog niet geconfigureerd'}</span></div>
                    <button className={`toggle ${dataLayerVisible && hasGeopandaConfig ? 'on' : ''}`} type="button" role="switch" aria-checked={dataLayerVisible && hasGeopandaConfig} aria-label="GeoPanda kaartlaag aan/uit" disabled={!hasGeopandaConfig} onClick={() => setDataLayerVisible((visible) => !visible)}><span /></button>
                  </div>
                </div>
                <div className="layer-note">
                  <span className="note-icon"><Icon name="check" size={14} /></span>
                  <p>Kaartlagen zijn direct aan en uit te zetten.</p>
                </div>
                <div className="map-legend">
                  <span className="legend-heading">LEGENDA</span>
                  <div className="legend-item"><span className="legend-dot base-legend" /> Basiskaart</div>
                  <div className="legend-item"><span className="legend-dot data-legend" /> GeoPanda gegevens</div>
                </div>
                <button className="manage-layers" type="button" onClick={() => document.getElementById('instellingen')?.scrollIntoView({ behavior: 'smooth' })}>
                  <span>Over kaartlagen</span><Icon name="arrow" size={15} />
                </button>
              </aside>
            </div>
          </section>

          <footer className="page-footer" id="instellingen">
            <span><span className={`footer-status ${hasGeopandaConfig && !dataLayerError ? 'connected' : ''}`} /> {dataLayerError ? 'GeoPanda WMS geeft een foutmelding' : hasGeopandaConfig ? 'GeoPanda WMS geconfigureerd' : 'GeoPanda WMS nog niet ingesteld'}</span>
            <span>Kaartgegevens via OpenStreetMap</span>
          </footer>
        </section>
      </main>
    </div>
  )
}

export default App
