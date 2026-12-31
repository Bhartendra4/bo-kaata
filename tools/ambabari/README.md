# How jagah.js (the map of Ambabari) is made

Area: Ambabari, Jaipur, around 26.9446 N 75.7768 E. The map is turned 2.3 degrees so that most walls lie along the axes.

| What | From | Licence |
|---|---|---|
| Roads, park, circle | OpenStreetMap (Overpass, `q.txt`) | ODbL |
| House outlines, shop names | Overture Maps 2026-12-16 (`ov.py b`, `ov.py p`); most outlines there come from Google Open Buildings | ODbL, CC BY 4.0, CDLA |
| Heights | Google Open Buildings 2.5D Temporal, 2023 (`ht.py`) | CC BY 4.0 |

Order: `ov.py b`, `ov.py p`, the Overpass query (saved as osm.json), `ht.py`, `mk.py`, `mk2.py`.

What is not exact: outlines are simplified to rectangles, heights are rounded to 1.5 m, houses the outlines missed
are filled in from the height data, road widths are typical ones. Colours, windows, doors, balconies, trees, lamp posts and the
unnamed shops are invented: no open data has them. Shop names sit on the nearest wall that faces a street.
