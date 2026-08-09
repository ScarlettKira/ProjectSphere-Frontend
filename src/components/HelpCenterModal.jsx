import { useMemo, useState } from 'react';
import { ChevronDown, Mail, Search } from 'lucide-react';

const faqs = [
  {
    question: 'How do I upload a new project?',
    answer: 'Select Upload Project from the sidebar, complete the project details, category, members, and gallery steps, then select Upload. Your project will appear in Projects, Recently Uploaded, and your profile.',
  },
  {
    question: 'How do I edit or delete one of my projects?',
    answer: 'Open your profile, find the project, and use its three-dot menu. Choose Edit to update its information or Delete to remove it.',
  },
  {
    question: 'How do bookmarks work?',
    answer: 'Select the bookmark icon on a project card to save it. Open Bookmarks from the sidebar to search, filter, or remove saved projects.',
  },
  {
    question: 'How do I add project collaborators?',
    answer: 'During project upload, open the Project Members step and enter a member username or university email. You can then assign an appropriate project role.',
  },
  {
    question: 'Who can see my profile and projects?',
    answer: 'Open Account Management in Settings to choose your profile visibility. A project can also be marked public or private when backend privacy controls are connected.',
  },
  {
    question: 'How can I change my password?',
    answer: 'Open Password and Privacy in Settings, enter your current password, then enter and confirm a new password containing at least eight characters.',
  },
  {
    question: 'Which project images can I upload?',
    answer: 'Project Sphere supports JPG, PNG, and WEBP images up to 5 MB each. A project can include one thumbnail and up to five gallery images.',
  },
  {
    question: 'Why can’t I find a project?',
    answer: 'Clear the current search and category filters first. Private or deleted projects may not be available in public project results.',
  },
];

export default function HelpCenterModal({ onClose }) {
  const [query, setQuery] = useState('');
  const [openQuestion, setOpenQuestion] = useState(null);
  const visibleFaqs = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return faqs;
    return faqs.filter(item => `${item.question} ${item.answer}`.toLowerCase().includes(search));
  }, [query]);

  return <div className="password-modal-backdrop" role="presentation" onMouseDown={onClose}>
    <section className="password-modal help-center-modal" role="dialog" aria-modal="true" aria-labelledby="help-center-title" onMouseDown={event => event.stopPropagation()}>
      <button className="modal-close-button" type="button" onClick={onClose} aria-label="Close help center">×</button>
      <h2 id="help-center-title">Help Center</h2>
      <p>Find quick answers about using Project Sphere.</p>

      <label className="help-search">
        <Search aria-hidden="true"/>
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search help topics..." aria-label="Search help topics"/>
      </label>

      <div className="help-faq-list">
        {visibleFaqs.map((item, index) => {
          const isOpen = openQuestion === index;
          return <article className={`help-faq ${isOpen ? 'open' : ''}`} key={item.question}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpenQuestion(isOpen ? null : index)}>
              <span>{item.question}</span><ChevronDown aria-hidden="true"/>
            </button>
            {isOpen && <p>{item.answer}</p>}
          </article>;
        })}
        {!visibleFaqs.length && <div className="help-no-results"><strong>No matching questions</strong><span>Try a different keyword or contact support.</span></div>}
      </div>

      <footer className="help-contact">
        <div><strong>Still need help?</strong><span>Send our support team a message.</span></div>
        <a href="mailto:support@projectsphere.com"><Mail aria-hidden="true"/>Contact Support</a>
      </footer>
    </section>
  </div>;
}

