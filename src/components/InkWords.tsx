interface InkWordsProps {
  text: string;
}

/**
 * Splits text into word spans marked with `data-ink-word` so the scroll-driven
 * ink reveal controller can progressively illuminate each word while preserving
 * native wrapping, copy-paste text, and screen-reader reading order.
 */
export function InkWords({ text }: InkWordsProps) {
  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, idx) =>
        !token || /^\s+$/.test(token) ? (
          token
        ) : (
          <span key={idx} data-ink-word>
            {token}
          </span>
        ),
      )}
    </>
  );
}
