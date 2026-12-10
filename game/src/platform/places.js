// The birthplace list travels inside the page (or beside it, in the hosted build); it is unpacked the first time the birth form needs it.
import { readPlaces } from '../core/places.js';
let ready = null;
export const loadPlaces = () => ready || (ready = window.__asset('places').then(a => readPlaces(a.bytes)));
