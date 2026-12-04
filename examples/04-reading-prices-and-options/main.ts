// Shop datatypes: prices, prices per currency, options, ranges and enums.
import assert from 'node:assert/strict';
import type { CurrencyPrice, EnumValue, Option, OptionGroup, OptionList, Price, Range } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

const price: Price = { price: 19.9, incVat: 19.9, exVat: 16.72, vatPercent: 19 };
const shown = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(price.incVat ?? 0);
assert.equal(shown, '€19.90');

const prices: CurrencyPrice[] = [{ currency: 'EUR', value: 19.9, type: 1 }, { currency: 'USD', value: 21.5, type: 1 }];
assert.equal(prices.find((p) => p.currency === 'USD')?.value, 21.5);

const large: Option = { id: 2, value: 'Large', additionalPrice: 1.5 };
const size: OptionList = { name: 'Size', options: [{ id: 1, value: 'Small', additionalPrice: 0 }, large] };
const groups: OptionGroup[] = [size, { name: 'Colour', options: [{ id: 1, value: 'Blue', additionalPrice: null }] }];
const total = (price.incVat ?? 0) + (size.options.find((o) => o.value === 'Large')?.additionalPrice ?? 0);
assert.equal(total, 21.4);
assert.equal(groups.length, 2);

const range: Range = { name: 'Quantity', start: 1, stop: 5, step: 2 };
const steps: number[] = [];
for (let v = range.start ?? 0; v <= (range.stop ?? 0); v += range.step ?? 1) steps.push(v);
assert.deepEqual(steps, [1, 3, 5]);

const colours: EnumValue[] = [{ element: 'Red', value: 'red' }];
show(shown, total, steps, colours[0]?.element);
assert.equal(colours[0]?.value, 'red');
