import { useEffect, useRef, useState } from 'react';
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, ArrowUpDown, Bold, Check, ChevronDown, CloudUpload, IndentDecrease, IndentIncrease, Italic, Link, List, Minus, Plus, Redo2, Search, Strikethrough, Trash2, Underline, Undo2, UsersRound } from 'lucide-react';

const semestersByBatch = {
  2018: 10,
  2019: 10,
  2021: 9,
  2022: 8,
  2023: 6,
  2024: 4,
  2025: 2,
};
const semesterNames = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function getUserBatchYear(user) {
  const candidates = [user?.batch, user?.classYear, user?.class_year];
  for (const candidate of candidates) {
    const match = String(candidate || '').match(/\b(20\d{2})\b/);
    if (match && semestersByBatch[Number(match[1])]) return Number(match[1]);
  }
  return null;
}

export default function UploadProjectView({ onCancel, onUpload, user }) {
  const batchYear = getUserBatchYear(user);
  const availableSemesters = semesterNames
    .slice(0, semestersByBatch[batchYear] || semesterNames.length)
    .map((label, index) => ({ value: String(index + 1), label }));
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ title: '', tagline: '', description: '', category: '', semester: '', tags: ['Figma', 'Python', 'React'], repository: '', video: '' });
  const [tag, setTag] = useState('');
  const [thumbnail, setThumbnail] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [members, setMembers] = useState([]);
  const [memberQuery, setMemberQuery] = useState('');
  const galleryInput = useRef(null);
  const descriptionEditor = useRef(null);
  const descriptionSelection = useRef(null);
  const [activeFormats, setActiveFormats] = useState([]);
  const [descriptionFontLevel, setDescriptionFontLevel] = useState(3);
  const [showBulletStyles, setShowBulletStyles] = useState(false);
  const [showLineSpacing, setShowLineSpacing] = useState(false);
  const [descriptionLineSpacing, setDescriptionLineSpacing] = useState('1');
  const [validationMessage, setValidationMessage] = useState('');
  const update = event => {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    setValidationMessage('');
  };
  const addTag = () => {
    const value = tag.trim();
    if (value && !form.tags.includes(value)) setForm(current => ({ ...current, tags: [...current.tags, value] }));
    setTag('');
  };
  const addMember = event => {
    if (event.key !== 'Enter' || !memberQuery.trim()) return;
    event.preventDefault();
    const member = memberQuery.trim();
    setMembers(current => current.some(item => item.identifier.toLowerCase() === member.toLowerCase())
      ? current
      : [...current, { id: Date.now(), name: member.split('@')[0], identifier: member, role: 'Developer' }]);
    setMemberQuery('');
  };
  const chooseGallery = event => setGallery(current => [...current, ...Array.from(event.target.files).slice(0, 5 - current.length)]);
  const syncDescription = () => {
    setForm(current => ({ ...current, description: descriptionEditor.current?.innerText || '' }));
    setValidationMessage('');
  };
  const refreshFormats = () => {
    const formats = ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'];
    setActiveFormats(formats.filter(command => document.queryCommandState(command)));
    const level = Number.parseInt(document.queryCommandValue('fontSize'), 10);
    if (level >= 1 && level <= 7) setDescriptionFontLevel(level);
  };
  const formatDescription = (command, value = null) => {
    descriptionEditor.current?.focus();
    document.execCommand(command, false, value);
    syncDescription();
    refreshFormats();
  };
  const rememberDescriptionSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && descriptionEditor.current?.contains(selection.anchorNode)) descriptionSelection.current = selection.getRangeAt(0).cloneRange();
  };
  const formatDescriptionColor = (command, value) => {
    const selection = window.getSelection();
    if (descriptionSelection.current && selection) {
      selection.removeAllRanges();
      selection.addRange(descriptionSelection.current);
    }
    formatDescription(command, value);
  };
  const getCurrentDescriptionBlock = () => {
    const selection = window.getSelection();
    let block = selection?.anchorNode?.nodeType === Node.TEXT_NODE ? selection.anchorNode.parentElement : selection?.anchorNode;
    if (!descriptionEditor.current?.contains(block)) block = descriptionEditor.current;
    while (block?.parentElement !== descriptionEditor.current && block !== descriptionEditor.current) block = block.parentElement;
    return block;
  };
  const applyDescriptionLineSpacing = spacing => {
    const selection = window.getSelection();
    if (descriptionSelection.current && selection) {
      selection.removeAllRanges();
      selection.addRange(descriptionSelection.current);
    }
    const block = getCurrentDescriptionBlock();
    if (block) block.style.lineHeight = spacing;
    setDescriptionLineSpacing(spacing);
    setShowLineSpacing(false);
    syncDescription();
  };
  const changeDescriptionFontSize = direction => {
    descriptionEditor.current?.focus();
    const queriedLevel = Number.parseInt(document.queryCommandValue('fontSize'), 10);
    const currentLevel = queriedLevel >= 1 && queriedLevel <= 7 ? queriedLevel : descriptionFontLevel;
    const nextLevel = Math.min(7, Math.max(1, currentLevel + direction));
    document.execCommand('fontSize', false, String(nextLevel));
    setDescriptionFontLevel(nextLevel);
    syncDescription();
  };
  const applyBulletStyle = (type, ordered = false) => {
    const selection = window.getSelection();
    if (descriptionSelection.current && selection) {
      selection.removeAllRanges();
      selection.addRange(descriptionSelection.current);
    }
    descriptionEditor.current?.focus();
    document.execCommand(ordered ? 'insertOrderedList' : 'insertUnorderedList', false, null);
    let node = selection?.anchorNode?.nodeType === Node.TEXT_NODE ? selection.anchorNode.parentElement : selection?.anchorNode;
    while (node && node !== descriptionEditor.current && !['UL', 'OL'].includes(node.tagName)) node = node.parentElement;
    if (node && node !== descriptionEditor.current) node.style.listStyleType = type;
    setShowBulletStyles(false);
    syncDescription();
    refreshFormats();
  };
  const addDescriptionLink = () => {
    const url = window.prompt('Enter the link URL');
    if (url) formatDescription('createLink', url);
  };
  const startDescriptionEditing = () => {
    if (!descriptionEditor.current?.innerText.trim()) {
      document.execCommand('removeFormat');
      setActiveFormats([]);
    } else refreshFormats();
  };
  const validateStep = currentStep => {
    if (currentStep === 1 && !form.title.trim()) {
      setValidationMessage('Project title is required.');
      return false;
    }
    if (currentStep === 1 && !form.description.trim()) {
      setValidationMessage('Project description is required.');
      return false;
    }
    if (currentStep === 2 && !form.category) {
      setValidationMessage('Please select a project category.');
      return false;
    }
    if (currentStep === 3 && !form.semester) {
      setValidationMessage('Please select a semester.');
      return false;
    }
    setValidationMessage('');
    return true;
  };
  const goNext = () => {
    if (validateStep(step)) setStep(current => current + 1);
  };
  const submit = () => {
    const invalidStep = [1, 2, 3].find(currentStep => !validateStep(currentStep));
    if (invalidStep) {
      setStep(invalidStep);
      return;
    }

    const projectData = new FormData();
    projectData.append('title', form.title.trim());
    projectData.append('tagline', form.tagline.trim());
    projectData.append('description', form.description.trim());
    projectData.append('category_id', form.category);
    projectData.append('technologies_used', form.tags.join(', '));
    projectData.append('github_link', form.repository.trim());
    projectData.append('demo_video_url', form.video.trim());
    projectData.append('status', 'public');
    projectData.append('semester', form.semester);
    if (batchYear) projectData.append('batch_year', String(batchYear));

    if (thumbnail) projectData.append('image', thumbnail);
    gallery.forEach(file => projectData.append('gallery_images[]', file));

    return onUpload(projectData, members.map(member => ({
      member: member.identifier,
      role: member.role,
    })));
  };

  return <section className="upload-project-view">
    <header><h1>Upload New Project</h1><p>Share your innovation within university network.</p></header>
    <ol className="upload-progress" style={{ '--upload-progress': (step - 1) / 3 }} aria-label={`Upload progress, step ${step} of 4`}>
      {[1, 2, 3, 4].map(number => <li key={number} className={number <= step ? 'complete' : ''} aria-current={number === step ? 'step' : undefined}><span>{number}</span></li>)}
    </ol>

    <div className="upload-step">
      {step === 1 && <>
        <UploadField label="Project Title"><input name="title" value={form.title} onChange={update} placeholder="e.g., Project Sphere"/></UploadField>
        <UploadField label="Tagline"><input name="tagline" value={form.tagline} onChange={update} placeholder="A brief one-sentence summary"/></UploadField>
        <UploadField label="Description"><div className="upload-editor"><div className="editor-tools" role="toolbar" aria-label="Description formatting">
          <button type="button" aria-label="Undo" onMouseDown={event => event.preventDefault()} onClick={() => formatDescription('undo')}><Undo2/></button>
          <button type="button" aria-label="Redo" onMouseDown={event => event.preventDefault()} onClick={() => formatDescription('redo')}><Redo2/></button>
          <span className="editor-size" aria-label="Text size"><button type="button" aria-label="Decrease text size" disabled={descriptionFontLevel === 1} onMouseDown={event => event.preventDefault()} onClick={() => changeDescriptionFontSize(-1)}><Minus/></button><small>{[10, 13, 16, 18, 24, 32, 48][descriptionFontLevel - 1]}</small><button type="button" aria-label="Increase text size" disabled={descriptionFontLevel === 7} onMouseDown={event => event.preventDefault()} onClick={() => changeDescriptionFontSize(1)}><Plus/></button></span>
          <FormatButton label="Bold" command="bold" activeFormats={activeFormats} onFormat={formatDescription}><Bold/></FormatButton>
          <FormatButton label="Italic" command="italic" activeFormats={activeFormats} onFormat={formatDescription}><Italic/></FormatButton>
          <FormatButton label="Underline" command="underline" activeFormats={activeFormats} onFormat={formatDescription}><Underline/></FormatButton>
          <FormatButton label="Strikethrough" command="strikeThrough" activeFormats={activeFormats} onFormat={formatDescription}><Strikethrough/></FormatButton>
          <label className="editor-text-color" title="Text color" onMouseDown={rememberDescriptionSelection}><input type="color" defaultValue="#62646d" onChange={event => formatDescriptionColor('foreColor', event.target.value)}/><span>A</span></label>
          <button type="button" aria-label="Add link" onMouseDown={event => event.preventDefault()} onClick={addDescriptionLink}><Link/></button>
          <span className="bullet-picker"><button type="button" title="Bullet styles" aria-label="Choose bullet style" aria-expanded={showBulletStyles} className={activeFormats.includes('insertUnorderedList') || activeFormats.includes('insertOrderedList') ? 'active' : ''} onMouseDown={event => { event.preventDefault(); rememberDescriptionSelection(); }} onClick={() => setShowBulletStyles(current => !current)}><List/><ChevronDown/></button>{showBulletStyles && <span className="bullet-menu" role="menu"><strong>Bullet Library</strong><span className="bullet-library">
            {[['disc', false, 'Filled bullets'], ['circle', false, 'Hollow bullets'], ['square', false, 'Square bullets'], ['decimal', true, 'Numbered list'], ['lower-alpha', true, 'Lettered list'], ['upper-roman', true, 'Roman numeral list']].map(([type, ordered, label]) => <button key={type} type="button" role="menuitem" title={label} aria-label={label} onMouseDown={event => event.preventDefault()} onClick={() => applyBulletStyle(type, ordered)}><span className={`bullet-preview ${type}`} aria-hidden="true"><i/><i/><i/></span></button>)}
          </span></span>}</span>
          <FormatButton label="Align left" command="justifyLeft" activeFormats={activeFormats} onFormat={formatDescription}><AlignLeft/></FormatButton>
          <FormatButton label="Align center" command="justifyCenter" activeFormats={activeFormats} onFormat={formatDescription}><AlignCenter/></FormatButton>
          <FormatButton label="Align right" command="justifyRight" activeFormats={activeFormats} onFormat={formatDescription}><AlignRight/></FormatButton>
          <FormatButton label="Justify" command="justifyFull" activeFormats={activeFormats} onFormat={formatDescription}><AlignJustify/></FormatButton>
          <span className="line-spacing-picker"><button type="button" title="Line and paragraph spacing" aria-label="Line and paragraph spacing" aria-expanded={showLineSpacing} className={`line-spacing-button ${descriptionLineSpacing !== '1' ? 'active' : ''}`} onMouseDown={event => { event.preventDefault(); rememberDescriptionSelection(); }} onClick={() => setShowLineSpacing(current => !current)}><span className="line-spacing-icon"><ArrowUpDown/><AlignJustify/></span><ChevronDown/></button>{showLineSpacing && <span className="line-spacing-menu" role="menu">
            {['1', '1.15', '1.5', '2', '2.5', '3'].map(spacing => <button key={spacing} type="button" role="menuitemradio" aria-checked={descriptionLineSpacing === spacing} onMouseDown={event => event.preventDefault()} onClick={() => applyDescriptionLineSpacing(spacing)}><span>{descriptionLineSpacing === spacing && <Check/>}</span>{spacing}</button>)}
          </span>}</span>
          <button type="button" aria-label="Decrease indent" onMouseDown={event => event.preventDefault()} onClick={() => formatDescription('outdent')}><IndentDecrease/></button>
          <button type="button" aria-label="Increase indent" onMouseDown={event => event.preventDefault()} onClick={() => formatDescription('indent')}><IndentIncrease/></button>
        </div><div ref={descriptionEditor} className="description-editor" contentEditable role="textbox" aria-label="Project description" aria-multiline="true" data-placeholder="Describe about your project..." onFocus={startDescriptionEditing} onInput={syncDescription} onKeyUp={refreshFormats} onMouseUp={refreshFormats}/></div></UploadField>
      </>}
      {step === 2 && <>
        <UploadField label="Category"><select name="category" value={form.category} onChange={update} required aria-invalid={!form.category && Boolean(validationMessage)}>
          <option value="">Select a category</option>
          <optgroup label="Software Development">
            <option value="2">Web Development</option><option value="2">Frontend Development</option><option value="2">Backend Development</option><option value="2">Full-Stack Development</option><option value="3">Mobile App Development</option><option value="10">Desktop Application Development</option><option value="10">Game Development</option><option value="10">Software Engineering</option><option value="2">API Development</option>
          </optgroup>
          <optgroup label="Data and Artificial Intelligence">
            <option value="1">Artificial Intelligence</option><option value="1">Machine Learning</option><option value="1">Deep Learning</option><option value="5">Data Science</option><option value="5">Data Analytics</option><option value="5">Big Data</option><option value="1">Natural Language Processing</option><option value="1">Computer Vision</option><option value="6">Robotics</option>
          </optgroup>
          <optgroup label="Infrastructure and Security">
            <option value="10">Cloud Computing</option><option value="10">DevOps</option><option value="8">Cybersecurity</option><option value="10">Network Engineering</option><option value="10">Database Management</option><option value="10">System Administration</option><option value="9">Internet of Things (IoT)</option><option value="7">Embedded Systems</option><option value="10">Blockchain</option>
          </optgroup>
          <optgroup label="Design and Emerging Technology">
            <option value="4">UI/UX Design</option><option value="4">Human-Computer Interaction</option><option value="10">AR/VR Development</option><option value="10">Quantum Computing</option><option value="10">Information Systems</option><option value="10">IT Support and Services</option><option value="10">Research and Innovation</option>
          </optgroup>
        </select></UploadField>
        <UploadField label="Project Thumbnail"><label className="upload-dropzone"><input type="file" accept="image/*" onChange={event => setThumbnail(event.target.files[0] || null)}/>{thumbnail ? <FilePreview file={thumbnail} alt="Selected project thumbnail"/> : <><CloudUpload/><span>Select a photo or drag and drop here...</span></>}</label></UploadField>
        <UploadField label="Tech Stack/Tags"><div className="tag-input"><input value={tag} onChange={event => setTag(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addTag(); } }} placeholder="e.g., HTML, Javascript, Java"/><button type="button" onClick={addTag} aria-label="Add tag"><Plus/></button></div><div className="upload-tags">{form.tags.map(item => <button type="button" key={item} onClick={() => setForm(current => ({ ...current, tags: current.tags.filter(tagItem => tagItem !== item) }))}>{item} ×</button>)}</div></UploadField>
      </>}
      {step === 3 && <>
        <h2>Project Members</h2>
        <UploadField label="Find members by Username"><label className="member-search"><Search/><input value={memberQuery} onChange={event => setMemberQuery(event.target.value)} onKeyDown={addMember} placeholder="E.g,roll_number@miit.edu.mm"/></label></UploadField>
        <div className={`active-members ${members.length ? '' : 'empty'}`}><h3>Active Members</h3>{members.length === 0 && <div className="active-members-empty"><UsersRound aria-hidden="true"/><strong>No active members</strong><p>Search by username or email to add a collaborator.</p></div>}{members.map(member => <article key={member.id}><b>{member.name.slice(0, 2).toUpperCase()}</b><div><strong>{member.name}</strong><small>{member.identifier}</small></div><select value={member.role} onChange={event => setMembers(current => current.map(item => item.id === member.id ? { ...item, role: event.target.value } : item))}><option>Developer</option><option>UI Designer</option><option>Project Lead</option></select><button type="button" onClick={() => setMembers(current => current.filter(item => item.id !== member.id))} aria-label={`Remove ${member.name}`}><Trash2/></button></article>)}</div>
        <UploadField label="Semester"><select className="upload-semester" name="semester" value={form.semester} onChange={update} required><option value="">Select a semester</option>{availableSemesters.map(semester => <option key={semester.value} value={semester.value}>Semester {semester.label}</option>)}</select></UploadField>
      </>}
      {step === 4 && <>
        <div className="gallery-heading"><h2>Gallery Screenshot</h2><small>up to 5 images</small></div>
        <div className="gallery-picker"><button type="button" onClick={() => galleryInput.current?.click()}><Plus/></button><input ref={galleryInput} type="file" accept="image/*" multiple onChange={chooseGallery}/>{gallery.map((file, index) => <FilePreview key={`${file.name}-${file.lastModified}-${index}`} file={file} alt={`Gallery selection ${index + 1}`}/>)}</div>
        <UploadField label={<>Live Demo / Repository <em>(optional)</em></>}><input name="repository" value={form.repository} onChange={update} placeholder="https://..."/></UploadField>
        <UploadField label={<>Demo Video URL <em>(optional)</em></>}><input name="video" value={form.video} onChange={update} placeholder="https://..."/></UploadField>
      </>}
    </div>

    {validationMessage && <p className="upload-validation-message" role="alert">{validationMessage}</p>}
    <footer className="upload-controls"><button type="button" className="upload-secondary" onClick={step === 1 ? onCancel : () => { setValidationMessage(''); setStep(current => current - 1); }}>{step === 1 ? 'Cancel' : 'Previous'}</button><button type="button" className="upload-next" onClick={step === 4 ? submit : goNext}>{step === 4 ? 'Upload' : 'Next'}</button></footer>
  </section>;
}

function UploadField({ label, children }) {
  return <div className="upload-field"><span>{label}</span>{children}</div>;
}

function FilePreview({ file, alt }) {
  const [source, setSource] = useState('');

  useEffect(() => {
    const reader = new FileReader();
    reader.addEventListener('load', () => setSource(String(reader.result || '')));
    reader.readAsDataURL(file);

    return () => {
      if (reader.readyState === FileReader.LOADING) reader.abort();
    };
  }, [file]);

  return source ? <img src={source} alt={alt}/> : null;
}

function FormatButton({ label, command, activeFormats, onFormat, children }) {
  const active = activeFormats.includes(command);
  return <button type="button" title={label} aria-label={label} aria-pressed={active} className={active ? 'active' : ''} onMouseDown={event => event.preventDefault()} onClick={() => onFormat(command)}>{children}</button>;
}
