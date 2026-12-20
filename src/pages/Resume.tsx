import { Link } from 'react-router-dom'
import { ExperienceList } from '../components/sections/ExperienceList'
import { BrandIcon } from '../components/ui/BrandIcon'
import { Button } from '../components/ui/Button'
import { Metadata } from '../components/ui/Metadata'
import { pages } from '../content/navigation'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { sections } from '../content/sections'
import { skillAreas, skills } from '../content/skills'
import { formatRange } from '../lib/dates'
import type { Area } from '../content/skills'

export function Resume() {
  const copy = sections.resume
  const selected = projects.filter(project => copy.projectSlugs.includes(project.slug))

  return (
    <article className="page shell resume-page">
      <Metadata title={pages.resume.title} description={pages.resume.description} />
      <header className="page-header page-header-split">
        <div>
          <h1>{copy.heading}</h1>
        </div>
        <Button href={profile.resume.href} download>{profile.resume.label} <span aria-hidden="true">↓</span></Button>
      </header>

      <section className="resume-section" aria-labelledby="resume-education" data-scene="Education">
        <h2 id="resume-education">{copy.education}</h2>
        <ul className="plain-list education-list">
          {profile.education.map(({ program, school, start, end, expected }) => (
            <li key={program} className="education-item">
              <div>
                <h3>{program}</h3>
                <p className="muted">{school}</p>
              </div>
              <p className="experience-period">
                <span>{formatRange(start, end)}</span>
                {expected && <small className="muted">Expected</small>}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="resume-section" aria-labelledby="resume-experience" data-scene="Experience">
        <h2 id="resume-experience">{copy.experience}</h2>
        <ExperienceList />
      </section>

      <section className="resume-section" aria-labelledby="resume-projects" data-scene="Projects">
        <h2 id="resume-projects">{copy.projects}</h2>
        <ul className="plain-list">
          {selected.map(project => {
            const [result] = project.metrics
            return (
              <li key={project.slug} className="resume-project-item">
                <div>
                  <h3><Link className="arrow-link" to={`/work/${project.slug}`}>{project.title} <span aria-hidden="true">↗</span></Link></h3>
                  <p className="muted">{project.summary}</p>
                </div>
                {result && (
                  <p className="resume-project-metric">
                    <strong>{result.value}</strong>
                    <span>{result.label}</span>
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="resume-section" aria-labelledby="resume-skills" data-scene="Skills">
        <h2 id="resume-skills">{copy.skills}</h2>
        <dl className="skill-table">
          {(Object.keys(skillAreas) as Area[]).map(area => (
            <div key={area}>
              <dt>{skillAreas[area].label}</dt>
              <dd className="tool-list">
                {skills.filter(skill => skill.area === area).map(skill => (
                  <span key={skill.name} className="tool"><span className="tool-icon"><BrandIcon skill={skill} /></span>{skill.name}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  )
}
