// The birthplace list travels inside the page; it is unpacked the first time the birth form needs it.
import { readPlaces } from '../core/places.js';
let ready = null;
export const loadPlaces = () => ready || (ready = window.__unpack('places').then(readPlaces));
