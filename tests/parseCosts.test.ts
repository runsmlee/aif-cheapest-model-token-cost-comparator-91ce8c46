import { describe, it, expect } from 'vitest';
import { parseCosts } from '../src/lib/parseCosts';

describe('parseCosts', () => {
  it('parses a simple comma-separated list with = separator', () => {
    const result = parseCosts('GPT-4o=15, Claude=12, Gemini=12');
    expect(result.models).toHaveLength(3);
    expect(result.models[0]).toEqual({ name: 'GPT-4o', cost: 15 });
    expect(result.models[1]).toEqual({ name: 'Claude', cost: 12 });
    expect(result.models[2]).toEqual({ name: 'Gemini', cost: 12 });
  });

  it('parses colon-separated entries', () => {
    const result = parseCosts('GPT-4o: 15, Claude: 12');
    expect(result.models).toHaveLength(2);
    expect(result.models[0].cost).toBe(15);
    expect(result.models[1].cost).toBe(12);
  });

  it('parses newline-separated entries', () => {
    const result = parseCosts('GPT-4o=15\nClaude=12\nGemini=10');
    expect(result.models).toHaveLength(3);
  });

  it('handles decimal costs', () => {
    const result = parseCosts('Model-A=0.25, Model-B=0.50');
    expect(result.models[0].cost).toBe(0.25);
    expect(result.models[1].cost).toBe(0.50);
  });

  it('returns the cheapest model index correctly', () => {
    const result = parseCosts('GPT-4o=15, Claude=8, Gemini=12');
    expect(result.cheapestIndex).toBe(1);
    expect(result.models[result.cheapestIndex].name).toBe('Claude');
  });

  it('returns index 0 for first cheapest on tie', () => {
    const result = parseCosts('GPT-4o=10, Claude=10, Gemini=12');
    expect(result.cheapestIndex).toBe(0);
  });

  it('returns empty models and -1 index for empty input', () => {
    const result = parseCosts('');
    expect(result.models).toEqual([]);
    expect(result.cheapestIndex).toBe(-1);
  });

  it('returns empty models for whitespace-only input', () => {
    const result = parseCosts('   \n  \t  ');
    expect(result.models).toEqual([]);
    expect(result.cheapestIndex).toBe(-1);
  });

  it('skips invalid entries (no number)', () => {
    const result = parseCosts('GPT-4o=15, InvalidEntry, Claude=12');
    expect(result.models).toHaveLength(2);
    expect(result.models.map(m => m.name)).toEqual(['GPT-4o', 'Claude']);
  });

  it('handles a single model', () => {
    const result = parseCosts('GPT-4o=15');
    expect(result.models).toHaveLength(1);
    expect(result.cheapestIndex).toBe(0);
  });

  it('handles semicolon separators', () => {
    const result = parseCosts('GPT-4o=15; Claude=12; Gemini=10');
    expect(result.models).toHaveLength(3);
    expect(result.cheapestIndex).toBe(2);
  });

  it('is case-insensitive for separators but preserves model name', () => {
    const result = parseCosts('gpt-4o=15, Claude=12');
    expect(result.models[0].name).toBe('gpt-4o');
    expect(result.models[1].name).toBe('Claude');
  });
});
