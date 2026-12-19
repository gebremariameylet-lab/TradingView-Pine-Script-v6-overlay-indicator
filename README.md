<p align="left">
  <img src="./public/slit-mark.svg" width="28" height="28" alt="Gebremariam Eylet" />
</p>

# mt4-manager.pine

TradingView Pine Script v6 overlay indicator (`MT4 Indicator Manager`) by **Gebremariam Eylet**.

File: [`public/scripts/mt4-manager.pine`](./public/scripts/mt4-manager.pine)

## Included modules

- **Templates (`T1`–`T4` / `All`):** EMA 10/50/144/169, SMA 33/60/200/400, EMA 21/8
- **PO3 candles:** Configurable higher-timeframe candles (`M` / `H` / `D` / `W`) with forming and previous OHLC reference lines
- **Fisher + RSI strip:** Inline Fisher Transform + RSI(5) dotted + optional RSI(14), auto-scale anchored below price
- **Sessions:** Asia, Europe, and New York boxes in CST or New York time with hour-shift offset
- **Centered TMA bands:** Inner and outer ATR multiples with live-edge projection
- **Snapshot:** Freezes MAs, sessions, PO3 candles, and bands at any selected historical timestamp

## How to use

1. Open TradingView and go to **Pine Editor**.
2. Paste the contents of [`public/scripts/mt4-manager.pine`](./public/scripts/mt4-manager.pine).
3. Click **Add to chart**.

## License

MIT
