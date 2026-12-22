import { FormEvent, useState } from 'react';
import { useAppDispatch } from '../../hooks/hooks';
import { sendCommentAction } from '../../store/api-actions';
import { MIN_COMMENT_LENGTH, MAX_COMMENT_LENGTH } from '../../const';

type CommentFormProps = {
  offerId: string;
};

const RATINGS = [
  { value: 5, label: 'perfect' },
  { value: 4, label: 'good' },
  { value: 3, label: 'not bad' },
  { value: 2, label: 'badly' },
  { value: 1, label: 'terribly' },
];

function CommentForm({ offerId }: CommentFormProps): JSX.Element {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const isFormValid =
    rating > 0 &&
    comment.length >= MIN_COMMENT_LENGTH &&
    comment.length <= MAX_COMMENT_LENGTH;

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();

    if (!isFormValid) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    dispatch(sendCommentAction({ rating, comment, offerId }))
      .unwrap()
      .then(() => {
        setRating(0);
        setComment('');
      })
      .catch(() => {
        setError('Не удалось отправить отзыв. Попробуйте ещё раз.');
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <form className="reviews__form form" onSubmit={handleSubmit}>
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>
      <div className="reviews__rating-form form__rating">
        {RATINGS.map(({ value, label }) => (
          <input
            key={value}
            className="form__rating-input visually-hidden"
            name="rating"
            value={value}
            id={`${value}-stars`}
            type="radio"
            title={label}
            checked={rating === value}
            onChange={() => setRating(value)}
            disabled={isSubmitting}
          />
        ))}
        {RATINGS.map(({ value, label }) => (
          <label
            key={value}
            htmlFor={`${value}-stars`}
            className="reviews__rating-label form__rating-label"
            title={label}
          >
            <svg className="form__star-image" width="37" height="33">
              <use xlinkHref="#icon-star"></use>
            </svg>
          </label>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={comment}
        onChange={(evt) => setComment(evt.target.value)}
        disabled={isSubmitting}
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set{' '}
          <span className="reviews__star">rating</span> and describe your stay
          with at least{' '}
          <b className="reviews__text-amount">
            {MIN_COMMENT_LENGTH} characters
          </b>
          .
        </p>
        {error && (
          <p className="reviews__error" data-testid="error">
            {error}
          </p>
        )}
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={!isFormValid || isSubmitting}
        >
          {isSubmitting ? 'Sending...' : 'Submit'}
        </button>
      </div>
    </form>
  );
}

export default CommentForm;
