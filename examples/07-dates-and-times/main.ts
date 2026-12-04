// Dates are Unix times in seconds; times are HH:MM or HH:MM:SS.
import assert from 'node:assert/strict';
import { serializeFieldValue } from '@exponentialcms/datatypes';
import { show } from '../_mock/site.js';

const instant = new Date('2026-10-29T13:45:00Z');
assert.equal(serializeFieldValue('ezdatetime', instant), '1793281500');
assert.equal(serializeFieldValue('ezdatetime', instant.getTime()), '1793281500');         // epoch milliseconds
assert.equal(serializeFieldValue('ezdatetime', '2026-10-29T13:45:00Z'), '1793281500');    // ISO 8601
assert.equal(serializeFieldValue('ezdatetime', '2026-10-29T15:45:00+02:00'), '1793281500');
assert.equal(serializeFieldValue('ezdatetime', new Date('2026-10-29T13:45:00.999Z')), '1793281500'); // milliseconds dropped
assert.equal(serializeFieldValue('ezdate', '2026-10-29'), '1793232000'); // a date-only string is midnight UTC
assert.equal(serializeFieldValue('ezdate', '1969-12-31T23:59:59.500Z'), '-1'); // floored, also before 1970
assert.throws(() => serializeFieldValue('ezdate', 'next tuesday'), TypeError);

// times: the text is checked, a Date gives its LOCAL hours of the runtime's time zone
assert.equal(serializeFieldValue('eztime', '13:45'), '13:45');
assert.equal(serializeFieldValue('eztime', '9:05:30'), '9:05:30');
assert.throws(() => serializeFieldValue('eztime', '24:00'), TypeError);
assert.throws(() => serializeFieldValue('eztime', '13:45:00.5'), TypeError);
const local = new Date(2026, 9, 29, 8, 5, 9); // 08:05:09 local time
assert.equal(serializeFieldValue('eztime', local), '08:05:09');
show('dates and times: ok');
