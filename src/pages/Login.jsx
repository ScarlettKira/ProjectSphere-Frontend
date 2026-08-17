import { Link, useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm.jsx';
import planet from '../assets/planet.png';

export default function Login({ setToast }) {
  const navigate = useNavigate();

  const finishLogin = (message, user) => {
  const isGuest = user?.role === "guest";

  sessionStorage.setItem(
    "project-sphere-session-type",
    isGuest ? "guest" : "member"
  );

  setToast(message);
  navigate("/dashboard", { state: { isGuest } });
};

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="Project Sphere introduction">
        <Link className="login-brand" to="/" aria-label="Return to Project Sphere home">
          <img src={planet} alt="" />
          <span className="login-brand-word"><i />PROJECT<i /></span>
          <strong>SPHERE</strong>
        </Link>

        <div className="login-copy">
          <h1>Showcase<br />Discover</h1>
          <h2>GET INSPIRED.</h2>
          <p>Project Sphere is a platform for university students to showcase their projects—a sphere for exchanging creative ideas.</p>
        </div>

        <img className="login-planet-bottom" src={planet} alt="" aria-hidden="true" />
        <span className="login-star star-one" aria-hidden="true">✦</span>
        <span className="login-star star-two" aria-hidden="true">✦</span>
      </section>

      <LoginForm onLogin={finishLogin} />
    </main>
  );
}
