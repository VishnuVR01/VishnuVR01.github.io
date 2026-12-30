---
title: Bearing degradation analysis
subtitle: Reading the warning signs in run-to-failure vibration data
group: Data and AI
order: 2
year: "2026"
tools: Python, pandas, Tableau
image: ims-dashboard.jpg
imageAlt: Tableau dashboard comparing vibration trends, kurtosis and duration across three bearing tests
chart: true
summary: Raw vibration files from three run-to-failure bearing tests, turned into features and dashboards that show when each bearing began to go.
links:
  - label: Code on GitHub
    url: https://github.com/VishnuVR01/IMS-Bearing-Analysis
  - label: The dataset at NASA
    url: https://data.nasa.gov/dataset/ims-bearings
---
The IMS bearing dataset, from the University of Cincinnati and distributed by NASA, holds thousands of vibration snapshots recorded while bearings were run until they failed. The raw files are just columns of numbers. I wrote a Python pipeline that reads each one and extracts RMS, kurtosis, peak amplitude, crest factor and more, then built four Tableau dashboards on top.

## What the tests show

- **Bearing 1 failed in Test 2**, with the clearest build-up of the three tests. Its vibration level is the one charted above.
- **Bearing 3 dominated Tests 1 and 3**, and Test 3 recorded the highest vibration of all (peak RMS 0.759).
- **Test 1 had the sharpest shocks**, with a maximum kurtosis of 55.95. RMS alone would have understated it.

## How the early warning is calculated

The baseline is the median RMS of Bearing 1 over its first 200 snapshots, 0.077. The marker sits at 91 hours, where RMS first held 10% above that baseline for 12 snapshots in a row. The peak came at 163 hours, so the first sign arrived about 72 hours earlier.

That is a finding made with hindsight on one bearing. An alarm for live equipment would have to be tested on data it had not seen, and checked for false alarms.
