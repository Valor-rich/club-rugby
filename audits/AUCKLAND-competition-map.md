# Auckland competition map pilot — 16 December 2026

The standard league page now supports the existing professional Leaflet renderer via an opt-in class; Auckland is the first enabled page. Season membership controls the markers, shared coordinates group teams, and profile links use the existing club-group routing. Other competition pages retain their current maps until enabled; championship bracket pages are unchanged.

Google Maps place lookups identified grounds but did not expose numeric coordinates through the available web reader. Numeric points were taken from the linked alternative map/club sources in teams_meta.csv, not represented as Google-derived. Coordinates are representative club/park/complex points; Otahuhu is an approximate Sturges Park/Robertson Hill reference point, and Waitakere is the Trusts Arena complex, not an individual pitch. Existing populated coordinates are preserved. Historical venue changes have not been established.

17 metadata rows filled (including Massey parent if previously missing). All 30 Auckland membership identities now have representative coordinates and grounds. Existing match and ranking inputs other than location metadata are unchanged.

Validation before commit: JavaScript syntax compiled; renderer smoke tests checked grouping, missing coordinates, fallback links and compatibility with existing professional profile links; membership-to-metadata coverage checked for all recorded seasons. No browser E2E test performed.
