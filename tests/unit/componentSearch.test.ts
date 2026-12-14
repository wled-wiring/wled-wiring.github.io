import { describe, expect, it } from 'vitest';

import de from '../../src/translations/de.json';
import { matchesSearch, normalizeSearchText } from '../../src/utils/componentSearch';

type CompTexts = { name: string; description: string };
const compData = de.compData as Record<string, CompTexts>;

function findComponents(query: string): string[] {
  return Object.entries(compData)
    .filter(([, c]) => matchesSearch(query, c.name, c.description))
    .map(([key]) => key);
}

describe('sidebar component search (TODO 88)', () => {
  it('treats spaces and dash-like characters as the same separator', () => {
    expect(normalizeSearchText('  DC-Verbinder ')).toBe('dc verbinder');
    expect(normalizeSearchText('WS2812 - LED\u2013Streifen')).toBe('ws2812 led streifen');
    expect(normalizeSearchText('eine \u2212-Leitung')).toBe('eine leitung');
    expect(normalizeSearchText('Relais\u2014Board')).toBe('relais board');
    expect(normalizeSearchText('Relais\u00adBoard')).toBe('relais board');
    expect(normalizeSearchText('Relais\uff0dBoard')).toBe('relais board');
    expect(normalizeSearchText('Relais\u00a0Board')).toBe('relais board');
  });

  it('finds hyphenated German components with spaces in the query', () => {
    expect(findComponents('DC Verbinder')).toContain('DC_JACK_FEMALE');
    expect(findComponents('5V Relais Board')).toContain('MHC_Relay5V');
    expect(findComponents('WS2812 LED').length).toBeGreaterThan(0);
  });

  it('finds words written together, hyphenated or spaced alike (TODO 89)', () => {
    expect(findComponents('Relaisboard')).toEqual(
      expect.arrayContaining(['MHC_Relay5V', 'MHC_Relay12V', 'MHC_Relay24V']),
    );
    expect(findComponents('DC-Verbinder')).toContain('DC_JACK_FEMALE');
    expect(matchesSearch('Relais Board', 'Relaisboard')).toBe(true);
    expect(matchesSearch('relaisboard', 'Relais-Board')).toBe(true);
  });

  it('does not match across words when the match starts inside a word (TODO 89 review)', () => {
    expect(findComponents('WLED')).not.toContain('SK6812_5V_30LPM');
    expect(findComponents('C3')).not.toContain('ESP32_30P');
    expect(matchesSearch('wled', 'RGBW LED-Streifen')).toBe(false);
    expect(matchesSearch('5a', 'RS-485 Adapter')).toBe(false);
    expect(matchesSearch('rs485', 'RS-485 Adapter')).toBe(true);
  });

  it('keeps plain substring behaviour', () => {
    expect(matchesSearch('relais', 'Relais-Board')).toBe(true);
    expect(matchesSearch('5V-Relais-Board', '5V Relais Board')).toBe(true);
    expect(matchesSearch('wago', 'Relais-Board')).toBe(false);
  });

  it('treats a query of only separators as empty', () => {
    expect(normalizeSearchText(' - ')).toBe('');
    expect(matchesSearch(' \u2212 ', 'Relais-Board')).toBe(false);
  });
});
