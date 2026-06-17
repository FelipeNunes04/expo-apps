import { useMemo, useState } from 'react';
import { parseAmount } from '../utils/currency';

export function useTipCalculator() {
  const [billText, setBillText] = useState('');
  const [tipPercent, setTipPercent] = useState(15);
  const [people, setPeople] = useState(1);

  const bill = parseAmount(billText);
  const tipAmount = (bill * tipPercent) / 100;
  const total = bill + tipAmount;
  const perPerson = people > 0 ? total / people : total;

  const results = useMemo(
    () => ({ tipAmount, total, perPerson }),
    [tipAmount, total, perPerson],
  );

  const incrementPeople = () => setPeople((p) => p + 1);
  const decrementPeople = () => setPeople((p) => Math.max(1, p - 1));

  return {
    billText,
    setBillText,
    tipPercent,
    setTipPercent,
    people,
    incrementPeople,
    decrementPeople,
    results,
  };
}
