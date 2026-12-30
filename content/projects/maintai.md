---
title: MaintAI
subtitle: Which machine should the maintenance team look at first?
group: Data and AI
order: 1
year: "2026"
tools: Python, scikit-learn, Streamlit, SQLite
image: maintai.jpg
imageAlt: MaintAI screen showing operating condition sliders and a 67.1% predicted failure probability rated High priority
summary: A decision-support app that turns a machine's operating conditions into a failure probability and a clear maintenance priority. It caught 58 of 68 failures in held-out test data.
links:
  - label: Open the live app
    url: https://maintai-machine-failure.streamlit.app/
  - label: Code on GitHub
    url: https://github.com/VishnuVR01/maintai-machine-failure-decision-support
---
A maintenance team never has time to inspect everything. MaintAI takes temperature, speed, torque and tool wear, estimates the chance of failure, and converts it into one of four priorities with a suggested action.

## How it performed

The final model is a random forest, chosen over a logistic regression baseline. On 2,000 records it had never seen:

| Measure | Result |
|---|---|
| Failures caught | 58 of 68 (85.3%) |
| Failures missed | 10 |
| False alarms | 71 |
| Precision | 45.0% |
| ROC-AUC | 96.8% |

## The decision that mattered

Missing a failure usually costs more than an unnecessary inspection. So I tuned the alert threshold on validation data to catch at least 80% of failures, and it landed at 0.22. That is why there are more false alarms than caught failures, and why a person still makes the call.

I also chose not to use a neural network. The data is a table of readings, not images, and simpler models suit it and are easier to explain.

## Limits

This is a portfolio prototype built on the public AI4I 2020 dataset, which holds 10,000 synthetic records. It has not been used in a plant. A real version would need site data, maintenance history, downtime costs, calibration and engineering approval.

The app sleeps when nobody has used it for a while. If you see a sleep message, press the wake button and give it a minute.
