import { useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CloudUpload,
  Italic,
  Link,
  List,
  Plus,
  Search,
  Trash2,
  Underline,
} from "lucide-react";

const initialMembers = [
  { id: 1, name: "Sarah", email: "example@mail.com", role: "Developer" },
  { id: 2, name: "Sarah", email: "example@mail.com", role: "UI Designer" },
];

export default function UploadProjectView({ onCancel, onUpload }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    tagline: "",
    description: "",
    category: "",
    tags: [],
    repository: "",
    demoLink: "",
    video: "",
  });
  const [tag, setTag] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [members, setMembers] = useState(initialMembers);
  const [memberQuery, setMemberQuery] = useState("");
  const galleryInput = useRef(null);
  const update = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  const addTag = () => {
    const value = tag.trim();
    if (value && !form.tags.includes(value))
      setForm((current) => ({ ...current, tags: [...current.tags, value] }));
    setTag("");
  };
  const addMember = (event) => {
    if (event.key !== "Enter" || !memberQuery.trim()) return;
    event.preventDefault();
    setMembers((current) => [
      ...current,
      {
        id: Date.now(),
        name: memberQuery.split("@")[0],
        email: memberQuery,
        role: "Developer",
      },
    ]);
    setMemberQuery("");
  };
  const chooseGallery = (event) =>
    setGallery((current) => [
      ...current,
      ...Array.from(event.target.files).slice(0, 5 - current.length),
    ]);
  const submit = () => {
    console.log("UPLOADPROJECTVIEW SUBMIT RUNNING");

    const projectData = new FormData();

    projectData.append("title", form.title.trim());
    projectData.append("tagline", form.tagline.trim());
    projectData.append("description", form.description.trim());
    projectData.append("category_id", form.category);

    projectData.append("technologies_used", form.tags.join(", "));

    projectData.append("github_link", form.repository.trim());

    projectData.append("demo_link", form.demoLink.trim());

    projectData.append("demo_video_url", form.video.trim());

    projectData.append("status", "public");

    if (thumbnail) {
      projectData.append("image", thumbnail);
    }

    gallery.forEach((file) => {
      projectData.append("gallery_images[]", file);
    });

    console.log("onUpload =", onUpload);

    for (const [key, value] of projectData.entries()) {
      console.log(key, value);
    }

    console.log("CALLING PARENT onUpload");

    onUpload(projectData);
  };

  return (
    <section className="upload-project-view">
      <header>
        <h1>Upload New Project</h1>
        <p>Share your innovation within university network.</p>
      </header>
      <ol
        className="upload-progress"
        style={{ "--upload-progress": (step - 1) / 3 }}
        aria-label={`Upload progress, step ${step} of 4`}
      >
        {[1, 2, 3, 4].map((number) => (
          <li
            key={number}
            className={number <= step ? "complete" : ""}
            aria-current={number === step ? "step" : undefined}
          >
            <span>{number}</span>
          </li>
        ))}
      </ol>

      <div className="upload-step">
        {step === 1 && (
          <>
            <UploadField label="Project Title">
              <input
                name="title"
                value={form.title}
                onChange={update}
                placeholder="e.g., Project Sphere"
              />
            </UploadField>
            <UploadField label="Tagline">
              <input
                name="tagline"
                value={form.tagline}
                onChange={update}
                placeholder="A brief one-sentence summary"
              />
            </UploadField>
            <UploadField label="Description">
              <div className="upload-editor">
                <div className="editor-tools">
                  <button>
                    <Bold />
                  </button>
                  <button>
                    <Italic />
                  </button>
                  <button>
                    <Underline />
                  </button>
                  <button>
                    <Link />
                  </button>
                  <button>
                    <List />
                  </button>
                  <button>
                    <AlignLeft />
                  </button>
                  <button>
                    <AlignCenter />
                  </button>
                  <button>
                    <AlignRight />
                  </button>
                </div>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={update}
                  placeholder="Describe about your project..."
                />
              </div>
            </UploadField>
          </>
        )}
        {step === 2 && (
          <>
            <UploadField label="Category">
              <select name="category" value={form.category} onChange={update}>
                <option value="">Select a category</option>

                <option value="1">Artificial Intelligence</option>
                <option value="8">Cybersecurity</option>
                <option value="5">Data Science</option>
                <option value="7">Engineering</option>
                <option value="9">Internet of Things</option>
                <option value="3">Mobile Application</option>
                <option value="10">Other</option>
                <option value="6">Robotics</option>
                <option value="4">UI/UX Design</option>
                <option value="2">Web Development</option>
              </select>
            </UploadField>
            <UploadField label="Project Thumbnail">
              <label className="upload-dropzone">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setThumbnail(event.target.files[0] || null)
                  }
                />
                {thumbnail ? (
                  <img
                    src={URL.createObjectURL(thumbnail)}
                    alt="Selected project thumbnail"
                  />
                ) : (
                  <>
                    <CloudUpload />
                    <span>Select a photo or drag and drop here...</span>
                  </>
                )}
              </label>
            </UploadField>
            <UploadField label="Tech Stack/Tags">
              <div className="tag-input">
                <input
                  value={tag}
                  onChange={(event) => setTag(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="e.g., HTML, Javascript, Java"
                />
                <button type="button" onClick={addTag} aria-label="Add tag">
                  <Plus />
                </button>
              </div>
              <div className="upload-tags">
                {form.tags.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        tags: current.tags.filter(
                          (tagItem) => tagItem !== item,
                        ),
                      }))
                    }
                  >
                    {item} ×
                  </button>
                ))}
              </div>
            </UploadField>
          </>
        )}
        {step === 3 && (
          <>
            <h2>Project Members</h2>
            <UploadField label="Find members by Username">
              <label className="member-search">
                <Search />
                <input
                  value={memberQuery}
                  onChange={(event) => setMemberQuery(event.target.value)}
                  onKeyDown={addMember}
                  placeholder="e.g., example@mail.com"
                />
              </label>
            </UploadField>
            <div className="active-members">
              <span>Active Members</span>
              {members.map((member) => (
                <article key={member.id}>
                  <b>{member.name.slice(0, 2).toUpperCase()}</b>
                  <div>
                    <strong>{member.name}</strong>
                    <small>{member.email}</small>
                  </div>
                  <select
                    value={member.role}
                    onChange={(event) =>
                      setMembers((current) =>
                        current.map((item) =>
                          item.id === member.id
                            ? { ...item, role: event.target.value }
                            : item,
                        ),
                      )
                    }
                  >
                    <option>Developer</option>
                    <option>UI Designer</option>
                    <option>Project Lead</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setMembers((current) =>
                        current.filter((item) => item.id !== member.id),
                      )
                    }
                    aria-label={`Remove ${member.name}`}
                  >
                    <Trash2 />
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <div className="gallery-heading">
              <h2>Gallery Screenshot</h2>
              <small>up to 5 images</small>
            </div>
            <div className="gallery-picker">
              <button
                type="button"
                onClick={() => galleryInput.current?.click()}
              >
                <Plus />
              </button>
              <input
                ref={galleryInput}
                type="file"
                accept="image/*"
                multiple
                onChange={chooseGallery}
              />
              {gallery.map((file, index) => (
                <img
                  key={`${file.name}-${index}`}
                  src={URL.createObjectURL(file)}
                  alt={`Gallery selection ${index + 1}`}
                />
              ))}
            </div>
            <UploadField
              label={
                <>
                  GitHub Repository <em>(optional)</em>
                </>
              }
            >
              <input
                name="repository"
                value={form.repository}
                onChange={update}
                placeholder="https://github.com/..."
              />
            </UploadField>

            <UploadField
              label={
                <>
                  Live Demo <em>(optional)</em>
                </>
              }
            >
              <input
                name="demoLink"
                value={form.demoLink}
                onChange={update}
                placeholder="https://..."
              />
            </UploadField>
            <UploadField
              label={
                <>
                  Demo Video URL <em>(optional)</em>
                </>
              }
            >
              <input
                name="video"
                value={form.video}
                onChange={update}
                placeholder="https://..."
              />
            </UploadField>
          </>
        )}
      </div>

      <footer className="upload-controls">
        <button
          type="button"
          className="upload-secondary"
          onClick={
            step === 1 ? onCancel : () => setStep((current) => current - 1)
          }
        >
          {step === 1 ? "Cancel" : "Previous"}
        </button>
        <button
          type="button"
          className="upload-next"
          onClick={
            step === 4 ? submit : () => setStep((current) => current + 1)
          }
        >
          {step === 4 ? "Upload" : "Next"}
        </button>
      </footer>
    </section>
  );
}

function UploadField({ label, children }) {
  return (
    <label className="upload-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
