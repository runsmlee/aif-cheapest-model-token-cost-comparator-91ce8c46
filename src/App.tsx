import { useState, useMemo, useCallback } from 'react';
import { parseCosts } from './lib/parseCosts';
import { useLocalStorage } from './hooks/useLocalStorage';
import { trackEvent } from './lib/analytics';

const STORAGE_KEY = 'cheapest-model-input';

const EXAMPLE_TEXT = 'Example: GPT-4o=15, Claude=12, Gemini=12, Llama=3';

export default function App() {
  const [input, setInput] = useLocalStorage<string>(STORAGE_KEY, '');
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => parseCosts(input), [input]);

  const showResult = submitted && result.models.length > 0;
  const showError = submitted && result.models.length === 0;

  const handleCompare = useCallback(() => {
    const parsed = parseCosts(input);
    trackEvent('compare_click', {
      model_count: parsed.models.length,
      has_result: parsed.models.length > 0,
    });
    setSubmitted(true);
  }, [input]);

  const cheapest = showResult ? result.models[result.cheapestIndex] : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero / Main tool */}
      <main className="flex-1 flex flex-col items-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-2xl">
          {/* Polished H1 targeting search intent */}
          <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-3">
            Compare LLM Token Costs — Find the Cheapest Model
          </h1>
          <p className="text-center text-gray-600 mb-8 text-base sm:text-lg">
            Paste your cost-per-1k-token list and instantly see which AI model
            offers the lowest price.
          </p>

          {/* Input card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6">
            <label
              htmlFor="cost-input"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Cost per 1K tokens (model=price)
            </label>
            <textarea
              id="cost-input"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-mono text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent min-h-[120px] resize-y"
              placeholder="GPT-4o=15, Claude=12, Gemini=12"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setSubmitted(false);
              }}
              aria-describedby="example-hint"
            />
            {/* Example line for context */}
            <p
              id="example-hint"
              className="mt-2 text-xs text-gray-500 font-mono"
            >
              {EXAMPLE_TEXT}
            </p>

            <button
              type="button"
              onClick={handleCompare}
              className="mt-4 w-full bg-brand hover:bg-brand-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2"
            >
              Find Cheapest Model
            </button>
          </div>

          {/* Error state */}
          {showError && (
            <div
              role="alert"
              className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
            >
              Please enter at least one valid model and price (e.g.,
              <span className="font-mono ml-1">GPT-4o=15</span>).
            </div>
          )}

          {/* Result */}
          {showResult && cheapest && (
            <div
              role="region"
              aria-label="Comparison result"
              className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Cheapest Model
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {result.models.length} model{result.models.length !== 1 ? 's' : ''} compared
              </p>

              <div className="rounded-lg bg-brand-light border border-brand/20 px-4 py-3 mb-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-bold text-gray-900">
                    {cheapest.name}
                  </span>
                  <span className="text-lg font-semibold text-brand-dark">
                    ${cheapest.cost.toFixed(2)}
                    <span className="text-sm font-normal text-gray-500">
                      {' '}/1K tokens
                    </span>
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  ${(cheapest.cost / 1000).toFixed(4)} per token
                </p>
              </div>

              {/* Full ranking */}
              <div className="space-y-1.5">
                {[...result.models]
                  .map((m, originalIndex) => ({ ...m, originalIndex }))
                  .sort((a, b) => a.cost - b.cost)
                  .map((m, rank) => (
                    <div
                      key={m.originalIndex}
                      className={`flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                        m.originalIndex === result.cheapestIndex
                          ? 'bg-brand-light font-medium'
                          : 'bg-gray-50'
                      }`}
                    >
                      <span className="text-gray-700">
                        {rank + 1}. {m.name}
                      </span>
                      <span className="font-mono text-gray-600">
                        ${m.cost.toFixed(2)}/1K
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-gray-400">
        Token cost comparator — paste, compare, decide.
      </footer>
    </div>
  );
}
