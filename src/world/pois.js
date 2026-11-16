// Original public-exterior landmark layout. Supplemental geometry is approximate;
// existing OSM footprints are retained. Source URLs travel with the JSON data.
const METERS = 111320;
export function projectLocation(lat, lon, origin) {
  return [(lon-origin.lon)*METERS*Math.cos(origin.lat*Math.PI/180), (origin.lat-lat)*METERS];
}
const rectangle = (x,z,w,d) => [[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]];
export function augmentMapData(input, supplement) {
  if (!input?.meta?.origin || !Array.isArray(supplement?.pois) || supplement.pois.length > 32) throw Error('Invalid POI map data');
  const landmarks = {...input.landmarks};
  const replacedIds = new Set(supplement.pois.filter(p=>p.replaceExisting).flatMap(p=>input.landmarks[p.key]?.ids || []));
  const buildings = input.buildings.filter(b=>!replacedIds.has(b.id));
  const roads = [...(input.roads || [])];
  const areas = [...(input.areas || [])];
  const bounds = {...input.meta.bounds};
  const ids = new Set(buildings.map(b=>b.id));
  const roadIds = new Set(roads.map(r=>r.id));
  const areaIds = new Set(areas.map(r=>r.id));
  const profiles = [];
  for (const poi of supplement.pois) {
    if (!/^[a-z_]+$/.test(poi.key) || !Number.isFinite(poi.lat) || !Number.isFinite(poi.lon) || poi.lat < 36.30 || poi.lat > 36.45 || poi.lon < -94.4 || poi.lon > -94.1 || !(poi.radius > 0 && poi.radius <= 1000)) throw Error('Invalid POI coordinates or radius');
    const [px,pz] = projectLocation(poi.lat,poi.lon,input.meta.origin);
    const previous = poi.useExisting && landmarks[poi.key];
    const x = previous ? previous.x : px, z = previous ? previous.z : pz;
    const r = poi.radius;
    landmarks[poi.key] = {...previous,n:poi.name,x,z,r,found:true,ids:previous?.ids || [],approximate:!!poi.approximate};
    profiles.push({...poi,x,z,r});
    bounds.minX=Math.min(bounds.minX,x-r-100);bounds.maxX=Math.max(bounds.maxX,x+r+100);
    bounds.minZ=Math.min(bounds.minZ,z-r-100);bounds.maxZ=Math.max(bounds.maxZ,z+r+100);
    for (const [i,shape] of (poi.buildings || []).entries()) {
      if (!Array.isArray(shape) || shape.length!==5 || !shape.every(Number.isFinite)) throw Error('Invalid POI building');
      const [dx,dz,w,d,h] = shape, id = `poi-${poi.key}-${i}`;
      if(ids.has(id)) continue;
      buildings.push({id,poiKey:poi.key,n:poi.name,t:'school',h,lv:2,mat:'brick',a:w*d,roof:'flat',colour:poi.color,p:rectangle(x+dx,z+dz,w,d)});ids.add(id);
    }
    if (poi.type==='school') {
      const id=`poi-${poi.key}-field`;
      if(!areaIds.has(id)) {areas.push({id,k:'pitch',n:`${poi.name} athletic field`,p:rectangle(x+poi.field[0],z+poi.field[1],65,110)});areaIds.add(id);}
      const roadId=`poi-${poi.key}-drive`;
      if(!roadIds.has(roadId)) {roads.push({id:roadId,k:'service',w:8,p:[[x-220,z+110],[x-150,z+110],[x-150,z+10],[x-130,z+10]]});roadIds.add(roadId);}
    }
  }
  // Sparse original travel context in the Centerton expansion, explicitly approximate.
  const west=landmarks.bentonville_west;
  if(west && !roadIds.has('poi-west-route')) roads.push({id:'poi-west-route',k:'secondary',w:12,n:'Westward route (approximate)',p:[[west.x-220,west.z-240],[west.x-220,1300],[-1850,1300]]});
  const bbox=[input.meta.origin.lat-bounds.maxZ/METERS,input.meta.origin.lon+bounds.minX/(METERS*Math.cos(input.meta.origin.lat*Math.PI/180)),input.meta.origin.lat-bounds.minZ/METERS,input.meta.origin.lon+bounds.maxX/(METERS*Math.cos(input.meta.origin.lat*Math.PI/180))];
  return {...input,buildings,roads,areas,landmarks,poiProfiles:profiles,meta:{...input.meta,bounds,bbox,poiExpansion:{retrieved:supplement.retrieved,note:supplement.geometryNote,sources:supplement.sources},counts:{...input.meta.counts,buildings:buildings.length,roads:roads.length,areas:areas.length}}};
}
