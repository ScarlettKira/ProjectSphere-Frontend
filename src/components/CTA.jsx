import { Upload } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section className="cta-section" id="about">
      <div className="cta-card">
        <h2>Ready to launch your next big idea?</h2>
        <p>Join thousands of students building the future today.</p>
        <Link className="upload-button" to="/login"><Upload size={20} /> Upload Project</Link>
      </div>
    </section>
  );
}
