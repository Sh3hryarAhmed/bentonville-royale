# Map data

## OpenStreetMap (streets, buildings, land cover, points of interest)

The street, building, land-cover and point-of-interest data in
`public/data/bentonville-osm.json` is © OpenStreetMap contributors and is
made available under the Open Database License (ODbL) 1.0:
https://www.openstreetmap.org/copyright

- Source: OpenStreetMap API v0.6 map call (https://api.openstreetmap.org/api/0.6/map), downloaded as tiles
- Downloaded: 2026-11-14T19:44:30.306Z
- Bounding box (south, west, north, east): 36.355, -94.23, 36.4, -94.19
- Processed by `scripts/fetch-map-data.mjs` (projection to local meters, simplification, inferred heights/materials/roof shapes)

## Overture Maps Foundation (building heights)

Building heights (`h` where `hs` is "overture") come from the Overture Maps
buildings theme, release 2026-10-21.0, which is licensed under the
ODbL 1.0 (https://docs.overturemaps.org/attribution/). Most of these heights are
Overture's conflation of Microsoft Global ML Building Footprints (ODbL) onto the
OpenStreetMap footprints.
© OpenStreetMap contributors, Overture Maps Foundation, Microsoft.

- Source: s3://overturemaps-us-west-2/release/2026-10-21.0/theme=buildings (public GeoParquet), queried by `scripts/fetch-overture.py`
- Queried: 2026-11-14T21:12:02Z

## USGS 3D Elevation Program (terrain)

`public/data/bentonville-terrain.bin` / `.json` are resampled from the USGS 3DEP
best-available DEM (1 m lidar, AR Benton County 2015 project). USGS data is in
the public domain. Courtesy of the U.S. Geological Survey.

- Source: https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer (exportImage), via `scripts/fetch-terrain.mjs`
- Fetched: 2026-11-14T21:11:58.456Z

## USDA NAIP imagery via USGS The National Map (tree canopy, ground tint)

`public/data/bentonville-trees.json` (tree positions) and
`public/data/bentonville-ground.webp` (posterized ground colours) are derived
from National Agriculture Imagery Program (NAIP) aerial imagery, a USDA Farm
Service Agency product served by USGS The National Map. Public domain.
Imagery courtesy of USDA FSA and the U.S. Geological Survey.

- Source: https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer (exportImage), via `scripts/fetch-imagery.mjs`
- Fetched: not yet fetched


## 2026-11-16 gameplay POI expansion

`public/data/poi-expansion.json`, `src/world/pois.js`, and `src/world/PoiMeshes.js` add original simplified exterior geometry and wayfinding for the six requested POIs. The existing Bentonville map keeps its OSM provenance above. The school campus shapes/fields, museum pavilion arrangement, and westward route context are approximate gameplay geometry, not newly surveyed OSM footprints or real interior plans. Original school layouts and museum pavilions do not encode real interior access arrangements. The cached museum outer ring was replaced with separate playable pavilions to leave pond space open.

Public reference sources inspected 2026-11-16:

- Bentonville West location: https://bwhs.bentonvillek12.org/ and the district-hosted school profile https://resources.finalsite.net/images/v1778159840/bentonvillek12org2/lndppxhlyyedt7c92yii/23-24_BWHS.pdf (1351 Gamble Road, Centerton).
- Bentonville High location: https://bhs.bentonvillek12.org/ (1801 SE J Street; older history pages list 1901).
- Crystal Bridges architectural character: https://crystalbridges.org/architecture (copper bridge roofs and pavilions around ponds).
- Walmart campus reference: https://corporate.walmart.com/about/newhomeoffice .
- Memorial Park amenities: https://www.bentonville.ar.gov/773/Memorial-Park .
- Downtown context: https://www.downtownbentonville.org/ and the existing OSM-derived Square data.

No proprietary photographs, logos, maps, game assets, or building plans were copied into the expansion. Procedural appearance is interpretive and is not a claim of exact architectural reconstruction. Public OSM tile requests returned HTTP 503 and an Overpass request returned HTTP 406 during this task; no successful fresh footprint download is claimed. Expanded areas between POIs remain sparsely represented.
