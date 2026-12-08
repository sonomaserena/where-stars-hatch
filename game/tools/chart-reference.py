# Independent reference positions for the chart tests: Skyfield with JPL DE440s, Python's zoneinfo.
import json, math
from datetime import datetime
from zoneinfo import ZoneInfo
from skyfield.api import load, wgs84
from skyfield.framelib import ecliptic_frame
from scipy.optimize import brentq
ts = load.timescale(); eph = load('de440s.bsp'); earth = eph['earth']
BODIES = {'sun':'sun','moon':'moon','mercury':'mercury','venus':'venus','mars':'mars barycenter','jupiter':'jupiter barycenter','saturn':'saturn barycenter','uranus':'uranus barycenter','neptune':'neptune barycenter','pluto':'pluto barycenter'}
BIRTHS = [
 ('Chicago 1990', '1990-04-12','07:45',41.85,-87.65,'America/Chicago'),
 ('London 1987', '1987-11-23','23:10',51.50853,-0.12574,'Europe/London'),
 ('Mumbai 2001', '2001-08-30','14:05',19.07283,72.88261,'Asia/Kolkata'),
 ('Sydney 1975', '1975-02-02','03:20',-33.86785,151.20732,'Australia/Sydney'),
 ('Reykjavik 1963', '1963-06-18','12:00',64.13548,-21.89541,'Atlantic/Reykjavik'),
 ('Los Angeles 1999', '1999-12-31','18:30',34.05223,-118.24368,'America/Los_Angeles'),
 ('Nairobi 1958', '1958-09-03','05:55',-1.28333,36.81667,'Africa/Nairobi'),
 ('Sao Paulo 2010', '2010-01-20','21:40',-23.5475,-46.63611,'America/Sao_Paulo'),
]
def ecl_lon(pos, t):
    lat, lon, d = pos.frame_latlon(ecliptic_frame); return lon.degrees % 360
def angle(t, lat, lon, east):
    obs = earth + wgs84.latlon(lat, lon)
    o = obs.at(t)
    def ecl_lat(az):
        p = o.from_altaz(alt_degrees=0.0, az_degrees=az); p.t = t
        la, lo, _ = p.frame_latlon(ecliptic_frame); return la.degrees
    if east:  # rising point of the ecliptic, on the eastern horizon
        azs = [i for i in range(0, 181, 1)]
    else:
        azs = None
    vals = [(az, ecl_lat(az)) for az in azs]
    for (a1, v1), (a2, v2) in zip(vals, vals[1:]):
        if v1 == 0 or v1 * v2 < 0:
            az = brentq(ecl_lat, a1, a2, xtol=1e-9) if v1 != 0 else a1
            q = o.from_altaz(alt_degrees=0.0, az_degrees=az); q.t = t; return ecl_lon(q, t)
def mc(t, lat, lon):
    # the culminating point: on the meridian, where ecliptic latitude is zero, above the horizon to the south/north
    obs = earth + wgs84.latlon(lat, lon); o = obs.at(t)
    def f(alt):  # along the meridian through the zenith: alt from -90..90 south, continuing north
        az = 180.0 if alt <= 90 else 0.0
        a = alt if alt <= 90 else 180 - alt
        p = o.from_altaz(alt_degrees=a, az_degrees=az); p.t = t; la, lo, _ = p.frame_latlon(ecliptic_frame); return la.degrees
    xs = [i * 0.5 for i in range(0, 361)]
    vals = [(x, f(x)) for x in xs]
    for (a1, v1), (a2, v2) in zip(vals, vals[1:]):
        if v1 * v2 < 0:
            x = brentq(f, a1, a2, xtol=1e-10)
            az = 180.0 if x <= 90 else 0.0; a = x if x <= 90 else 180 - x
            q = o.from_altaz(alt_degrees=a, az_degrees=az); q.t = t; return ecl_lon(q, t)
out = []
for name, d, tm, lat, lon, tz in BIRTHS:
    local = datetime.fromisoformat(d + 'T' + tm).replace(tzinfo=ZoneInfo(tz))
    # birth clocks keep civil time, which follows the Earth's rotation (UT1); Skyfield's UTC before 1972
    # runs about 10 s apart from it, so the instant is given as UT1 (post-1972 they differ by under a second)
    u = local.astimezone(ZoneInfo('UTC'))
    t = ts.ut1(u.year, u.month, u.day, u.hour, u.minute, u.second)
    rec = {'label': name, 'date': d, 'time': tm, 'lat': lat, 'lon': lon, 'tz': tz, 'utc': u.strftime('%Y-%m-%dT%H:%M:%SZ'), 'lonDeg': {}}
    for k, b in BODIES.items():
        rec['lonDeg'][k] = round(ecl_lon(earth.at(t).observe(eph[b]).apparent(), t), 4)
    rec['lonDeg']['asc'] = round(angle(t, lat, lon, True), 4)
    rec['lonDeg']['mc'] = round(mc(t, lat, lon), 4)
    out.append(rec)
print(json.dumps({'source': 'Skyfield ' + __import__('skyfield').__version__ + ' with JPL DE440s, instants as UT1; zoneinfo for local time; asc and mc found numerically from the horizon and meridian', 'births': out}, indent=1))
