import { profile } from '../../content/profile'
import { sections } from '../../content/sections'
import { smoothScrollToElement } from '../../lib/smoothScroll'
import { Button } from '../ui/Button'
import { OnionText } from '../ui/OnionText'
import { SkillBubbles } from './SkillBubbles'

/**
 * Top of Home, left-aligned: roles, big name (with onion-skin hover), one line, intro and buttons.
 * The skill bubbles float in their own stage on the right. Styles: "Hero" in home.css.
 */
export function Hero() {
  return (
    <section className="hero shell" aria-labelledby="hero-title" data-scene="Intro">
      <div className="hero-content">
        <p className="hero-roles mono-meta">{profile.roles.join(' / ')}</p>
        <OnionText as="h1" id="hero-title" text={`${profile.name}.`} className="hero-name">
          {profile.name}<span className="hero-dot">.</span>
        </OnionText>
        <p className="hero-headline">{profile.headline}</p>
        <p className="hero-intro muted">{profile.intro}</p>
        <div className="button-row">
          <Button to="/contact">{sections.hero.primary} <span aria-hidden="true">→</span></Button>
          <Button variant="outline" href={profile.resume.href} download>{sections.hero.secondary} <span aria-hidden="true">↓</span></Button>
        </div>
        {profile.status && <p className="hero-status mono-meta">{profile.status}</p>}
      </div>
      <div className="hero-stage">
        <svg className="hero-orbits" viewBox="0 0 500 500" aria-hidden="true">
          <g className="orbit-ring-outer">
            <ellipse
              cx="250"
              cy="250"
              rx="212"
              ry="132"
              transform="rotate(-24 250 250)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <circle className="orbit-node-accent" cx="443.7" cy="163.8" r="3.5" />
          </g>
          <g className="orbit-ring-inner">
            <ellipse
              cx="250"
              cy="250"
              rx="150"
              ry="92"
              transform="rotate(22 250 250)"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
            />
            <circle cx="110.9" cy="193.8" r="2.5" fill="currentColor" />
          </g>
          <path
            d="M 80 60 L 270 35 L 440 90 L 360 200 L 240 320 L 440 330 L 340 450 L 130 450 L 50 310 L 160 180 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="2 6"
            opacity="0.55"
          />
          <path d="M 250 18 L 253 26 L 261 29 L 253 32 L 250 40 L 247 32 L 239 29 L 247 26 Z" fill="currentColor" opacity="0.75" />
          <path d="M 412 405 L 414 411 L 420 413 L 414 415 L 412 421 L 410 415 L 404 413 L 410 411 Z" fill="currentColor" opacity="0.65" />
        </svg>
        <SkillBubbles />
      </div>
      <a
        className="scroll-cue"
        href="#experience"
        onClick={event => { event.preventDefault(); smoothScrollToElement(document.getElementById('experience')) }}
      >
        {sections.hero.scrollCue} <span className="scroll-cue-arrow" aria-hidden="true">↓</span>
      </a>
    </section>
  )
}
