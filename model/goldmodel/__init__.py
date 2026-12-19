"""goldmaker gold prediction model (phase 1).

Daily pipeline: fetch data -> build point-in-time features -> (weekly) retrain and
walk-forward evaluate -> predict -> score past predictions -> write JSON/CSV files.
"""
