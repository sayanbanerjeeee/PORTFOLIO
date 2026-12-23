
import { skills } from "@/content/skills";
import "./skills.css";

export default function Skills({ index, select }: { index: number; select: (index: number) => void }) {
  const group = skills[index];
  const next = (index + 1) % skills.length;
  // Keep the return key in the bottom right. Longer names get a double key.
  const wide = group.keys.length === 5 ? [0, 3] : group.keys.length === 6 ? [0] : [];
  const remaining = 9 - group.keys.length - wide.length;

  return (
    <section id="process" className="pin" aria-labelledby="skills-heading">
      <div className="sticky-frame skill-scene">
        <div className="skill-index">
          <h2 id="skills-heading">Technical Skills</h2>
          <div className="skill-select" role="group" aria-label="Skill categories">
            {skills.map(({ name }, i) => (
              <button key={name} aria-pressed={i === index} onClick={() => select(i)}>
                <span>0{i + 1}</span>{name}
              </button>
            ))}
          </div>
        </div>
        <div className="skill-board">
          <div className="board-header">
            <strong>{group.name}</strong>
            <div aria-hidden>{skills.map(({ name }, i) => <i key={name} className={i === index ? "lit" : ""} />)}</div>
          </div>
          <div className="key-bed">
            <ul key={group.name} aria-label={group.name} aria-live="polite">
              {group.keys.map(([label, logo], i) => (
                <li key={label} style={{ gridColumn: wide.includes(i) ? "span 2" : undefined, animationDelay: i * 36 + "ms" }}>
                  <div className={logo ? "key-face" : "key-face text-key"}>
                    {logo && <span aria-hidden style={{ backgroundImage: "url(/skills/" + logo + ".svg)" }} />}
                    {label}
                  </div>
                </li>
              ))}
            </ul>
            <button className="key-next" style={{ gridColumn: "span " + remaining }}
              aria-label={"Next category, " + skills[next].name} onClick={() => select(next)}>
              <span className="key-face">
                <svg width="44" height="30" viewBox="0 0 44 30" fill="none" aria-hidden>
                  <path d="M40 2v16H5m10-11L4 18l11 10" stroke="currentColor" strokeWidth="4"/>
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
