import { supportedCurrencies } from './currency.js'

const CurrencySelector = ({ currency, onCurrencyChange }) => (
  <label className="currency-selector">
    <span className="material-symbols-rounded">payments</span>
    <select value={currency} onChange={(event) => onCurrencyChange(event.target.value)} aria-label="Currency">
      {supportedCurrencies.map(([code]) => (
        <option value={code} key={code}>{code}</option>
      ))}
    </select>
  </label>
)

export default CurrencySelector
