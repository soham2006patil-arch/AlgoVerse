import { ArrowRight, ArrowUpRight, CircleCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const features = [
  'Interactive, real-time algorithm visualizations.',
  'Structured learning from beginner to advanced.',
  'Step-by-step explanations and visual dry runs.',
  'Solutions in C++, Python, Java, JavaScript and C.',
  'Side-by-side algorithm comparisons.',
  'Experimentation through customizable inputs.',
  'Free access without registration or unnecessary distractions.',
]

const profiles = [
  ['GitHub', 'https://github.com/soham2006patil-arch'],
  ['LinkedIn', 'https://www.linkedin.com/in/soham-patil-943120259/'],
]

export function About() {
  return (
    <main className="wrap about">
      <article className="aboutStory">
        <h1>About AlgoVerse</h1>
        <p className="aboutTagline">Making complex algorithms simple, visual, and intuitive.</p>
        <p>
          AlgoVerse was created with a simple belief: learning Data Structures and Algorithms shouldn't
          be about memorizing code. It should be about understanding the logic behind every line.
        </p>
        <p>
          Many students struggle with DSA because traditional learning methods make abstract concepts
          difficult to visualize. AlgoVerse bridges that gap by transforming complex algorithms into
          interactive, step-by-step visual experiences.
        </p>
        <section className="aboutMission">
          <h2>Our Mission</h2>
          <p>
            To make computer science education accessible, intuitive and engaging for everyone,
            regardless of their programming experience.
          </p>
        </section>
        <h2>What Makes AlgoVerse Different</h2>
        <ul>
          {features.map((feature) => (
            <li key={feature}>
              <CircleCheck className="accent" size={18} aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
        <h2>Why I Built AlgoVerse</h2>
        <p>
          As a computer science student, I experienced firsthand how challenging it can be to understand
          algorithms through static diagrams and traditional code examples.
        </p>
        <p>
          I built AlgoVerse to create the learning platform I wished I had when I started learning DSA —
          a space where students can explore, experiment, make mistakes and develop a deeper
          understanding of computational problem-solving.
        </p>
        <h2>The Vision</h2>
        <p>
          To continually evolve AlgoVerse into a comprehensive learning resource that helps students
          build strong programming foundations, prepare for technical interviews and become better
          problem solvers.
        </p>
      </article>
      <section className="card aboutAuthor" aria-labelledby="author-credit">
        <div aria-hidden="true" className="authorInitials">
          SP
        </div>
        <h2 id="author-credit">
          <span>Designed and developed by</span> Soham Sandeep Patil
        </h2>
        <p>
          B.Tech Computer Science &amp; Engineering
          <br />
          ITM Skills University, Navi Mumbai
        </p>
        <div className="profileLinks">
          {profiles.map(([name, url]) => (
            <a className="btn" key={name} href={url} target="_blank" rel="noopener noreferrer">
              {name} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
        <em>Built by a student, for students.</em>
      </section>
      <div className="aboutResources">
        <details>
          <summary>How lessons work</summary>
          <p>
            Predict what will happen next. Step forward to check your reasoning, then rewind and try a
            different input. Switch languages to see how the same operation is written.
          </p>
          <p>
            The browser simulates a local reference algorithm. The code viewer shows standalone examples,
            with the current operation highlighted. You can copy the code and run it in your own
            environment.
          </p>
          <p>There are no accounts or progress records. Only your theme preference is saved.</p>
        </details>
        <Link className="btn primary" to="/modules">
          Explore modules <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  )
}
