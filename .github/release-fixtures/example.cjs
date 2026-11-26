const {formatMinorUnits}=require('minor-unit-label'); const {amount,...options}={
  "amount": "9007199254740993",
  "currency": "USD",
  "scale": 2,
  "locale": "en-US"
}; console.log(formatMinorUnits(amount,options));