import { useState } from 'react';

export default function FeedbackModal({ onClose }) {
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = event => {
    event.preventDefault();
    setSubmitted(true);
  };

  return <div className="password-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="password-modal feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-title">
      <button className="modal-close-button" type="button" onClick={onClose} aria-label="Close feedback form">×</button>
      <h2 id="feedback-title">Share Your Feedback</h2>
      <p>Tell us about your experience with Project Sphere.</p>
      {submitted ? <div className="feedback-success" role="status">
        <strong>Thank you for your feedback!</strong>
        <p>Your response helps us improve the website experience.</p>
        <button type="button" onClick={onClose}>Done</button>
      </div> : <form className="feedback-form" onSubmit={submit}>
        <label htmlFor="website-feedback">Your feedback</label>
        <textarea id="website-feedback" required minLength="5" maxLength="1000" value={feedback} onChange={event => setFeedback(event.target.value)} placeholder="What did you like, and what could we improve?" autoFocus/>
        <small>{feedback.length}/1000</small>
        <div className="password-form-actions"><button type="button" className="cancel-password-button" onClick={onClose}>Cancel</button><button type="submit" className="save-password-button">Submit Feedback</button></div>
      </form>}
    </section>
  </div>;
}
