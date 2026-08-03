import { useRef } from 'react';
import { Upload } from 'lucide-react';

export default function CTA({ setToast }) {
  const fileInputRef = useRef(null);

  const handleUpload = (event) => {
    const [file] = event.target.files;
    if (file) setToast(`${file.name} is ready to upload.`);
    event.target.value = '';
  };

  return (
    <section className="cta-section" id="about">
      <div className="cta-card">
        <h2>Ready to launch your next big idea?</h2>
        <p>Join thousands of students building the future today.</p>
        <button className="upload-button" onClick={() => fileInputRef.current?.click()}><Upload size={20} /> Upload Project</button>
        <input ref={fileInputRef} type="file" hidden onChange={handleUpload} accept=".pdf,.ppt,.pptx,.zip,image/*" />
      </div>
    </section>
  );
}
