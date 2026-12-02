from pathlib import Path

import geopandas as gpd

path = Path(__file__).resolve().parent / "CampusGouda_MiddenHolland_50m_Grid.gpkg"

# A GeoPackage can hold several layers, so check which ones exist
print(gpd.list_layers(path))          # geopandas >= 1.0

gdf = gpd.read_file(path, layer="maaiveld_grid_middenholland")
print(gdf.crs)                        # Dutch data is often EPSG:28992 (RD New)

# Optional: simplify while still in metres (RD New), to keep the file small
# gdf["geometry"] = gdf.geometry.simplify(tolerance=2, preserve_topology=True)

# GeoJSON (RFC 7946) expects WGS84 lon/lat
gdf = gdf.to_crs(epsg=4326)

# Columns like dates or other non-JSON types can break the export, so cast them to strings
for col in gdf.columns:
    if col != "geometry" and gdf[col].dtype.kind in "mM":
        gdf[col] = gdf[col].astype(str)

gdf.to_file("mijn_laag.geojson", driver="GeoJSON")