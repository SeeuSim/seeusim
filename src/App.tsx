import { ContactFooter } from './components/ContactFooter';
import { ExperienceSection } from './components/ExperienceSection';
import { Header } from './components/Header';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsCertsSection } from './components/SkillsCertsSection';
import styles from './App.module.css';

export function App() {
  return (
    <div className={styles.page}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className={styles.main}>
        <ExperienceSection />
        <ProjectsSection />
        <SkillsCertsSection />
      </main>

      <ContactFooter />
    </div>
  );
}

export default App;
