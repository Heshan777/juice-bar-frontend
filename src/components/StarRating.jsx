// client/src/components/StarRating.jsx — Interactive & display-only star rating
export default function StarRating({ value = 0, onChange = null, size = '1.5rem' }) {
    const stars = [1, 2, 3, 4, 5];
    const interactive = typeof onChange === 'function';

    return (
        <div className="star-rating" role={interactive ? 'radiogroup' : undefined}>
            {stars.map(star => (
                <button
                    key={star}
                    type="button"
                    className={`star${star <= value ? ' filled' : ''}`}
                    style={{ fontSize: size, cursor: interactive ? 'pointer' : 'default' }}
                    onClick={interactive ? () => onChange(star) : undefined}
                    aria-label={interactive ? `Rate ${star} star${star > 1 ? 's' : ''}` : undefined}
                    tabIndex={interactive ? 0 : -1}
                >
                    ★
                </button>
            ))}
        </div>
    );
}
