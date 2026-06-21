import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import App from '../src/App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    cleanup();
  });

  it('renders the polished H1 with search-intent keywords', () => {
    render(<App />);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent).toBe('Compare LLM Token Costs — Find the Cheapest Model');
  });

  it('shows the example line below the input', () => {
    render(<App />);
    expect(screen.getByText(/Example:/i)).toBeInTheDocument();
    expect(screen.getByText(/GPT-4o=15/i)).toBeInTheDocument();
  });

  it('renders a textarea for input', () => {
    render(<App />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders a compare button', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /compare|find|cheapest/i })).toBeInTheDocument();
  });

  it('finds the cheapest model when compare is clicked', () => {
    render(<App />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'GPT-4o=15, Claude=8, Gemini=12' } });

    const button = screen.getByRole('button', { name: /compare|find|cheapest/i });
    fireEvent.click(button);

    const resultRegion = screen.getByRole('region', { name: /comparison result/i });
    expect(resultRegion).toBeInTheDocument();
    expect(screen.getByText('$8.00')).toBeInTheDocument();
    expect(screen.getByText(/\$0\.0080/)).toBeInTheDocument();
  });

  it('shows an error message for empty input on submit', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /compare|find|cheapest/i });
    fireEvent.click(button);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('persists input to localStorage', () => {
    render(<App />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'GPT-4o=15, Claude=8' } });

    const stored = localStorage.getItem('cheapest-model-input');
    expect(stored).toBeTruthy();
    expect(JSON.parse(stored!)).toBe('GPT-4o=15, Claude=8');
  });

  it('restores input from localStorage on mount', () => {
    localStorage.setItem('cheapest-model-input', JSON.stringify('GPT-4o=15, Claude=8'));
    render(<App />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.value).toBe('GPT-4o=15, Claude=8');
  });

  it('tracks analytics event on compare', () => {
    const trackSpy = vi.fn();
    window.aif = { track: trackSpy };
    render(<App />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'GPT-4o=15, Claude=8' } });
    const button = screen.getByRole('button', { name: /compare|find|cheapest/i });
    fireEvent.click(button);
    expect(trackSpy).toHaveBeenCalled();
    delete window.aif;
  });
});
