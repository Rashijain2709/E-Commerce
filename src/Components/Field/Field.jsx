import { useId } from 'react';
import './Field.scss';

/** Marks a field that must be filled in. */
export const Star = () => <span className="star" aria-hidden="true"> *</span>;

/** Says once, at the top of a form, what the star means. */
export const StarNote = () => <p className="quiet"><Star /> means you must fill it in</p>;

export const FieldError = ({ id, children }) => <p id={id} className="field-error">{children}</p>;

/** A labelled input (or textarea) with its own error message below it. */
const Field = ({ label, error, hint, required = true, as: Control = 'input', ...props }) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}{required && <Star />}</label>
      <Control
        id={id} aria-required={required} aria-invalid={Boolean(error)} className={error ? 'invalid' : undefined}
        aria-describedby={[error && `${id}error`, hint && `${id}hint`].filter(Boolean).join(' ') || undefined} {...props}
      />
      {error && <FieldError id={`${id}error`}>{error}</FieldError>}
      {hint && <span id={`${id}hint`} className="quiet">{hint}</span>}
    </div>
  );
};

export default Field;
